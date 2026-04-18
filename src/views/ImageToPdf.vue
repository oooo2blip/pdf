<template>
  <div class="page-container">
    <h1 class="page-title">图片转 PDF</h1>
    <p class="page-description">将 JPG / PNG 图片转换为 PDF 文件，支持生成单页或多页 PDF</p>
    
    <div class="card">
      <h2 class="card-title">
        <svg class="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <rect x="3" y="3" width="18" height="18" rx="2" ry="2"/>
          <polyline points="16,18 12,14 8,18"/>
          <line x1="12" y1="14" x2="12" y2="6"/>
        </svg>
        添加图片
      </h2>
      
      <div 
        class="drop-zone"
        @click="handleSelectFiles"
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
        <p class="drop-zone-text">点击选择或拖拽图片到此处</p>
        <p class="drop-zone-hint">支持 JPG、PNG 格式，可选择多张图片</p>
      </div>
    </div>
    
    <div v-if="images.length > 0" class="card">
      <h2 class="card-title">
        <svg class="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <rect x="3" y="3" width="18" height="18" rx="2" ry="2"/>
          <circle cx="8.5" cy="8.5" r="1.5"/>
          <polyline points="21,15 16,10 5,21"/>
        </svg>
        图片列表 ({{ images.length }} 张图片)
      </h2>
      
      <div class="file-list">
        <div 
          v-for="(image, index) in images" 
          :key="image.id" 
          class="file-item"
        >
          <button class="action-btn drag-handle" title="拖拽排序">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <circle cx="9" cy="5" r="1"/>
              <circle cx="9" cy="12" r="1"/>
              <circle cx="9" cy="19" r="1"/>
              <circle cx="15" cy="5" r="1"/>
              <circle cx="15" cy="12" r="1"/>
              <circle cx="15" cy="19" r="1"/>
            </svg>
          </button>
          
          <svg class="file-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <rect x="3" y="3" width="18" height="18" rx="2" ry="2"/>
            <circle cx="8.5" cy="8.5" r="1.5"/>
            <polyline points="21,15 16,10 5,21"/>
          </svg>
          
          <div class="file-info">
            <p class="file-name">{{ image.name }}</p>
            <p class="file-meta">{{ image.width }} × {{ image.height }} · {{ formatFileSize(image.size) }}</p>
          </div>
          
          <div class="file-actions">
            <button 
              v-if="index > 0"
              class="action-btn" 
              @click="moveUp(index)"
              title="上移"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <polyline points="18,15 12,9 6,15"/>
              </svg>
            </button>
            <button 
              v-if="index < images.length - 1"
              class="action-btn" 
              @click="moveDown(index)"
              title="下移"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <polyline points="6,9 12,15 18,9"/>
              </svg>
            </button>
            <button 
              class="action-btn danger" 
              @click="removeImage(index)"
              title="移除"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <line x1="18" y1="6" x2="6" y2="18"/>
                <line x1="6" y1="6" x2="18" y2="18"/>
              </svg>
            </button>
          </div>
        </div>
      </div>
      
      <div style="margin-top: 20px;">
        <button class="btn btn-secondary" @click="clearAllImages">
          <svg style="width: 16px; height: 16px;" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <line x1="18" y1="6" x2="6" y2="18"/>
            <line x1="6" y1="6" x2="18" y2="18"/>
          </svg>
          清空列表
        </button>
      </div>
    </div>
    
    <div v-if="images.length > 0" class="card">
      <h2 class="card-title">
        <svg class="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <circle cx="12" cy="12" r="10"/>
          <polyline points="12,6 12,12 16,14"/>
        </svg>
        转换设置
      </h2>
      
      <div class="form-group">
        <label class="form-label">页面大小</label>
        <select class="form-select" v-model="pageSize">
          <option value="original">原始大小</option>
          <option value="A4">A4</option>
        </select>
      </div>
      
      <div v-if="pageSize === 'A4'" class="form-group">
        <label class="form-label">页面方向</label>
        <div class="radio-group">
          <div class="radio-item">
            <input 
              type="radio" 
              id="orient-portrait" 
              v-model="orientation" 
              value="portrait"
            />
            <label for="orient-portrait">纵向</label>
          </div>
          <div class="radio-item">
            <input 
              type="radio" 
              id="orient-landscape" 
              v-model="orientation" 
              value="landscape"
            />
            <label for="orient-landscape">横向</label>
          </div>
        </div>
      </div>
      
      <div style="margin-top: 20px; display: flex; justify-content: flex-end;">
        <button 
          class="btn btn-primary" 
          @click="startConvert"
          :disabled="isProcessing || images.length === 0"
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
    
    <div v-if="images.length === 0" class="card">
      <div class="empty-state">
        <svg class="empty-state-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <rect x="3" y="3" width="18" height="18" rx="2" ry="2"/>
          <polyline points="16,18 12,14 8,18"/>
          <line x1="12" y1="14" x2="12" y2="6"/>
        </svg>
        <p class="empty-state-text">暂无图片</p>
        <p class="empty-state-hint">请点击上方区域添加图片进行转换</p>
      </div>
    </div>
    
    <div v-if="showProgress" class="card">
      <h2 class="card-title">处理进度</h2>
      <div class="progress-container">
        <div class="progress-bar">
          <div class="progress-fill" :style="{ width: progress + '%' }"></div>
        </div>
        <p class="progress-text">{{ progress.toFixed(0) }}% 完成</p>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'

interface ImageFile {
  id: string
  path: string
  name: string
  width: number
  height: number
  size: number
}

const images = ref<ImageFile[]>([])
const isDragOver = ref(false)
const pageSize = ref('original')
const orientation = ref('portrait')
const isProcessing = ref(false)
const showProgress = ref(false)
const progress = ref(0)

const formatFileSize = (bytes: number): string => {
  if (bytes < 1024) return bytes + ' B'
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB'
  return (bytes / (1024 * 1024)).toFixed(1) + ' MB'
}

const handleSelectFiles = async () => {
  const filePaths = await window.electronAPI.selectImageFiles()
  if (filePaths && filePaths.length > 0) {
    await addImages(filePaths)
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
    const imagePaths: string[] = []
    for (let i = 0; i < files.length; i++) {
      const file = files[i]
      const ext = file.name.toLowerCase()
      if (ext.endsWith('.jpg') || ext.endsWith('.jpeg') || ext.endsWith('.png')) {
        imagePaths.push(file.path)
      }
    }
    if (imagePaths.length > 0) {
      addImages(imagePaths)
    }
  }
}

const getImageDimensions = async (filePath: string): Promise<{ width: number; height: number }> => {
  return new Promise((resolve) => {
    const img = new Image()
    img.onload = () => {
      resolve({ width: img.width, height: img.height })
    }
    img.onerror = () => {
      resolve({ width: 0, height: 0 })
    }
    img.src = `file://${filePath}`
  })
}

const addImages = async (filePaths: string[]) => {
  for (const filePath of filePaths) {
    const ext = filePath.toLowerCase()
    if (!ext.endsWith('.jpg') && !ext.endsWith('.jpeg') && !ext.endsWith('.png')) continue
    
    const fileInfo = await window.electronAPI.getFileInfo(filePath)
    if (!fileInfo) continue
    
    const dimensions = await getImageDimensions(filePath)
    
    images.value.push({
      id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
      path: filePath,
      name: fileInfo.name,
      width: dimensions.width,
      height: dimensions.height,
      size: fileInfo.size
    })
  }
}

const moveUp = (index: number) => {
  if (index > 0) {
    const temp = images.value[index]
    images.value[index] = images.value[index - 1]
    images.value[index - 1] = temp
  }
}

const moveDown = (index: number) => {
  if (index < images.value.length - 1) {
    const temp = images.value[index]
    images.value[index] = images.value[index + 1]
    images.value[index + 1] = temp
  }
}

const removeImage = (index: number) => {
  images.value.splice(index, 1)
}

const clearAllImages = () => {
  images.value = []
}

const startConvert = async () => {
  if (images.value.length === 0) return
  
  const defaultName = 'images_' + new Date().toISOString().slice(0, 10) + '.pdf'
  const savePath = await window.electronAPI.selectSavePath(defaultName)
  
  if (!savePath) return
  
  isProcessing.value = true
  showProgress.value = true
  progress.value = 0
  
  window.electronAPI.onImagesToPdfProgress((p: number) => {
    progress.value = p
  })
  
  const imagePaths = images.value.map(img => img.path)
  const result = await window.electronAPI.imagesToPdf(
    imagePaths, 
    savePath, 
    { 
      pageSize: pageSize.value, 
      orientation: orientation.value 
    }
  )
  
  isProcessing.value = false
  
  if (result.success) {
    const outputDir = await window.electronAPI.pathDirname(savePath)
    await window.electronAPI.openDirectory(outputDir)
    showToast('转换成功！', 'success')
  } else {
    showToast('转换失败: ' + result.error, 'error')
  }
  
  setTimeout(() => {
    showProgress.value = false
    progress.value = 0
  }, 1000)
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
