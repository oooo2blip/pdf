<template>
  <div class="page-container">
    <h1 class="page-title">PDF 合并</h1>
    <p class="page-description">将多个 PDF 文件合并为一个文件，支持调整文件顺序</p>
    
    <div class="card">
      <h2 class="card-title">
        <svg class="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M8 3H7a2 2 0 0 0-2 2v5a2 2 0 0 0 2 2h5a2 2 0 0 0 2-2V5a2 2 0 0 0-2-2h-1"/>
          <path d="M19 8h1a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-5a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h1"/>
          <line x1="12" y1="17" x2="12" y2="22"/>
          <line x1="9" y1="20" x2="15" y2="20"/>
        </svg>
        添加 PDF 文件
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
        <p class="drop-zone-text">点击选择或拖拽 PDF 文件到此处</p>
        <p class="drop-zone-hint">支持选择多个 PDF 文件</p>
      </div>
    </div>
    
    <div v-if="pdfFiles.length > 0" class="card">
      <h2 class="card-title">
        <svg class="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
          <polyline points="14,2 14,8 20,8"/>
        </svg>
        文件列表 ({{ pdfFiles.length }} 个文件)
      </h2>
      
      <div class="file-list" ref="fileListRef">
        <div 
          v-for="(file, index) in pdfFiles" 
          :key="file.id" 
          class="file-item"
          :data-index="index"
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
            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
            <polyline points="14,2 14,8 20,8"/>
            <line x1="16" y1="13" x2="8" y2="13"/>
            <line x1="16" y1="17" x2="8" y2="17"/>
            <polyline points="10,9 9,9 8,9"/>
          </svg>
          
          <div class="file-info">
            <p class="file-name">{{ file.name }}</p>
            <p class="file-meta">{{ file.pageCount }} 页 · {{ formatFileSize(file.size) }}</p>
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
              v-if="index < pdfFiles.length - 1"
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
              @click="removeFile(index)"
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
      
      <div style="margin-top: 20px; display: flex; justify-content: space-between; align-items: center;">
        <button class="btn btn-secondary" @click="clearAllFiles">
          <svg style="width: 16px; height: 16px;" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <line x1="18" y1="6" x2="6" y2="18"/>
            <line x1="6" y1="6" x2="18" y2="18"/>
          </svg>
          清空列表
        </button>
        
        <button 
          class="btn btn-primary" 
          @click="startMerge"
          :disabled="isProcessing || pdfFiles.length < 2"
        >
          <svg v-if="!isProcessing" style="width: 16px; height: 16px;" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/>
            <polyline points="17,21 17,13 7,13 7,21"/>
            <polyline points="7,3 7,8 15,8"/>
          </svg>
          <svg v-else class="spinner" style="width: 16px; height: 16px; animation: spin 1s linear infinite;" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <circle cx="12" cy="12" r="10"/>
          </svg>
          {{ isProcessing ? '处理中...' : '开始合并' }}
        </button>
      </div>
    </div>
    
    <div v-else class="card">
      <div class="empty-state">
        <svg class="empty-state-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
          <polyline points="14,2 14,8 20,8"/>
          <line x1="16" y1="13" x2="8" y2="13"/>
          <line x1="16" y1="17" x2="8" y2="17"/>
          <polyline points="10,9 9,9 8,9"/>
        </svg>
        <p class="empty-state-text">暂无 PDF 文件</p>
        <p class="empty-state-hint">请点击上方区域添加 PDF 文件进行合并</p>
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
import { ref, onMounted, onUnmounted } from 'vue'

interface PdfFile {
  id: string
  path: string
  name: string
  pageCount: number
  size: number
}

const pdfFiles = ref<PdfFile[]>([])
const isDragOver = ref(false)
const isProcessing = ref(false)
const showProgress = ref(false)
const progress = ref(0)
const fileListRef = ref<HTMLElement | null>(null)

let draggedIndex: number | null = null

const formatFileSize = (bytes: number): string => {
  if (bytes < 1024) return bytes + ' B'
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB'
  return (bytes / (1024 * 1024)).toFixed(1) + ' MB'
}

const handleSelectFiles = async () => {
  const filePaths = await window.electronAPI.selectPdfFiles()
  if (filePaths && filePaths.length > 0) {
    await addPdfFiles(filePaths)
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
    const pdfPaths: string[] = []
    for (let i = 0; i < files.length; i++) {
      const file = files[i]
      if (file.name.toLowerCase().endsWith('.pdf')) {
        pdfPaths.push(file.path)
      }
    }
    if (pdfPaths.length > 0) {
      addPdfFiles(pdfPaths)
    }
  }
}

const addPdfFiles = async (filePaths: string[]) => {
  for (const filePath of filePaths) {
    const pdfInfo = await window.electronAPI.getPdfInfo(filePath)
    if (pdfInfo) {
      pdfFiles.value.push({
        id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
        path: filePath,
        name: pdfInfo.fileName,
        pageCount: pdfInfo.pageCount,
        size: pdfInfo.fileSize
      })
    }
  }
}

const moveUp = (index: number) => {
  if (index > 0) {
    const temp = pdfFiles.value[index]
    pdfFiles.value[index] = pdfFiles.value[index - 1]
    pdfFiles.value[index - 1] = temp
  }
}

const moveDown = (index: number) => {
  if (index < pdfFiles.value.length - 1) {
    const temp = pdfFiles.value[index]
    pdfFiles.value[index] = pdfFiles.value[index + 1]
    pdfFiles.value[index + 1] = temp
  }
}

const removeFile = (index: number) => {
  pdfFiles.value.splice(index, 1)
}

const clearAllFiles = () => {
  pdfFiles.value = []
}

const startMerge = async () => {
  if (pdfFiles.value.length < 2) return
  
  const defaultName = 'merged_' + new Date().toISOString().slice(0, 10) + '.pdf'
  const savePath = await window.electronAPI.selectSavePath(defaultName)
  
  if (!savePath) return
  
  isProcessing.value = true
  showProgress.value = true
  progress.value = 0
  
  window.electronAPI.onMergeProgress((p: number) => {
    progress.value = p
  })
  
  const filePaths = pdfFiles.value.map(f => f.path)
  const result = await window.electronAPI.mergePdfs(filePaths, savePath)
  
  isProcessing.value = false
  
  if (result.success) {
    const outputDir = await window.electronAPI.pathDirname(savePath)
    await window.electronAPI.openDirectory(outputDir)
    showToast('合并成功！', 'success')
  } else {
    showToast('合并失败: ' + result.error, 'error')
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

const handleDragStart = (e: DragEvent, index: number) => {
  draggedIndex = index
  const target = e.target as HTMLElement
  target.classList.add('sortable-chosen')
}

const handleDragOverItem = (e: DragEvent, index: number) => {
  e.preventDefault()
  if (draggedIndex === null || draggedIndex === index) return
  
  const items = pdfFiles.value
  const draggedItem = items[draggedIndex]
  items.splice(draggedIndex, 1)
  items.splice(index, 0, draggedItem)
  draggedIndex = index
}

const handleDragEnd = (e: DragEvent) => {
  draggedIndex = null
  const target = e.target as HTMLElement
  target.classList.remove('sortable-chosen')
}

onMounted(() => {
  if (fileListRef.value) {
    const items = fileListRef.value.querySelectorAll('.file-item')
    items.forEach((item, index) => {
      item.setAttribute('draggable', 'true')
      item.addEventListener('dragstart', (e) => handleDragStart(e as DragEvent, index))
      item.addEventListener('dragover', (e) => handleDragOverItem(e as DragEvent, index))
      item.addEventListener('dragend', handleDragEnd)
    })
  }
})

onUnmounted(() => {
  // Clean up if needed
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
