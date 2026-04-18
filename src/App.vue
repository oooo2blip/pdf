<template>
  <div class="app-container">
    <div class="title-bar" :class="{ 'is-maximized': isMaximized }">
      <div class="title-bar-drag">
        <div class="app-logo">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
            <polyline points="14,2 14,8 20,8"/>
            <line x1="16" y1="13" x2="8" y2="13"/>
            <line x1="16" y1="17" x2="8" y2="17"/>
            <polyline points="10,9 9,9 8,9"/>
          </svg>
        </div>
        <span class="app-title">PDF 工具箱</span>
      </div>
      <div class="title-bar-controls">
        <button class="title-bar-btn" @click="minimizeWindow" title="最小化">
          <svg viewBox="0 0 10 10"><rect width="10" height="1" y="4.5" rx=".5"/></svg>
        </button>
        <button class="title-bar-btn" @click="maximizeWindow" title="最大化">
          <svg v-if="!isMaximized" viewBox="0 0 10 10"><rect x=".5" y=".5" width="9" height="9" rx=".5" fill="none" stroke="currentColor" stroke-width="1"/></svg>
          <svg v-else viewBox="0 0 10 10">
            <path d="M2.5 6h3.5v3.5a1 1 0 0 1-1 1H1.5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h1z" fill="none" stroke="currentColor" stroke-width="1"/>
            <path d="M4 2.5h3.5a1 1 0 0 1 1 1V7a1 1 0 0 1-1 1h-1v-3.5A1.5 1.5 0 0 0 5 2.5H4z" fill="none" stroke="currentColor" stroke-width="1"/>
          </svg>
        </button>
        <button class="title-bar-btn close-btn" @click="closeWindow" title="关闭">
          <svg viewBox="0 0 10 10">
            <path d="M1 1l8 8M9 1l-8 8" stroke="currentColor" stroke-width="1.5"/>
          </svg>
        </button>
      </div>
    </div>
    
    <div class="main-content">
      <nav class="sidebar">
        <div class="nav-list">
          <router-link 
            v-for="item in navItems" 
            :key="item.path" 
            :to="item.path" 
            class="nav-item"
            :class="{ active: $route.path === item.path }"
          >
            <component :is="item.icon" class="nav-icon" />
            <span class="nav-text">{{ item.label }}</span>
          </router-link>
        </div>
      </nav>
      
      <main class="content-area">
        <router-view />
      </main>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, h } from 'vue'
import { useRoute } from 'vue-router'

const isMaximized = ref(false)

const minimizeWindow = () => {
  window.electronAPI.minimizeWindow()
}

const maximizeWindow = () => {
  window.electronAPI.maximizeWindow()
  isMaximized.value = !isMaximized.value
}

const closeWindow = () => {
  window.electronAPI.closeWindow()
}

const MergeIcon = () => h('svg', { viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': '2' }, [
  h('path', { d: 'M8 3H7a2 2 0 0 0-2 2v5a2 2 0 0 0 2 2h5a2 2 0 0 0 2-2V5a2 2 0 0 0-2-2h-1' }),
  h('path', { d: 'M19 8h1a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-5a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h1' }),
  h('line', { x1: '12', y1: '17', x2: '12', y2: '22' }),
  h('line', { x1: '9', y1: '20', x2: '15', y2: '20' })
])

const SplitIcon = () => h('svg', { viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': '2' }, [
  h('rect', { x: '3', y: '3', width: '18', height: '18', rx: '2', ry: '2' }),
  h('line', { x1: '12', y1: '3', x2: '12', y2: '21' })
])

const PdfToImageIcon = () => h('svg', { viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': '2' }, [
  h('rect', { x: '3', y: '3', width: '18', height: '18', rx: '2', ry: '2' }),
  h('circle', { cx: '8.5', cy: '8.5', r: '1.5' }),
  h('polyline', { points: '21,15 16,10 5,21' })
])

const ImageToPdfIcon = () => h('svg', { viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': '2' }, [
  h('rect', { x: '3', y: '3', width: '18', height: '18', rx: '2', ry: '2' }),
  h('polyline', { points: '16,18 12,14 8,18' }),
  h('line', { x1: '12', y1: '14', x2: '12', y2: '6' })
])

const navItems = [
  { path: '/', label: 'PDF 合并', icon: MergeIcon },
  { path: '/split', label: 'PDF 拆分', icon: SplitIcon },
  { path: '/pdf-to-image', label: 'PDF 转图片', icon: PdfToImageIcon },
  { path: '/image-to-pdf', label: '图片转 PDF', icon: ImageToPdfIcon }
]
</script>
