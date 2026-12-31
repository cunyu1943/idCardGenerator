import { FONTS, THEMES } from '../constants/options.js'
import { formatCnDate, formatDotDate } from './date.js'
import { formatGender } from './idcard.js'

/** 卡片逻辑尺寸（宽高比 85.6 : 54） */
export const CARD_W = 856
export const CARD_H = 540

/**
 * 反面参考图（549×364）中卡片主体的裁剪区域；
 * idcard-back-base.png 即为该区域（含去除原文字后的底图）。
 */
const BACK_REF = { x: 36, y: 27, w: 482, h: 305 }
const mapBackX = (x) => ((x - BACK_REF.x) / BACK_REF.w) * CARD_W
const mapBackY = (y) => ((y - BACK_REF.y) / BACK_REF.h) * CARD_H

/** 反面文字排版（由参考图中“签发机关 / 有效期限”两行的位置换算得到） */
export const BACK_LAYOUT = {
  labelX: mapBackX(153),
  valueX: mapBackX(240.5),
  line1Y: mapBackY(263.5),
  line2Y: mapBackY(301.5),
  labelSize: 27.5,
  valueSize: 31.5,
  maxValueWidth: CARD_W - mapBackX(240.5) - 46,
}

export function resolveFontFamily(style) {
  return (FONTS[style?.fontKey] || FONTS.hei).family
}

export function resolveTheme(style) {
  if (style?.themeKey === 'custom') {
    return {
      from: style.customBgFrom,
      to: style.customBgTo,
      accent: style.customAccent,
      label: style.customLabel,
    }
  }
  return THEMES[style?.themeKey] || THEMES.classic
}

/* ------------------------------ 通用绘制辅助 ------------------------------ */

function hexToRgb(hex) {
  let h = String(hex || '').trim().replace('#', '')
  if (h.length === 3) h = h.split('').map((c) => c + c).join('')
  if (!/^[0-9a-fA-F]{6}$/.test(h)) return { r: 47, g: 127, b: 191 }
  return {
    r: parseInt(h.slice(0, 2), 16),
    g: parseInt(h.slice(2, 4), 16),
    b: parseInt(h.slice(4, 6), 16),
  }
}

function withAlpha(hex, alpha) {
  const { r, g, b } = hexToRgb(hex)
  return `rgba(${r}, ${g}, ${b}, ${Math.max(0, Math.min(1, alpha))})`
}

function roundRectPath(ctx, x, y, w, h, r) {
  const rr = Math.max(0, Math.min(r, w / 2, h / 2))
  ctx.beginPath()
  ctx.moveTo(x + rr, y)
  ctx.lineTo(x + w - rr, y)
  ctx.arcTo(x + w, y, x + w, y + rr, rr)
  ctx.lineTo(x + w, y + h - rr)
  ctx.arcTo(x + w, y + h, x + w - rr, y + h, rr)
  ctx.lineTo(x + rr, y + h)
  ctx.arcTo(x, y + h, x, y + h - rr, rr)
  ctx.lineTo(x, y + rr)
  ctx.arcTo(x, y, x + rr, y, rr)
  ctx.closePath()
}

function setFont(ctx, size, weight, family) {
  ctx.font = `${weight} ${size}px ${family}`
}

function measureSpaced(ctx, text, spacing = 0) {
  const chars = Array.from(String(text))
  if (!spacing) return ctx.measureText(String(text)).width
  let w = 0
  for (const ch of chars) w += ctx.measureText(ch).width + spacing
  return Math.max(0, w - spacing)
}

function drawSpacedText(ctx, text, x, y, spacing = 0) {
  if (!text) return
  if (!spacing) {
    ctx.fillText(text, x, y)
    return
  }
  let cx = x
  for (const ch of Array.from(text)) {
    ctx.fillText(ch, cx, y)
    cx += ctx.measureText(ch).width + spacing
  }
}

/** 自动缩小字号以适配最大宽度 */
function fitSize(ctx, text, maxWidth, baseSize, weight, family, minSize = 18, spacing = 0) {
  let size = baseSize
  while (size > minSize) {
    setFont(ctx, size, weight, family)
    if (measureSpaced(ctx, text, spacing) <= maxWidth) break
    size -= 0.5
  }
  setFont(ctx, size, weight, family)
  return size
}

/** 按宽度逐字换行（保留手动换行符）；避免末行只剩一个字符 */
function wrapLines(ctx, text, maxWidth) {
  const lines = []
  for (const paragraph of String(text || '').split(/\r?\n/)) {
    let cur = ''
    for (const ch of Array.from(paragraph)) {
      const test = cur + ch
      if (cur && ctx.measureText(test).width > maxWidth) {
        lines.push(cur)
        cur = ch === ' ' ? '' : ch
      } else {
        cur = test
      }
    }
    lines.push(cur)
  }
  if (!lines.length) return ['']

  // 末行只有一个字符时，从上一行挪一个字下来，排版更均衡
  const lastChars = Array.from(lines[lines.length - 1])
  if (lines.length > 1 && lastChars.length === 1) {
    const prevChars = Array.from(lines[lines.length - 2])
    if (prevChars.length > 3) {
      const moved = prevChars.pop()
      lines[lines.length - 2] = prevChars.join('')
      lines[lines.length - 1] = moved + lines[lines.length - 1]
    }
  }
  return lines
}

function ellipsisLine(ctx, text, maxWidth) {
  let s = text
  while (s.length > 1 && ctx.measureText(`${s}…`).width > maxWidth) s = s.slice(0, -1)
  return `${s}…`
}

function drawImageCover(ctx, img, x, y, w, h) {
  const iw = img.naturalWidth || img.width
  const ih = img.naturalHeight || img.height
  if (!iw || !ih) return false
  const scale = Math.max(w / iw, h / ih)
  const dw = iw * scale
  const dh = ih * scale
  ctx.drawImage(img, x + (w - dw) / 2, y + (h - dh) / 2, dw, dh)
  return true
}

function loadable(img) {
  return Boolean(img && img.complete && img.naturalWidth > 0)
}

/* ------------------------------ 正面绘制 ------------------------------ */

function drawGuilloche(ctx, theme, p) {
  const W = CARD_W
  const H = CARD_H
  if (p <= 0) return

  // 1. 横向正弦波纹（底纹主纹理）
  const waveCount = 16
  ctx.lineWidth = 1.1
  for (let i = 0; i < waveCount; i++) {
    const baseY = (i + 0.5) * (H / waveCount)
    const amp = 13 + (i % 4) * 7
    const freq = 0.011 + (i % 3) * 0.004
    const phase = i * 1.37
    ctx.beginPath()
    for (let x = -12; x <= W + 12; x += 6) {
      const y =
        baseY +
        Math.sin(x * freq + phase) * amp +
        Math.sin(x * freq * 2.3 + phase * 1.7) * amp * 0.35
      if (x === -12) ctx.moveTo(x, y)
      else ctx.lineTo(x, y)
    }
    ctx.strokeStyle = withAlpha(theme.accent, 0.17 * p)
    ctx.stroke()
  }

  // 2. 底部团花（同心椭圆）
  ctx.save()
  const cx = W * 0.42
  const cy = H * 1.1
  for (let i = 0; i < 34; i++) {
    const r = 36 + i * 22
    ctx.beginPath()
    ctx.ellipse(cx, cy, r, r * 0.82, 0, 0, Math.PI * 2)
    ctx.strokeStyle = i % 2 === 0 ? withAlpha(theme.accent, 0.07 * p) : `rgba(255,255,255,${0.16 * p})`
    ctx.lineWidth = 1
    ctx.stroke()
  }
  ctx.restore()

  // 3. 右上角放射弧线
  ctx.save()
  const ox = W * 1.02
  const oy = -H * 0.08
  for (let i = 0; i < 14; i++) {
    const r = 90 + i * 30
    ctx.beginPath()
    ctx.arc(ox, oy, r, Math.PI * 0.45, Math.PI * 1.05)
    ctx.strokeStyle = withAlpha(theme.accent, 0.075 * p)
    ctx.lineWidth = 1
    ctx.stroke()
  }
  ctx.restore()

  // 4. 细斜线纹理
  ctx.save()
  ctx.strokeStyle = withAlpha(theme.accent, 0.035 * p)
  ctx.lineWidth = 1
  for (let x = -H; x < W; x += 14) {
    ctx.beginPath()
    ctx.moveTo(x, H)
    ctx.lineTo(x + H, 0)
    ctx.stroke()
  }
  ctx.restore()

  // 5. 底部远山剪影（低对比装饰）
  ctx.save()
  ctx.beginPath()
  ctx.moveTo(0, H)
  ctx.lineTo(0, H * 0.78)
  ctx.bezierCurveTo(W * 0.18, H * 0.64, W * 0.34, H * 0.86, W * 0.52, H * 0.74)
  ctx.bezierCurveTo(W * 0.7, H * 0.62, W * 0.84, H * 0.82, W, H * 0.72)
  ctx.lineTo(W, H)
  ctx.closePath()
  ctx.fillStyle = withAlpha(theme.accent, 0.1 * p)
  ctx.fill()

  ctx.beginPath()
  ctx.moveTo(0, H)
  ctx.lineTo(0, H * 0.86)
  ctx.bezierCurveTo(W * 0.22, H * 0.74, W * 0.4, H * 0.94, W * 0.6, H * 0.84)
  ctx.bezierCurveTo(W * 0.78, H * 0.75, W * 0.9, H * 0.9, W, H * 0.84)
  ctx.lineTo(W, H)
  ctx.closePath()
  ctx.fillStyle = withAlpha(theme.accent, 0.07 * p)
  ctx.fill()
  ctx.restore()
}

function drawAvatarPlaceholder(ctx, rect, gender, theme) {
  const { x, y, w, h } = rect
  const g = ctx.createLinearGradient(x, y, x, y + h)
  g.addColorStop(0, '#ffffff')
  g.addColorStop(1, '#e3edf6')
  ctx.fillStyle = g
  ctx.fillRect(x, y, w, h)
  ctx.fillStyle = withAlpha(theme.accent, 0.35)
  const cx = x + w / 2
  const headR = w * 0.19
  ctx.beginPath()
  ctx.arc(cx, y + h * 0.36, headR, 0, Math.PI * 2)
  ctx.fill()
  ctx.beginPath()
  if (gender === 'female') {
    // 长发轮廓
    ctx.ellipse(cx, y + h * 0.42, headR * 1.32, headR * 1.6, 0, Math.PI, Math.PI * 2)
    ctx.fill()
  }
  ctx.beginPath()
  ctx.ellipse(cx, y + h * 0.92, w * 0.4, h * 0.3, 0, Math.PI, Math.PI * 2)
  ctx.fill()
}

function drawWatermark(ctx, theme, family) {
  ctx.save()
  ctx.translate(CARD_W / 2, CARD_H * 0.48)
  ctx.rotate((-16 * Math.PI) / 180)
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillStyle = withAlpha(theme.label, 0.13)
  setFont(ctx, 70, 700, family)
  drawSpacedTextCenter(ctx, '仅供测试', 0, -12, 10)
  setFont(ctx, 24, 600, family)
  drawSpacedTextCenter(ctx, '非真实证件 · 仅用于测试演示', 0, 48, 2)
  ctx.restore()
}

function drawSpacedTextCenter(ctx, text, cx, y, spacing) {
  const prevAlign = ctx.textAlign
  ctx.textAlign = 'left'
  const w = measureSpaced(ctx, text, spacing)
  drawSpacedText(ctx, text, cx - w / 2, y, spacing)
  ctx.textAlign = prevAlign
}

/**
 * 绘制身份证正面（国徽面为反面，人像面为正面）
 */
export function drawFront(ctx, { person, avatarImg, style, scale = 1, format = 'png' }) {
  const W = CARD_W
  const H = CARD_H
  const theme = resolveTheme(style)
  const family = resolveFontFamily(style)
  const p = Math.max(0, Math.min(1, (Number(style.patternPct) || 0) / 100))
  const radius = Math.max(0, Math.min(40, Number(style.radius) || 0))

  ctx.save()
  ctx.scale(scale, scale)
  ctx.textBaseline = 'alphabetic'
  ctx.textAlign = 'left'

  if (format === 'jpeg') {
    ctx.fillStyle = '#ffffff'
    ctx.fillRect(0, 0, W, H)
  }

  // 卡片裁剪区域（圆角）
  roundRectPath(ctx, 0, 0, W, H, radius)
  ctx.clip()

  // 渐变背景
  const bg = ctx.createLinearGradient(0, 0, W, H)
  bg.addColorStop(0, theme.from)
  bg.addColorStop(1, theme.to)
  ctx.fillStyle = bg
  ctx.fillRect(0, 0, W, H)

  // 柔光
  const glow = ctx.createRadialGradient(W * 0.28, H * 0.16, 20, W * 0.28, H * 0.16, W * 0.74)
  glow.addColorStop(0, 'rgba(255,255,255,0.6)')
  glow.addColorStop(1, 'rgba(255,255,255,0)')
  ctx.fillStyle = glow
  ctx.fillRect(0, 0, W, H)

  // 底纹
  drawGuilloche(ctx, theme, p)

  /* -------------------------------- 文字信息 -------------------------------- */
  const LEFT = 56
  const VALUE_X = 168
  const COL2_LABEL_X = 324
  const COL2_VALUE_X = 430
  const textColor = '#1c1c1f'
  const labelColor = theme.label

  // 标签
  ctx.fillStyle = labelColor
  setFont(ctx, 22, 700, family)
  drawSpacedText(ctx, '姓名', LEFT, 112, 3)
  drawSpacedText(ctx, '性别', LEFT, 174, 3)
  drawSpacedText(ctx, '民族', COL2_LABEL_X, 174, 3)
  drawSpacedText(ctx, '出生', LEFT, 236, 3)
  drawSpacedText(ctx, '住址', LEFT, 298, 3)
  setFont(ctx, 21, 700, family)
  drawSpacedText(ctx, '公民身份号码', LEFT, 480, 2)

  // 姓名
  ctx.fillStyle = textColor
  const name = String(person.name || '').trim() || '—'
  fitSize(ctx, name, 392, 33, 700, family, 20, 3)
  drawSpacedText(ctx, name, VALUE_X, 113, 3)

  // 性别 / 民族
  setFont(ctx, 28, 600, family)
  drawSpacedText(ctx, formatGender(person.gender), VALUE_X, 175, 1)
  const ethnicity = String(person.ethnicity || '').trim() || '—'
  fitSize(ctx, ethnicity, 136, 28, 600, family, 18, 1)
  drawSpacedText(ctx, ethnicity, COL2_VALUE_X, 175, 1)

  // 出生日期
  setFont(ctx, 28.5, 600, family)
  drawSpacedText(ctx, formatCnDate(person.birthDate), VALUE_X, 237, 0.5)

  // 住址（最多 3 行，超出时自动缩小字号，仍超出则省略）
  const address = String(person.address || '').trim() || '—'
  const maxAddrWidth = 398
  let addrSize = 27.5
  let addrLines = []
  while (addrSize >= 21) {
    setFont(ctx, addrSize, 600, family)
    addrLines = wrapLines(ctx, address, maxAddrWidth)
    if (addrLines.length <= 3) break
    addrSize -= 1.5
  }
  setFont(ctx, addrSize, 600, family)
  if (addrLines.length > 3) {
    addrLines = addrLines.slice(0, 3)
    addrLines[2] = ellipsisLine(ctx, addrLines[2], maxAddrWidth)
  }
  const addrLineHeight = Math.round(addrSize * 1.42)
  addrLines.forEach((line, i) => {
    ctx.fillText(line, VALUE_X, 299 + i * addrLineHeight)
  })

  // 公民身份号码
  const idNumber = String(person.idNumber || '').trim().toUpperCase()
  ctx.fillStyle = textColor
  fitSize(ctx, idNumber, 574, 31, 700, family, 22, 1.2)
  drawSpacedText(ctx, idNumber, 212, 481, 1.2)

  /* -------------------------------- 头像照片 -------------------------------- */
  // 人像照片（未加载完成时使用占位头像）
  const photo = { x: 584, y: 60, w: 220, h: 288, r: 10 }
  ctx.save()
  roundRectPath(ctx, photo.x, photo.y, photo.w, photo.h, photo.r)
  ctx.clip()
  let photoDrawn = false
  if (loadable(avatarImg)) {
    photoDrawn = drawImageCover(ctx, avatarImg, photo.x, photo.y, photo.w, photo.h)
  }
  if (!photoDrawn) drawAvatarPlaceholder(ctx, photo, person.gender, theme)
  ctx.restore()
  // 照片描边
  ctx.save()
  roundRectPath(ctx, photo.x + 0.75, photo.y + 0.75, photo.w - 1.5, photo.h - 1.5, photo.r)
  ctx.strokeStyle = 'rgba(20, 45, 70, 0.18)'
  ctx.lineWidth = 1.5
  ctx.stroke()
  ctx.restore()

  // 水印
  if (style.watermark) drawWatermark(ctx, theme, family)

  // 细微的内描边，增强卡片边缘
  ctx.save()
  roundRectPath(ctx, 0.75, 0.75, W - 1.5, H - 1.5, Math.max(0, radius - 0.75))
  ctx.strokeStyle = 'rgba(0, 0, 0, 0.10)'
  ctx.lineWidth = 1.5
  ctx.stroke()
  ctx.restore()

  ctx.restore()
}

/* ------------------------------ 反面绘制 ------------------------------ */

function drawBackFallback(ctx, theme, family) {
  const W = CARD_W
  const H = CARD_H
  const g = ctx.createLinearGradient(0, 0, W, H)
  g.addColorStop(0, '#eef4f0')
  g.addColorStop(0.55, '#e2ece7')
  g.addColorStop(1, '#d5e3dd')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, W, H)
  ctx.fillStyle = withAlpha(theme.accent, 0.12)
  for (let i = 0; i < 14; i++) {
    ctx.beginPath()
    ctx.ellipse(W * 0.3, H * 1.1, 60 + i * 34, (60 + i * 34) * 0.8, 0, 0, Math.PI * 2)
    ctx.strokeStyle = withAlpha(theme.accent, 0.1)
    ctx.lineWidth = 1
    ctx.stroke()
  }
  ctx.fillStyle = '#1c1c1e'
  ctx.textAlign = 'center'
  setFont(ctx, 56, 700, family)
  drawSpacedTextCenter(ctx, '中华人民共和国', W * 0.58, 112, 6)
  setFont(ctx, 76, 700, family)
  drawSpacedTextCenter(ctx, '居民身份证', W * 0.58, 214, 10)
  ctx.textAlign = 'left'
}

/**
 * 绘制身份证反面：使用参考底图，仅替换“签发机关”与“有效期限”
 */
export function drawBack(
  ctx,
  { backImg, issuingAuthority, validFrom, longTerm, validUntil, style, scale = 1, format = 'png' }
) {
  const W = CARD_W
  const H = CARD_H
  const theme = resolveTheme(style)
  const family = resolveFontFamily(style)
  const radius = Math.max(0, Math.min(40, Number(style.radius) || 0))

  ctx.save()
  ctx.scale(scale, scale)
  ctx.textBaseline = 'alphabetic'
  ctx.textAlign = 'left'

  if (format === 'jpeg') {
    ctx.fillStyle = '#ffffff'
    ctx.fillRect(0, 0, W, H)
  }

  roundRectPath(ctx, 0, 0, W, H, radius)
  ctx.clip()

  if (!loadable(backImg)) {
    drawBackFallback(ctx, theme, family)
  } else {
    ctx.imageSmoothingEnabled = true
    ctx.imageSmoothingQuality = 'high'
    ctx.drawImage(backImg, 0, 0, W, H)
  }

  // 动态文字：签发机关 + 有效期限
  const textColor = 'rgba(24, 24, 26, 0.94)'
  ctx.fillStyle = textColor

  setFont(ctx, BACK_LAYOUT.labelSize, 700, family)
  drawSpacedText(ctx, '签发机关', BACK_LAYOUT.labelX, BACK_LAYOUT.line1Y, 0)
  drawSpacedText(ctx, '有效期限', BACK_LAYOUT.labelX, BACK_LAYOUT.line2Y, 0)

  const authority = String(issuingAuthority || '').trim() || '—'
  const period = `${formatDotDate(validFrom)}-${longTerm ? '长期' : formatDotDate(validUntil)}`

  fitSize(ctx, authority, BACK_LAYOUT.maxValueWidth, BACK_LAYOUT.valueSize, 600, family, 20, 0)
  drawSpacedText(ctx, authority, BACK_LAYOUT.valueX, BACK_LAYOUT.line1Y + 0.5, 0)

  fitSize(ctx, period, BACK_LAYOUT.maxValueWidth, BACK_LAYOUT.valueSize, 600, family, 20, 0)
  drawSpacedText(ctx, period, BACK_LAYOUT.valueX, BACK_LAYOUT.line2Y + 0.5, 0)

  if (style.watermark) {
    ctx.globalAlpha = 0.72
    drawWatermark(ctx, theme, family)
    ctx.globalAlpha = 1
  }

  // 细微内描边
  ctx.save()
  roundRectPath(ctx, 0.75, 0.75, W - 1.5, H - 1.5, Math.max(0, radius - 0.75))
  ctx.strokeStyle = 'rgba(0, 0, 0, 0.12)'
  ctx.lineWidth = 1.5
  ctx.stroke()
  ctx.restore()

  ctx.restore()
}

/* ------------------------------ 导出渲染 ------------------------------ */

/**
 * 按当前导出配置（清晰度 / 格式）离屏渲染指定面
 * @param {'front'|'back'} side
 */
export function renderCardCanvas({ side, person, backImg, avatarImg, style }) {
  const scale = Math.max(1, Math.min(4, Number(style.exportScale) || 2))
  const format = style.exportFormat === 'jpeg' ? 'jpeg' : 'png'
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(CARD_W * scale)
  canvas.height = Math.round(CARD_H * scale)
  const ctx = canvas.getContext('2d')
  ctx.imageSmoothingEnabled = true
  ctx.imageSmoothingQuality = 'high'
  if (side === 'front') {
    drawFront(ctx, { person, avatarImg, style, scale, format })
  } else {
    drawBack(ctx, {
      backImg,
      issuingAuthority: person.issuingAuthority,
      validFrom: person.validFrom,
      longTerm: person.longTerm,
      validUntil: person.validUntil,
      style,
      scale,
      format,
    })
  }
  return canvas
}
