<template>
  <div class="app-shell">
    <header class="app-header">
      <div class="brand">
        <div class="brand-mark" aria-hidden="true">
          <svg viewBox="0 0 32 32" fill="none">
            <rect x="2.5" y="6" width="27" height="20" rx="4" fill="rgba(255,255,255,0.16)" stroke="#fff" stroke-width="1.8" />
            <circle cx="23.5" cy="13.5" r="2.4" fill="#fff" />
            <path d="M19.5 20.5c.8-2 2.3-3 4-3s3.2 1 4 3" fill="#fff" />
            <rect x="6.5" y="11" width="9.5" height="1.9" rx="0.95" fill="#fff" />
            <rect x="6.5" y="15.3" width="7" height="1.9" rx="0.95" fill="#fff" opacity=".82" />
            <rect x="6.5" y="19.6" width="10.5" height="1.9" rx="0.95" fill="#fff" opacity=".58" />
          </svg>
        </div>
        <div class="brand-text">
          <h1 class="brand-title">身份证测试图片生成器</h1>
          <p class="brand-subtitle">纯前端 · 浏览器本地生成 · 可自定义样式并导出正反面图片</p>
        </div>
      </div>
      <div class="header-side">
        <span class="header-pill">仅供测试演示 · 非真实证件</span>
        <div class="header-tools">
          <ThemeToggle />
          <a
            v-if="githubLink"
            class="icon-button"
            :href="githubLink.url"
            :target="githubLink.openInNewTab ? '_blank' : undefined"
            :rel="githubLink.openInNewTab ? 'noopener noreferrer' : undefined"
            :aria-label="githubLink.label"
            :title="githubLink.label"
          >
            <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path
                d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.58.11.79-.25.79-.56 0-.28-.01-1.02-.02-2-3.2.7-3.88-1.54-3.88-1.54-.52-1.33-1.28-1.68-1.28-1.68-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.7 1.26 3.36.96.1-.75.4-1.26.73-1.55-2.55-.29-5.23-1.28-5.23-5.7 0-1.26.45-2.29 1.19-3.1-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.18 1.18a11.1 11.1 0 0 1 5.8 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.84 1.19 3.1 0 4.43-2.69 5.41-5.25 5.69.41.35.78 1.05.78 2.12 0 1.53-.01 2.77-.01 3.15 0 .31.21.68.8.56A11.51 11.51 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5z"
              />
            </svg>
          </a>
        </div>
      </div>
    </header>

    <div class="notice-bar" role="note">
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="M10.3 3.6 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.6a2 2 0 0 0-3.4 0z" />
        <line x1="12" y1="9" x2="12" y2="13" />
        <line x1="12" y1="17" x2="12.01" y2="17" />
      </svg>
      <span>
        本工具生成的图片仅用于软件测试、演示与排版验证：姓名、住址、身份证号等均为按规则随机生成的虚构数据，不涉及任何真实个人信息，不得用于真实证件或任何违法违规用途。所有生成逻辑均在浏览器本地完成，不采集、不上传数据。
      </span>
    </div>

    <main class="workspace">
      <div class="form-column">
        <section class="panel control-panel">
          <n-tabs v-model:value="activeTab" type="line" animated justify-content="space-evenly">
            <n-tab-pane name="info" tab="信息">
              <div class="tab-body">
                <InfoForm
                  :form="form"
                  :validation="validation"
                  :form-epoch="formEpoch"
                  :age-range="ageRange"
                  @random="onRandom"
                  @notify="handleNotify"
                />
              </div>
            </n-tab-pane>

            <n-tab-pane name="style" tab="样式">
              <div class="tab-body">
                <StylePanel
                  :card-style="style"
                  :avatar-preview="currentAvatarImg"
                  @notify="handleNotify"
                  @custom-avatar="onCustomAvatar"
                  @clear-avatar="clearAvatar"
                />
              </div>
            </n-tab-pane>

            <n-tab-pane name="batch" tab="批量">
              <div class="tab-body">
                <BatchPanel
                  :items="batchItems"
                  :count="batchCount"
                  :card-style="style"
                  :back-img="assets.back"
                  :avatar-img-for="avatarForPerson"
                  :age-range="ageRange"
                  :exporting="batchExporting"
                  :progress="batchProgress"
                  @update:count="onBatchCountChange"
                  @generate="generateBatch"
                  @apply="applyBatchItem"
                  @export-front="(item) => exportBatchItem('front', item)"
                  @export-back="(item) => exportBatchItem('back', item)"
                  @export-zip="exportBatchAll"
                />
              </div>
            </n-tab-pane>
          </n-tabs>
        </section>
      </div>

      <div class="preview-column">
        <section class="panel preview-panel">
          <div class="preview-head">
            <div>
              <h2 class="panel-title">实时预览</h2>
              <p class="panel-sub">
                卡片尺寸 856 : 540 · 导出 {{ exportW }} × {{ exportH }} px ·
                {{ style.exportFormat === 'png' ? 'PNG' : 'JPEG' }}
              </p>
            </div>
            <n-button
              size="small"
              type="primary"
              :loading="exporting === 'both'"
              :disabled="!canExport || (!!exporting && exporting !== 'both')"
              @click="exportBoth"
            >
              下载正反两面
            </n-button>
          </div>

          <div v-if="isMobile" class="side-segmented" role="tablist" aria-label="切换正面 / 反面预览">
            <button
              type="button"
              role="tab"
              :aria-selected="activeSideMobile === 'front'"
              :class="{ active: activeSideMobile === 'front' }"
              @click="activeSideMobile = 'front'"
            >
              正面（人像面）
            </button>
            <button
              type="button"
              role="tab"
              :aria-selected="activeSideMobile === 'back'"
              :class="{ active: activeSideMobile === 'back' }"
              @click="activeSideMobile = 'back'"
            >
              反面（国徽面）
            </button>
          </div>

          <div v-show="!isMobile || activeSideMobile === 'front'" class="preview-block">
            <div class="preview-block-head">
              <span class="preview-badge">正面 · 人像面</span>
              <n-button
                size="small"
                type="primary"
                secondary
                :loading="exporting === 'front'"
                :disabled="!canExport || (!!exporting && exporting !== 'front')"
                @click="exportPreview('front')"
              >
                下载正面
              </n-button>
            </div>
            <CardPreview
              side="front"
              :person="form"
              :card-style="style"
              :avatar-img="currentAvatarImg"
              :back-img="assets.back"
              :preview-scale="2"
            />
          </div>

          <div v-show="!isMobile || activeSideMobile === 'back'" class="preview-block">
            <div class="preview-block-head">
              <span class="preview-badge back">反面 · 国徽面</span>
              <n-button
                size="small"
                type="primary"
                secondary
                :loading="exporting === 'back'"
                :disabled="!canExport || (!!exporting && exporting !== 'back')"
                @click="exportPreview('back')"
              >
                下载反面
              </n-button>
            </div>
            <CardPreview
              side="back"
              :person="form"
              :card-style="style"
              :back-img="assets.back"
              :preview-scale="2"
            />
          </div>

          <p v-if="!canExport" class="preview-warning">
            当前数据未通过校验：请切换到左侧“信息”页修正标红的错误后再导出图片。
          </p>
        </section>
      </div>
    </main>

    <footer class="app-footer">
      <div>
        <strong>免责声明：</strong>本工具仅用于软件测试、演示与教学，生成图片均为虚构测试数据，不代表任何真实证件，请勿用于非法用途。
      </div>
      <div>所有生成逻辑均在浏览器本地完成 · 不采集、不上传任何数据 · 静态构建产物可直接部署至 GitHub Pages</div>
      <nav v-if="footerLinks.length" class="footer-links" aria-label="相关链接">
        <a
          v-for="link in footerLinks"
          :key="link.url"
          :href="link.url"
          target="_blank"
          rel="noopener noreferrer"
        >
          {{ link.label || link.url }}
        </a>
      </nav>
    </footer>
  </div>
</template>

<script setup>
import { computed, reactive, ref } from 'vue'
import { NButton, NTabPane, NTabs, useMessage } from 'naive-ui'
import InfoForm from './InfoForm.vue'
import StylePanel from './StylePanel.vue'
import BatchPanel from './BatchPanel.vue'
import CardPreview from './CardPreview.vue'
import ThemeToggle from './ThemeToggle.vue'
import { siteConfig } from '../config/site.js'
import { createDefaultStyle, DEFAULT_BATCH_COUNT, MAX_BATCH_COUNT } from '../constants/options.js'
import { CARD_H, CARD_W } from '../utils/render.js'
import { generateRandomRecord, normalizeAgeRange, validateForm } from '../utils/generator.js'
import { exportBatchZip, exportSideImage } from '../utils/exporter.js'
import { useAssets } from '../composables/useAssets.js'
import { useMediaQuery } from '../composables/useMediaQuery.js'

const message = useMessage()
const isMobile = useMediaQuery('(max-width: 768px)')
const { assets } = useAssets()

/** 随机生成时的年龄区间（岁），由「信息」与「批量」面板共同编辑、共享 */
const ageRange = reactive({ min: 18, max: 60 })

/** 默认载入一条符合规则的随机测试数据 */
const form = reactive(generateRandomRecord({ ageRange }))
const style = reactive(createDefaultStyle())

const customAvatarImg = ref(null)
const activeTab = ref('info')
const activeSideMobile = ref('front')
/** 每次整体替换 form（随机生成 / 载入批量数据）时递增，通知 InfoForm 重置内部跟踪状态 */
const formEpoch = ref(0)

const batchItems = ref([])
const batchCount = ref(DEFAULT_BATCH_COUNT)
const exporting = ref('') // '' | 'front' | 'back' | 'both'
const batchExporting = ref(false)
const batchProgress = ref(null)

const validation = computed(() => validateForm(form))
const canExport = computed(() => validation.value.canExport)

/** 顶部 GitHub 图标（由 src/config/site.js 配置，可隐藏 / 改地址 / 改提示文案） */
const githubLink = computed(() => {
  const g = siteConfig.github
  if (!g || g.enabled === false || !g.url) return null
  return {
    url: g.url,
    label: g.label || '在 GitHub 查看项目源码',
    openInNewTab: g.openInNewTab !== false,
  }
})

/** 页脚相关链接（可选，由 src/config/site.js 的 links 配置） */
const footerLinks = computed(() =>
  Array.isArray(siteConfig.links)
    ? siteConfig.links.filter((link) => link && link.url && link.enabled !== false)
    : []
)

const exportW = computed(() => CARD_W * Number(style.exportScale || 1))
const exportH = computed(() => CARD_H * Number(style.exportScale || 1))

function defaultAvatarFor(gender) {
  return gender === 'male' ? assets.male : assets.female
}

/** 按头像模式为任意记录选择头像：跟随性别 / 固定男 / 固定女 / 自定义 */
function avatarForPerson(person) {
  if (style.avatarMode === 'custom') return customAvatarImg.value || defaultAvatarFor(person.gender)
  if (style.avatarMode === 'male') return assets.male
  if (style.avatarMode === 'female') return assets.female
  return defaultAvatarFor(person.gender)
}

const currentAvatarImg = computed(() => avatarForPerson(form))

function notify(type, text) {
  const fn = message[type] || message.info
  fn(text, { duration: 2400, keepAliveOnHover: false })
}

function handleNotify({ type, text }) {
  notify(type, text)
}

/* ------------------------------- 信息操作 ------------------------------- */

/** 规范化当前年龄区间，并把夹取 / 交换后的结果写回界面 */
function resolveAgeRange() {
  const range = normalizeAgeRange(ageRange)
  if (!range) return null
  ageRange.min = range.min
  ageRange.max = range.max
  return range
}

function onRandom() {
  const range = resolveAgeRange()
  Object.assign(form, generateRandomRecord({ ageRange: range }))
  formEpoch.value += 1
  notify(
    'success',
    range ? `已随机生成一条测试数据（${range.min}~${range.max} 岁）` : '已随机生成一条符合规则的测试数据'
  )
}

function onCustomAvatar({ dataUrl, img }) {
  customAvatarImg.value = img
  style.customAvatar = dataUrl
  style.avatarMode = 'custom'
  notify('success', '已应用自定义头像（仅在本机浏览器内处理）')
}

function clearAvatar() {
  customAvatarImg.value = null
  style.customAvatar = null
  style.avatarMode = 'auto'
  notify('info', '已恢复为跟随性别的默认头像')
}

/* ------------------------------- 导出操作 ------------------------------- */

function guardExport() {
  if (canExport.value) return true
  notify('warning', '当前数据未通过校验，请先修正“信息”页中标红的错误')
  activeTab.value = 'info'
  return false
}

async function exportPreview(side) {
  if (!guardExport() || exporting.value) return
  exporting.value = side
  try {
    await exportSideImage({
      side,
      person: { ...form },
      backImg: assets.back,
      avatarImg: currentAvatarImg.value,
      style: { ...style },
    })
    notify('success', `${side === 'front' ? '正面' : '反面'}图片已导出（${exportW.value} × ${exportH.value} px）`)
  } catch (err) {
    notify('error', `导出失败：${err?.message || '未知错误'}`)
  } finally {
    exporting.value = ''
  }
}

async function exportBoth() {
  if (!guardExport() || exporting.value) return
  exporting.value = 'both'
  try {
    const person = { ...form }
    const styleSnap = { ...style }
    const avatarImg = currentAvatarImg.value
    await exportSideImage({ side: 'front', person, backImg: assets.back, avatarImg, style: styleSnap })
    // 稍作间隔，避免浏览器将连续下载判定为弹窗拦截
    await new Promise((resolve) => setTimeout(resolve, 380))
    await exportSideImage({ side: 'back', person, backImg: assets.back, avatarImg, style: styleSnap })
    notify('success', `已导出正反两面图片（${exportW.value} × ${exportH.value} px）`)
  } catch (err) {
    notify('error', `导出失败：${err?.message || '未知错误'}`)
  } finally {
    exporting.value = ''
  }
}

/* ------------------------------- 批量操作 ------------------------------- */

/** 把批量人数夹取到 1 ~ MAX_BATCH_COUNT，空值或非法值回退为默认值 */
function normalizeBatchCount(value) {
  const n = Math.round(Number(value))
  if (!Number.isFinite(n)) return DEFAULT_BATCH_COUNT
  return Math.min(MAX_BATCH_COUNT, Math.max(1, n))
}

function onBatchCountChange(v) {
  batchCount.value = v == null || !Number.isFinite(Number(v)) ? null : normalizeBatchCount(v)
}

function generateBatch() {
  const count = normalizeBatchCount(batchCount.value)
  batchCount.value = count
  const range = resolveAgeRange()
  const map = new Map()
  let guard = 0
  while (map.size < count && guard < count * 30) {
    guard += 1
    const rec = generateRandomRecord({ ageRange: range })
    if (!map.has(rec.idNumber)) map.set(rec.idNumber, rec)
  }
  batchItems.value = Array.from(map.values())
  notify(
    'success',
    range
      ? `已生成 ${batchItems.value.length} 人（${batchItems.value.length * 2} 张）随机批量数据（${range.min}~${range.max} 岁）`
      : `已生成 ${batchItems.value.length} 人（${batchItems.value.length * 2} 张）随机批量数据`
  )
}

function applyBatchItem(item) {
  Object.assign(form, { ...item })
  formEpoch.value += 1
  activeTab.value = 'info'
  notify('success', `已载入 ${item.name} 的测试数据，可继续修改`)
  if (isMobile.value && typeof window !== 'undefined') {
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }
}

async function exportBatchItem(side, item) {
  try {
    await exportSideImage({
      side,
      person: item,
      backImg: assets.back,
      avatarImg: avatarForPerson(item),
      style: { ...style },
    })
    notify('success', `已导出 ${item.name} 的${side === 'front' ? '正面' : '反面'}图片`)
  } catch (err) {
    notify('error', `导出失败：${err?.message || '未知错误'}`)
  }
}

async function exportBatchAll() {
  if (batchExporting.value || !batchItems.value.length) return
  batchExporting.value = true
  batchProgress.value = { done: 0, total: batchItems.value.length * 2 }
  try {
    await exportBatchZip({
      items: batchItems.value,
      backImg: assets.back,
      avatarImgFor: avatarForPerson,
      style: { ...style },
      onProgress: (done, total) => {
        batchProgress.value = { done, total }
      },
    })
    notify('success', `已打包导出 ${batchItems.value.length} 人的正反面图片`)
  } catch (err) {
    notify('error', `批量导出失败：${err?.message || '未知错误'}`)
  } finally {
    batchExporting.value = false
    batchProgress.value = null
  }
}
</script>
