import { renderCardCanvas } from './render.js'
import { formatYmd } from './date.js'

/** 将 canvas 转为 Blob（PNG / JPEG） */
export function canvasToBlob(canvas, format = 'png') {
  return new Promise((resolve, reject) => {
    const mime = format === 'jpeg' ? 'image/jpeg' : 'image/png'
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error('图片导出失败，请重试'))),
      mime,
      0.92
    )
  })
}

/** 触发浏览器下载 */
export function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  link.rel = 'noopener'
  link.style.display = 'none'
  document.body.appendChild(link)
  link.click()
  link.remove()
  setTimeout(() => URL.revokeObjectURL(url), 5000)
}

/** 清理文件名中的非法字符 */
export function safeFileName(text) {
  return String(text || '')
    .replace(/[\\/:*?"<>|\s]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 40)
}

/** 导出文件名：身份证测试_正面_张三_110101199001011234.png */
export function buildFileName(side, person, format) {
  const ext = format === 'jpeg' ? 'jpg' : 'png'
  const label = side === 'front' ? '正面' : '反面'
  return `身份证测试_${label}_${safeFileName(person.name) || '未命名'}_${person.idNumber}.${ext}`
}

/**
 * 导出单张图片（正面或反面）
 */
export async function exportSideImage({ side, person, backImg, avatarImg, style, index = 0 }) {
  const canvas = renderCardCanvas({ side, person, backImg, avatarImg, style })
  const blob = await canvasToBlob(canvas, style.exportFormat)
  const prefix = index > 0 ? `${String(index).padStart(2, '0')}_` : ''
  downloadBlob(blob, prefix + buildFileName(side, person, style.exportFormat))
}

/**
 * 批量导出全部记录的正反面图片为 ZIP 压缩包
 */
export async function exportBatchZip({ items, backImg, avatarImgFor, style, onProgress }) {
  const { default: JSZip } = await import('jszip')
  const zip = new JSZip()
  const folder = zip.folder(`身份证测试图片_${items.length}人`)
  const total = items.length * 2
  let done = 0

  for (let i = 0; i < items.length; i++) {
    const person = items[i]
    for (const side of ['front', 'back']) {
      const canvas = renderCardCanvas({
        side,
        person,
        backImg,
        avatarImg: avatarImgFor(person),
        style,
      })
      const blob = await canvasToBlob(canvas, style.exportFormat)
      folder.file(`${String(i + 1).padStart(2, '0')}_${buildFileName(side, person, style.exportFormat)}`, blob)
      done += 1
      if (typeof onProgress === 'function') onProgress(done, total)
      // 让出主线程，避免界面卡顿
      await new Promise((resolve) => setTimeout(resolve, 0))
    }
  }

  const content = await zip.generateAsync({ type: 'blob', compression: 'STORE' })
  const stamp = formatYmd(new Date()).replace(/-/g, '')
  downloadBlob(content, `身份证测试图片_${items.length}人_${stamp}.zip`)
}
