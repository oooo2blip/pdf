<template>
  <div class="page-container">
    <h1 class="page-title">PDF 转图片</h1>
    <p class="page-description">将 PDF 每页转换为高清图片，支持 JPG / PNG 格式</p>
    
    <div class="card">
      <h2 class="card-title">
        <svg class="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <rect x="3" y="3" width="18" height="18" rx="2" ry="2"/>
          <circle cx="8.5" cy="8.5" r="1.5"/>
          <polyline points="21,15 16,10 5,21"/>
        </svg>
        选择 PDF 文件
      </h2>
      
      <div 
        class="drop-zone"
        @click="handleSelectFile"
        @dragover.prevent="handleDragOver"
        @dragleave="handleDragLeave"
        @drop.prevent="handleDrop"
        :class="{ 'drag-over': isDragOver }"
      >
        <svg class="drop-zone-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
          <polyline points="17,8 12,3 7,8"/>
          <line x1="12" y1="3" x2="12" y2="15"/>
        </svg>
        <p class="drop-zone-text">点击选择或拖拽 PDF 文件到此处</p>
        <p class="drop-zone-hint">只支持单个 PDF 文件</p>
      </div>
    </div>
    
    <div v-if="pdfFile" class="card">
      <h2 class="card-title">
        <svg class="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
          <polyline points="14,2 14,8 20,8"/>
        </svg>
        文件信息
      </h2>
      
      <div class="file-item">
        <svg class="file-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
          <polyline points="14,2 14,8 20,8"/>
          <line x1="16" y1="13" x2="8" y2="13"/>
          <line x1="16" y1="17" x2="8" y2="17"/>
          <polyline points="10,9 9,9 8,9"/>
        </svg>
        
        <div class="file-info">
          <p class="file-name">{{ pdfFile.name }}</p>
          <p class="file-meta">{{ pdfFile.pageCount }} 页 · {{ formatFileSize(pdfFile.size) }}</p>
        </div>
        
        <button 
          class="action-btn danger" 
          @click="clearFile"
          title="移除"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <line x1="18" y1="6" x2="6" y2="18"/>
            <line x1="6" y1="6" x2="18" y2="18"/>
          </svg>
        </button>
      </div>
    </div>
    
    <div v-if="pdfFile" class="card">
      <h2 class="card-title">
        <svg class="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <circle cx="12" cy="12" r="10"/>
          <polyline points="12,6 12,12 16,14"/>
        </svg>
        转换设置
      </h2>
      
      <div class="form-group">
        <label class="form-label">输出格式</label>
        <div class="radio-group">
          <div class="radio-item">
            <input 
              type="radio" 
              id="format-png" 
              v-model="outputFormat" 
              value="png"
            />
            <label for="format-png">PNG（无损压缩）</label>
          </div>
          <div class="radio-item">
            <input 
              type="radio" 
              id="format-jpg" 
              v-model="outputFormat" 
              value="jpg"
            />
            <label for="format-jpg">JPG（有损压缩）</label>
          </div>
        </div>
      </div>
      
      <div class="form-group">
        <label class="form-label">图片质量（分辨率倍率）</label>
        <select class="form-select" v-model="scale">
          <option :value="1">1x（标准）</option>
          <option :value="2">2x（高清）</option>
          <option :value="3">3x（超高清）</option>
          <option :value="4">4x（极高清）</option>
        </select>
        <p style="color: #6c757d; font-size: 12px; margin-top: 4px;">
          越高的倍率生成的图片越清晰，但文件也更大
        </p>
      </div>
      
      <div v-if="outputFormat === 'jpg'" class="form-group">
        <label class="form-label">JPG 质量: {{ jpgQuality }}%</label>
        <input 
          type="range" 
          min="50" 
          max="100" 
          v-model.number="jpgQuality"
          style="width: 100%;"
        />
        <p style="color: #6c757d; font-size: 12px; margin-top: 4px;">
          质量越高，图片越清晰，但文件也更大
        </p>
      </div>
      
      <div class="form-group">
        <label class="form-label">输出目录</label>
        <div style="display: flex; gap: 12px;">
          <input 
            type="text" 
            class="form-input" 
            v-model="outputDir"
            placeholder="选择输出目录"
            readonly
          />
          <button class="btn btn-secondary" @click="selectOutputDir">
            浏览
          </button>
        </div>
      </div>
      
      <div class="form-group">
        <label class="form-label">文件名前缀（可选）</label>
        <input 
          type="text" 
          class="form-input" 
          v-model="fileNamePrefix"
          placeholder="例如：page_"
        />
      </div>
      
      <div style="margin-top: 20px; display: flex; justify-content: flex-end;">
        <button 
          class="btn btn-primary" 
          @click="startConvert"
          :disabled="isProcessing || !pdfFile"
        >
          <svg v-if="!isProcessing" style="width: 16px; height: 16px;" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/>
            <polyline points="17,21 17,13 7,13 7,21"/>
            <polyline points="7,3 7,8 15,8"/>
          </svg>
          <svg v-else class="spinner" style="width: 16px; height: 16px; animation: spin 1s linear infinite;" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <circle cx="12" cy="12" r="10"/>
          </svg>
          {{ isProcessing ? '处理中...' : '开始转换' }}
        </button>
      </div>
    </div>
    
    <div v-if="!pdfFile" class="card">
      <div class="empty-state">
        <svg class="empty-state-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <rect x="3" y="3" width="18" height="18" rx="2" ry="2"/>
          <circle cx="8.5" cy="8.5" r="1.5"/>
          <polyline points="21,15 16,10 5,21"/>
        </svg>
        <p class="empty-state-text">暂无 PDF 文件</p>
        <p class="empty-state-hint">请点击上方区域添加 PDF 文件进行转换</p>
      </div>
    </div>
    
    <div v-if="showProgress" class="card">
      <h2 class="card-title">处理进度</h2>
      <div class="progress-container">
        <div class="progress-bar">
          <div class="progress-fill" :style="{ width: progress + '%' }"></div>
        </div>
        <p class="progress-text">{{ progress.toFixed(0) }}% 完成 (第 {{ currentPage }}/{{ totalPages }} 页)</p>
      </div>
    </div>
    
    <canvas ref="canvasRef" style="display: none;"></canvas>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'

interface PdfFile {
  path: string
  name: string
  pageCount: number
  size: number
}

const pdfFile = ref<PdfFile | null>(null)
const isDragOver = ref(false)
const outputFormat = ref('png')
const scale = ref(2)
const jpgQuality = ref(90)
const outputDir = ref('')
const fileNamePrefix = ref('')
const isProcessing = ref(false)
const showProgress = ref(false)
const progress = ref(0)
const currentPage = ref(0)
const totalPages = ref(0)
const canvasRef = ref<HTMLCanvasElement | null>(null)

let pdfjsLib: any = null
let isPdfJsLoaded = false

const formatFileSize = (bytes: number): string => {
  if (bytes < 1024) return bytes + ' B'
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB'
  return (bytes / (1024 * 1024)).toFixed(1) + ' MB'
}

const loadPdfJs = async () => {
  if (isPdfJsLoaded && pdfjsLib) return pdfjsLib
  
  try {
    pdfjsLib = await import('pdfjs-dist')
    
    if (pdfjsLib && pdfjsLib.GlobalWorkerOptions) {
      const isDev = !window.location.pathname.includes('index.html')
      if (isDev) {
        pdfjsLib.GlobalWorkerOptions.workerSrc = '/node_modules/pdfjs-dist/build/pdf.worker.min.js'
      } else {
        pdfjsLib.GlobalWorkerOptions.workerSrc = 'pdf.worker.min.js'
      }
    }
    
    isPdfJsLoaded = true
    return pdfjsLib
  } catch (error) {
    console.error('Failed to load pdfjs-dist:', error)
    throw error
  }
}

const handleSelectFile = async () => {
  const filePaths = await window.electronAPI.selectPdfFiles()
  if (filePaths && filePaths.length > 0) {
    await loadPdfFile(filePaths[0])
  }
}

const handleDragOver = () => {
  isDragOver.value = true
}

const handleDragLeave = () => {
  isDragOver.value = false
}

const handleDrop = (event: DragEvent) => {
  isDragOver.value = false
  const files = event.dataTransfer?.files
  if (files && files.length > 0) {
    const file = files[0]
    if (file.name.toLowerCase().endsWith('.pdf')) {
      loadPdfFile(file.path)
    }
  }
}

const loadPdfFile = async (filePath: string) => {
  const pdfInfo = await window.electronAPI.getPdfInfo(filePath)
  if (pdfInfo) {
    pdfFile.value = {
      path: filePath,
      name: pdfInfo.fileName,
      pageCount: pdfInfo.pageCount,
      size: pdfInfo.fileSize
    }
  }
}

const clearFile = () => {
  pdfFile.value = null
}

const selectOutputDir = async () => {
  const dir = await window.electronAPI.selectDirectory()
  if (dir) {
    outputDir.value = dir
  }
}

const readFileAsArrayBuffer = async (filePath: string): Promise<ArrayBuffer> => {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest()
    xhr.open('GET', `file://${filePath}`, true)
    xhr.responseType = 'arraybuffer'
    
    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        resolve(xhr.response)
      } else {
        reject(new Error(`Failed to load file: ${xhr.statusText}`))
      }
    }
    
    xhr.onerror = () => {
      reject(new Error('Network error'))
    }
    
    xhr.send()
  })
}

const renderPageToCanvas = async (pdf: any, pageNum: number, canvas: HTMLCanvasElement): Promise<HTMLCanvasElement> => {
  const page = await pdf.getPage(pageNum)
  const viewport = page.getViewport({ scale: scale.value })
  
  canvas.width = viewport.width
  canvas.height = viewport.height
  
  const context = canvas.getContext('2d')
  if (!context) throw new Error('无法获取 canvas 上下文')
  
  context.fillStyle = '#FFFFFF'
  context.fillRect(0, 0, canvas.width, canvas.height)
  
  await page.render({
    canvasContext: context,
    viewport: viewport
  }).promise
  
  return canvas
}

const saveCanvasAsImage = (canvas: HTMLCanvasElement, outputPath: string, format: string) => {
  return new Promise<void>((resolve, reject) => {
    const mimeType = format === 'png' ? 'image/png' : 'image/jpeg'
    const quality = format === 'jpg' ? jpgQuality.value / 100 : undefined
    
    canvas.toBlob(async (blob) => {
      if (!blob) {
        reject(new Error('无法创建图片 blob'))
        return
      }
      
      try {
        const arrayBuffer = await blob.arrayBuffer()
        const buffer = new Uint8Array(arrayBuffer)
        
        const result = await window.electronAPI.writeFile(outputPath, Array.from(buffer))
        if (result.success) {
          resolve()
        } else {
          reject(new Error(result.error || '写入文件失败'))
        }
      } catch (error) {
        reject(error)
      }
    }, mimeType, quality)
  })
}

const startConvert = async () => {
  if (!pdfFile.value || !canvasRef.value) return
  
  isProcessing.value = true
  showProgress.value = true
  progress.value = 0
  currentPage.value = 0
  totalPages.value = pdfFile.value.pageCount
  
  try {
    const pdfjs = await loadPdfJs()
    
    const pdfBytes = await readFileAsArrayBuffer(pdfFile.value.path)
    const pdf = await pdfjs.getDocument({ data: pdfBytes }).promise
    
    const fileName = await window.electronAPI.pathBasename(pdfFile.value.name, '.pdf')
    const prefix = fileNamePrefix.value || fileName + '_'
    const ext = outputFormat.value
    
    for (let i = 1; i <= totalPages.value; i++) {
      currentPage.value = i
      progress.value = ((i - 1) / totalPages.value) * 100
      
      await renderPageToCanvas(pdf, i, canvasRef.value)
      
      const pageNum = i.toString().padStart(Math.max(3, totalPages.value.toString().length), '0')
      const outputFileName = `${prefix}${pageNum}.${ext}`
      const outputPath = await window.electronAPI.pathJoin(outputDir.value, outputFileName)
      
      await saveCanvasAsImage(canvasRef.value, outputPath, outputFormat.value)
      
      progress.value = (i / totalPages.value) * 100
    }
    
    progress.value = 100
    
    await window.electronAPI.openDirectory(outputDir.value)
    showToast('转换成功！', 'success')
  } catch (error) {
    console.error('转换失败:', error)
    showToast('转换失败: ' + String(error), 'error')
  } finally {
    isProcessing.value = false
    setTimeout(() => {
      showProgress.value = false
      progress.value = 0
      currentPage.value = 0
      totalPages.value = 0
    }, 1000)
  }
}

const showToast = (message: string, type: 'success' | 'error') => {
  const toast = document.createElement('div')
  toast.className = `toast ${type}`
  toast.innerHTML = `
    <svg class="toast-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
      ${type === 'success' 
        ? '<polyline points="20,6 9,17 4,12"/>' 
        : '<circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/>'}
    </svg>
    <span class="toast-message">${message}</span>
  `
  document.body.appendChild(toast)
  
  setTimeout(() => {
    toast.remove()
  }, 3000)
}

onMounted(async () => {
  const homeDir = await window.electronAPI.getHomeDir()
  if (homeDir) {
    outputDir.value = homeDir + '\\Documents'
  }
})
</script>

<style scoped>
@keyframes spin {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}

.spinner circle {
  stroke-dasharray: 60;
  stroke-dashoffset: 20;
}
</style>
