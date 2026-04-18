import { app, BrowserWindow, ipcMain, dialog, shell } from 'electron'
import * as path from 'path'
import * as fs from 'fs'
import { homedir } from 'os'
import { PDFDocument } from 'pdf-lib'

let mainWindow: BrowserWindow | null = null

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    minWidth: 900,
    minHeight: 600,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      nodeIntegration: false,
      contextIsolation: true
    },
    title: 'PDF 工具箱',
    icon: path.join(__dirname, '../renderer/assets/icon.png'),
    frame: false,
    titleBarStyle: 'hidden',
    trafficLightPosition: { x: 15, y: 15 }
  })

  if (process.env.VITE_DEV_SERVER_URL) {
    mainWindow.loadURL(process.env.VITE_DEV_SERVER_URL)
    mainWindow.webContents.openDevTools()
  } else {
    mainWindow.loadFile(path.join(__dirname, '../renderer/index.html'))
  }

  mainWindow.on('closed', () => {
    mainWindow = null
  })
}

app.whenReady().then(createWindow)

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit()
  }
})

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow()
  }
})

ipcMain.handle('minimize-window', () => {
  mainWindow?.minimize()
})

ipcMain.handle('maximize-window', () => {
  if (mainWindow?.isMaximized()) {
    mainWindow.unmaximize()
  } else {
    mainWindow?.maximize()
  }
})

ipcMain.handle('close-window', () => {
  mainWindow?.close()
})

ipcMain.handle('select-pdf-files', async () => {
  const result = await dialog.showOpenDialog(mainWindow!, {
    properties: ['openFile', 'multiSelections'],
    filters: [{ name: 'PDF Files', extensions: ['pdf'] }]
  })
  return result.filePaths
})

ipcMain.handle('select-image-files', async () => {
  const result = await dialog.showOpenDialog(mainWindow!, {
    properties: ['openFile', 'multiSelections'],
    filters: [{ name: 'Images', extensions: ['jpg', 'jpeg', 'png'] }]
  })
  return result.filePaths
})

ipcMain.handle('select-save-path', async (_, defaultName: string) => {
  const result = await dialog.showSaveDialog(mainWindow!, {
    defaultPath: defaultName,
    filters: [{ name: 'PDF Files', extensions: ['pdf'] }]
  })
  return result.filePath
})

ipcMain.handle('select-directory', async () => {
  const result = await dialog.showOpenDialog(mainWindow!, {
    properties: ['openDirectory', 'createDirectory']
  })
  return result.filePaths[0] || null
})

ipcMain.handle('open-directory', async (_, dirPath: string) => {
  if (fs.existsSync(dirPath)) {
    shell.openPath(dirPath)
    return true
  }
  return false
})

ipcMain.handle('get-pdf-info', async (_, filePath: string) => {
  try {
    const pdfBytes = fs.readFileSync(filePath)
    const pdfDoc = await PDFDocument.load(pdfBytes)
    const stats = fs.statSync(filePath)
    return {
      pageCount: pdfDoc.getPageCount(),
      fileName: path.basename(filePath),
      filePath: filePath,
      fileSize: stats.size
    }
  } catch (error) {
    console.error('Error getting PDF info:', error)
    return null
  }
})

ipcMain.handle('get-file-info', async (_, filePath: string) => {
  try {
    const stats = fs.statSync(filePath)
    return {
      name: path.basename(filePath),
      ext: path.extname(filePath),
      dir: path.dirname(filePath),
      size: stats.size,
      isFile: stats.isFile(),
      isDirectory: stats.isDirectory()
    }
  } catch (error) {
    console.error('Error getting file info:', error)
    return null
  }
})

ipcMain.handle('get-home-dir', () => {
  return homedir()
})

ipcMain.handle('path-join', (_, ...paths: string[]) => {
  return path.join(...paths)
})

ipcMain.handle('path-basename', (_, filePath: string, ext?: string) => {
  return path.basename(filePath, ext)
})

ipcMain.handle('path-dirname', (_, filePath: string) => {
  return path.dirname(filePath)
})

ipcMain.handle('format-file-size', (_, bytes: number) => {
  if (bytes < 1024) return bytes + ' B'
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB'
  return (bytes / (1024 * 1024)).toFixed(1) + ' MB'
})

ipcMain.handle('write-file', async (_, filePath: string, dataArray: number[]) => {
  try {
    const buffer = Buffer.from(dataArray)
    fs.writeFileSync(filePath, buffer)
    return { success: true }
  } catch (error) {
    console.error('Error writing file:', error)
    return { success: false, error: String(error) }
  }
})

ipcMain.handle('merge-pdfs', async (_, filePaths: string[], outputPath: string) => {
  try {
    const mergedPdf = await PDFDocument.create()
    
    for (let i = 0; i < filePaths.length; i++) {
      const filePath = filePaths[i]
      const pdfBytes = fs.readFileSync(filePath)
      const pdfDoc = await PDFDocument.load(pdfBytes)
      const copiedPages = await mergedPdf.copyPages(pdfDoc, pdfDoc.getPageIndices())
      copiedPages.forEach((page) => mergedPdf.addPage(page))
      
      const progress = ((i + 1) / filePaths.length) * 100
      mainWindow?.webContents.send('merge-progress', progress)
    }
    
    const mergedPdfBytes = await mergedPdf.save()
    fs.writeFileSync(outputPath, Buffer.from(mergedPdfBytes))
    
    return { success: true, outputPath }
  } catch (error) {
    console.error('Error merging PDFs:', error)
    return { success: false, error: String(error) }
  }
})

ipcMain.handle('split-pdf', async (_, filePath: string, pageRanges: number[][], outputDir: string) => {
  try {
    const pdfBytes = fs.readFileSync(filePath)
    const pdfDoc = await PDFDocument.load(pdfBytes)
    const fileName = path.basename(filePath, '.pdf')
    
    for (let i = 0; i < pageRanges.length; i++) {
      const range = pageRanges[i]
      const newPdf = await PDFDocument.create()
      
      const pagesToCopy = await newPdf.copyPages(pdfDoc, range)
      pagesToCopy.forEach((page) => newPdf.addPage(page))
      
      const newPdfBytes = await newPdf.save()
      const outputFileName = `${fileName}_${range[0] + 1}-${range[range.length - 1] + 1}.pdf`
      const outputPath = path.join(outputDir, outputFileName)
      fs.writeFileSync(outputPath, Buffer.from(newPdfBytes))
      
      const progress = ((i + 1) / pageRanges.length) * 100
      mainWindow?.webContents.send('split-progress', progress)
    }
    
    return { success: true, outputDir }
  } catch (error) {
    console.error('Error splitting PDF:', error)
    return { success: false, error: String(error) }
  }
})

ipcMain.handle('images-to-pdf', async (_, imagePaths: string[], outputPath: string, options: { pageSize: string; orientation: string }) => {
  try {
    const pdfDoc = await PDFDocument.create()
    
    for (let i = 0; i < imagePaths.length; i++) {
      const imagePath = imagePaths[i]
      const imageBytes = fs.readFileSync(imagePath)
      const ext = path.extname(imagePath).toLowerCase()
      
      let image
      if (ext === '.jpg' || ext === '.jpeg') {
        image = await pdfDoc.embedJpg(imageBytes)
      } else if (ext === '.png') {
        image = await pdfDoc.embedPng(imageBytes)
      } else {
        continue
      }
      
      let width: number, height: number
      
      if (options.pageSize === 'A4') {
        const isLandscape = options.orientation === 'landscape'
        const a4Width = isLandscape ? 841.89 : 595.28
        const a4Height = isLandscape ? 595.28 : 841.89
        
        const imgRatio = image.width / image.height
        const pageRatio = a4Width / a4Height
        
        if (imgRatio > pageRatio) {
          width = a4Width
          height = a4Width / imgRatio
        } else {
          height = a4Height
          width = a4Height * imgRatio
        }
        
        const page = pdfDoc.addPage([a4Width, a4Height])
        const x = (a4Width - width) / 2
        const y = (a4Height - height) / 2
        page.drawImage(image, { x, y, width, height })
      } else {
        width = image.width
        height = image.height
        const page = pdfDoc.addPage([width, height])
        page.drawImage(image, { x: 0, y: 0, width, height })
      }
      
      const progress = ((i + 1) / imagePaths.length) * 100
      mainWindow?.webContents.send('images-to-pdf-progress', progress)
    }
    
    const pdfBytes = await pdfDoc.save()
    fs.writeFileSync(outputPath, Buffer.from(pdfBytes))
    
    return { success: true, outputPath }
  } catch (error) {
    console.error('Error converting images to PDF:', error)
    return { success: false, error: String(error) }
  }
})
