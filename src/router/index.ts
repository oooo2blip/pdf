import { createRouter, createWebHashHistory, RouteRecordRaw } from 'vue-router'
import MergePdf from '@/views/MergePdf.vue'
import SplitPdf from '@/views/SplitPdf.vue'
import PdfToImage from '@/views/PdfToImage.vue'
import ImageToPdf from '@/views/ImageToPdf.vue'

const routes: RouteRecordRaw[] = [
  {
    path: '/',
    name: 'MergePdf',
    component: MergePdf,
    meta: { title: 'PDF 合并' }
  },
  {
    path: '/split',
    name: 'SplitPdf',
    component: SplitPdf,
    meta: { title: 'PDF 拆分' }
  },
  {
    path: '/pdf-to-image',
    name: 'PdfToImage',
    component: PdfToImage,
    meta: { title: 'PDF 转图片' }
  },
  {
    path: '/image-to-pdf',
    name: 'ImageToPdf',
    component: ImageToPdf,
    meta: { title: '图片转 PDF' }
  }
]

const router = createRouter({
  history: createWebHashHistory(),
  routes
})

router.beforeEach((to, _from, next) => {
  document.title = `${to.meta.title || 'PDF 工具箱'}`
  next()
})

export default router
