<template>
  <div class="page-container">
    <h1 class="page-title">PDF 拆分</h1>
    <p class="page-description">按页码拆分 PDF 文件，可导出单个或多个页面</p>
    
    <div class="card">
      <h2 class="card-title">
        <svg class="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <rect x="3" y="3" width="18" height="18" rx="2" ry="2"/>
          <line x1="12" y1="3" x2="12" y2="21"/>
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
          <rect x="3" y="3" width="18" height="18" rx="2" ry="2"/>
          <line x1="9" y1="21" x2="15" y2="21"/>
          <line x1="12" y1="18" x2="12" y2="21"/>
        </svg>
        选择拆分方式
      </h2>
      
      <div class="form-group">
        <label class="form-label">拆分模式</label>
        <div class="radio-group">
          <div class="radio-item">
            <input 
              type="radio" 
              id="mode-each" 
              v-model="splitMode" 
              value="each"
            />
            <label for="mode-each">每页一个文件</label>
          </div>
          <div class="radio-item">
            <input 
              type="radio" 
              id="mode-range" 
              v-model="splitMode" 
              value="range"
            />
            <label for="mode-range">自定义页码范围</label>
          </div>
          <div class="radio-item">
            <input 
              type="radio" 
              id="mode-selected" 
              v-model="splitMode" 
              value="selected"
            />
            <label for="mode-selected">选择特定页面</label>
          </div>
        </div>
      </div>
      
      <div v-if="splitMode === 'range'" class="form-group">
        <label class="form-label">页码范围（例如：1-3,5,7-9）</label>
        <input 
          type="text" 
          class="form-input" 
          v-model="pageRange"
          placeholder="输入页码范围，如 1-5,7,9-12"
        />
        <p v-if="pageRangeError" style="color: #dc3545; font-size: 12px; margin-top: 4px;">
          {{ pageRangeError }}
        </p>
      </div>
      
      <div v-if="splitMode === 'selected'" class="form-group">
        <label class="form-label">选择页面（点击选择，支持多选）</label>
        <div class="checkbox-group" style="max-height: 200px; overflow-y: auto; padding: 8px;">
          <div 
            v-for="page in pageNumbers" 
            :key="page" 
            class="checkbox-item"
            :class="{ selected: selectedPages.includes(page) }"
            @click="togglePageSelection(page)"
          >
            {{ page }}
          </div>
        </div>
        <p v-if="selectedPages.length === 0" style="color: #6c757d; font-size: 12px; margin-top: 8px;">
          请选择至少一个页面
        </p>
      </div>
    </div>
    
    <div v-if="pdfFile" class="card">
      <h2 class="card-title">
        <svg class="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>
          <polyline points="9,22 9,12 15,12 15,22"/>
        </svg>
        输出设置
      </h2>
      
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
          placeholder="例如：output_"
        />
      </div>
      
      <div style="margin-top: 20px; display: flex; justify-content: flex-end;">
        <button 
          class="btn btn-primary" 
          @click="startSplit"
          :disabled="isProcessing || !canSplit"
        >
          <svg v-if="!isProcessing" style="width: 16px; height: 16px;" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/>
            <polyline points="17,21 17,13 7,13 7,21"/>
            <polyline points="7,3 7,8 15,8"/>
          </svg>
          <svg v-else class="spinner" style="width: 16px; height: 16px; animation: spin 1s linear infinite;" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <circle cx="12" cy="12" r="10"/>
          </svg>
          {{ isProcessing ? '处理中...' : '开始拆分' }}
        </button>
      </div>
    </div>
    
    <div v-if="!pdfFile" class="card">
      <div class="empty-state">
        <svg class="empty-state-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <rect x="3" y="3" width="18" height="18" rx="2" ry="2"/>
          <line x1="12" y1="3" x2="12" y2="21"/>
        </svg>
        <p class="empty-state-text">暂无 PDF 文件</p>
        <p class="empty-state-hint">请点击上方区域添加 PDF 文件进行拆分</p>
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
import { ref, computed, watch, onMounted } from 'vue'

interface PdfFile {
  path: string
  name: string
  pageCount: number
  size: number
}

const pdfFile = ref<PdfFile | null>(null)
const isDragOver = ref(false)
const splitMode = ref('each')
const pageRange = ref('')
const pageRangeError = ref('')
const selectedPages = ref<number[]>([])
const outputDir = ref('')
const fileNamePrefix = ref('')
const isProcessing = ref(false)
const showProgress = ref(false)
const progress = ref(0)

const pageNumbers = computed(() => {
  if (!pdfFile.value) return []
  return Array.from({ length: pdfFile.value.pageCount }, (_, i) => i + 1)
})

const canSplit = computed(() => {
  if (!pdfFile.value) return false
  if (!outputDir.value) return false
  
  if (splitMode.value === 'range') {
    const ranges = parsePageRange(pageRange.value)
    return ranges.length > 0 && !pageRangeError.value
  }
  
  if (splitMode.value === 'selected') {
    return selectedPages.value.length > 0
  }
  
  return true
})

const formatFileSize = (bytes: number): string => {
  if (bytes < 1024) return bytes + ' B'
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB'
  return (bytes / (1024 * 1024)).toFixed(1) + ' MB'
}

const parsePageRange = (rangeStr: string): number[][] => {
  if (!rangeStr.trim()) {
    pageRangeError.value = '请输入页码范围'
    return []
  }
  
  pageRangeError.value = ''
  const parts = rangeStr.split(',')
  const ranges: number[][] = []
  const totalPages = pdfFile.value?.pageCount || 0
  
  for (const part of parts) {
    const trimmed = part.trim()
    if (!trimmed) continue
    
    if (trimmed.includes('-')) {
      const [startStr, endStr] = trimmed.split('-').map(s => s.trim())
      const start = parseInt(startStr)
      const end = parseInt(endStr)
      
      if (isNaN(start) || isNaN(end) || start < 1 || end < 1 || start > end) {
        pageRangeError.value = `无效的页码范围: ${trimmed}`
        return []
      }
      
      if (totalPages > 0 && (start > totalPages || end > totalPages)) {
        pageRangeError.value = `页码超出范围（最大 ${totalPages} 页）`
        return []
      }
      
      const range: number[] = []
      for (let i = start - 1; i < end; i++) {
        range.push(i)
      }
      ranges.push(range)
    } else {
      const page = parseInt(trimmed)
      if (isNaN(page) || page < 1) {
        pageRangeError.value = `无效的页码: ${trimmed}`
        return []
      }
      
      if (totalPages > 0 && page > totalPages) {
        pageRangeError.value = `页码超出范围（最大 ${totalPages} 页）`
        return []
      }
      
      ranges.push([page - 1])
    }
  }
  
  return ranges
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
    selectedPages.value = []
    splitMode.value = 'each'
    pageRange.value = ''
    pageRangeError.value = ''
  }
}

const clearFile = () => {
  pdfFile.value = null
  selectedPages.value = []
  pageRange.value = ''
  pageRangeError.value = ''
}

const togglePageSelection = (page: number) => {
  const index = selectedPages.value.indexOf(page)
  if (index > -1) {
    selectedPages.value.splice(index, 1)
  } else {
    selectedPages.value.push(page)
  }
}

const selectOutputDir = async () => {
  const dir = await window.electronAPI.selectDirectory()
  if (dir) {
    outputDir.value = dir
  }
}

const startSplit = async () => {
  if (!pdfFile.value || !canSplit.value) return
  
  isProcessing.value = true
  showProgress.value = true
  progress.value = 0
  
  window.electronAPI.onSplitProgress((p: number) => {
    progress.value = p
  })
  
  let pageRanges: number[][] = []
  
  if (splitMode.value === 'each') {
    for (let i = 0; i < pdfFile.value.pageCount; i++) {
      pageRanges.push([i])
    }
  } else if (splitMode.value === 'range') {
    pageRanges = parsePageRange(pageRange.value)
  } else if (splitMode.value === 'selected') {
    for (const page of selectedPages.value) {
      pageRanges.push([page - 1])
    }
  }
  
  const result = await window.electronAPI.splitPdf(
    pdfFile.value.path, 
    pageRanges, 
    outputDir.value
  )
  
  isProcessing.value = false
  
  if (result.success) {
    await window.electronAPI.openDirectory(outputDir.value)
    showToast('拆分成功！', 'success')
  } else {
    showToast('拆分失败: ' + result.error, 'error')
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

watch(pageRange, () => {
  if (splitMode.value === 'range' && pageRange.value) {
    parsePageRange(pageRange.value)
  }
})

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
