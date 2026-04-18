import { contextBridge, ipcRenderer } from 'electron'

interface PdfInfo {
  pageCount: number
  fileName: string
  filePath: string
  fileSize: number
}

interface FileInfo {
  name: string
  ext: string
  dir: string
  size: number
  isFile: boolean
  isDirectory: boolean
}

const electronAPI = {
  minimizeWindow: () => ipcRenderer.invoke('minimize-window'),
  maximizeWindow: () => ipcRenderer.invoke('maximize-window'),
  closeWindow: () => ipcRenderer.invoke('close-window'),
  
  selectPdfFiles: (): Promise<string[]> => ipcRenderer.invoke('select-pdf-files'),
  selectImageFiles: (): Promise<string[]> => ipcRenderer.invoke('select-image-files'),
  selectSavePath: (defaultName: string): Promise<string | null> => ipcRenderer.invoke('select-save-path', defaultName),
  selectDirectory: (): Promise<string | null> => ipcRenderer.invoke('select-directory'),
  openDirectory: (dirPath: string): Promise<boolean> => ipcRenderer.invoke('open-directory', dirPath),
  
  getPdfInfo: (filePath: string): Promise<PdfInfo | null> => ipcRenderer.invoke('get-pdf-info', filePath),
  getFileInfo: (filePath: string): Promise<FileInfo | null> => ipcRenderer.invoke('get-file-info', filePath),
  getHomeDir: (): Promise<string> => ipcRenderer.invoke('get-home-dir'),
  pathJoin: (...paths: string[]): Promise<string> => ipcRenderer.invoke('path-join', ...paths),
  pathBasename: (filePath: string, ext?: string): Promise<string> => ipcRenderer.invoke('path-basename', filePath, ext),
  pathDirname: (filePath: string): Promise<string> => ipcRenderer.invoke('path-dirname', filePath),
  formatFileSize: (bytes: number): Promise<string> => ipcRenderer.invoke('format-file-size', bytes),
  writeFile: (filePath: string, dataArray: number[]): Promise<{ success: boolean; error?: string }> => ipcRenderer.invoke('write-file', filePath, dataArray),
  invoke: (channel: string, ...args: any[]): Promise<any> => ipcRenderer.invoke(channel, ...args),
  
  mergePdfs: (filePaths: string[], outputPath: string): Promise<{ success: boolean; outputPath?: string; error?: string }> => 
    ipcRenderer.invoke('merge-pdfs', filePaths, outputPath),
  splitPdf: (filePath: string, pageRanges: number[][], outputDir: string): Promise<{ success: boolean; outputDir?: string; error?: string }> => 
    ipcRenderer.invoke('split-pdf', filePath, pageRanges, outputDir),
  imagesToPdf: (imagePaths: string[], outputPath: string, options: { pageSize: string; orientation: string }): Promise<{ success: boolean; outputPath?: string; error?: string }> => 
    ipcRenderer.invoke('images-to-pdf', imagePaths, outputPath, options),
  
  onMergeProgress: (callback: (progress: number) => void) => {
    ipcRenderer.on('merge-progress', (_, progress) => callback(progress))
  },
  onSplitProgress: (callback: (progress: number) => void) => {
    ipcRenderer.on('split-progress', (_, progress) => callback(progress))
  },
  onImagesToPdfProgress: (callback: (progress: number) => void) => {
    ipcRenderer.on('images-to-pdf-progress', (_, progress) => callback(progress))
  }
}

contextBridge.exposeInMainWorld('electronAPI', electronAPI)

declare global {
  interface Window {
    electronAPI: typeof electronAPI
  }
}
