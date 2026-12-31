<template>
  <div class="style-panel">
    <div class="group-block">
      <h3 class="section-title">卡片主题与背景</h3>
      <div class="theme-grid">
        <button
          v-for="t in THEME_LIST"
          :key="t.key"
          type="button"
          class="theme-item"
          :class="{ active: style.themeKey === t.key }"
          @click="selectTheme(t.key)"
        >
          <div class="theme-swatch" :style="{ background: `linear-gradient(135deg, ${t.from}, ${t.to})`, color: t.label }">
            证
          </div>
          <div class="theme-name">
            <span>{{ t.name }}</span>
            <span v-if="style.themeKey === t.key">✓</span>
          </div>
        </button>
        <button
          type="button"
          class="theme-item"
          :class="{ active: style.themeKey === 'custom' }"
          @click="selectTheme('custom')"
        >
          <div
            class="theme-swatch"
            :style="{
              background: `linear-gradient(135deg, ${style.customBgFrom}, ${style.customBgTo})`,
              color: style.customLabel,
            }"
          >
            证
          </div>
          <div class="theme-name">
            <span>自定义</span>
            <span v-if="style.themeKey === 'custom'">✓</span>
          </div>
        </button>
      </div>

      <div v-if="style.themeKey === 'custom'" class="color-grid">
        <div class="color-cell">
          <n-color-picker v-model:value="style.customBgFrom" :show-alpha="false" :modes="['hex']" size="small" />
          <span>背景起始色</span>
        </div>
        <div class="color-cell">
          <n-color-picker v-model:value="style.customBgTo" :show-alpha="false" :modes="['hex']" size="small" />
          <span>背景结束色</span>
        </div>
        <div class="color-cell">
          <n-color-picker v-model:value="style.customAccent" :show-alpha="false" :modes="['hex']" size="small" />
          <span>底纹主色</span>
        </div>
        <div class="color-cell">
          <n-color-picker v-model:value="style.customLabel" :show-alpha="false" :modes="['hex']" size="small" />
          <span>标签文字色</span>
        </div>
      </div>
      <p class="field-hint" style="margin: 10px 0 0">
        主题与自定背景作用于正面卡片；反面沿用参考底图，仅替换签发机关与有效期限。
      </p>
    </div>

    <div class="group-block">
      <h3 class="section-title">底纹 · 圆角 · 水印</h3>
      <div class="slider-row">
        <span>底纹强度</span>
        <n-slider v-model:value="style.patternPct" :min="0" :max="100" :step="5" />
        <span class="slider-value">{{ style.patternPct }}%</span>
      </div>
      <div class="slider-row">
        <span>卡片圆角</span>
        <n-slider v-model:value="style.radius" :min="0" :max="40" :step="2" />
        <span class="slider-value">{{ style.radius }}px</span>
      </div>
      <div class="switch-row">
        <span class="switch-text">
          “仅供测试”水印
          <n-switch v-model:value="style.watermark" size="small" />
        </span>
        <span class="field-hint">默认开启，便于区分测试图片与真实证件</span>
      </div>
    </div>

    <div class="group-block">
      <h3 class="section-title">字体</h3>
      <n-select v-model:value="style.fontKey" :options="fontOptions" placeholder="选择字体" />
      <div
        class="font-preview"
        :style="{ fontFamily: fontFamily, color: theme.label, background: `linear-gradient(135deg, ${theme.from}, ${theme.to})` }"
      >
        中华人民共和国居民身份证 · 张三 110101199001011234
      </div>
      <p class="field-hint" style="margin-top: 8px">
        字体取自系统已安装字体（不联网加载），正反面文字同步生效，导出时按实际渲染结果输出。
      </p>
    </div>

    <div class="group-block">
      <h3 class="section-title">默认头像（区分男 / 女）</h3>
      <n-radio-group :value="style.avatarMode" name="avatar-mode" @update:value="onAvatarModeChange">
        <n-radio-button v-for="m in AVATAR_MODES" :key="m.value" :value="m.value">{{ m.label }}</n-radio-button>
        <n-radio-button v-if="style.customAvatar" value="custom">自定义</n-radio-button>
      </n-radio-group>

      <div class="avatar-panel">
        <div class="avatar-thumb">
          <img v-if="avatarPreview" :src="avatarPreviewSrc" alt="当前头像预览" />
        </div>
        <div class="avatar-info">
          <div class="avatar-tip">{{ avatarTip }}</div>
          <div class="avatar-buttons">
            <n-button size="small" @click="pickFile">上传自定义照片</n-button>
            <n-button v-if="style.avatarMode === 'custom' || style.customAvatar" size="small" quaternary @click="emit('clear-avatar')">
              恢复默认头像
            </n-button>
          </div>
        </div>
        <input
          ref="fileInput"
          class="file-input-hidden"
          type="file"
          accept="image/png,image/jpeg,image/webp,image/*"
          @change="onFileChange"
        />
      </div>
      <p class="field-hint" style="margin-top: 8px">
        “跟随性别”时男性使用默认男士头像、女性使用默认女士头像；上传的照片仅在本机浏览器内处理，不会上传。
      </p>
    </div>

    <div class="group-block">
      <h3 class="section-title">导出尺寸与格式</h3>
      <div class="field">
        <label class="field-label">清晰度</label>
        <n-select v-model:value="style.exportScale" :options="EXPORT_SCALES" />
      </div>
      <div class="field">
        <label class="field-label">图片格式</label>
        <n-radio-group v-model:value="style.exportFormat" name="export-format">
          <n-radio-button value="png">PNG</n-radio-button>
          <n-radio-button value="jpeg">JPEG</n-radio-button>
        </n-radio-group>
      </div>
      <div class="export-info">
        导出尺寸：{{ exportW }} × {{ exportH }} px ·
        {{ style.exportFormat === 'png' ? 'PNG 无损，圆角外为透明背景' : 'JPEG（质量 92%），圆角外为白色背景' }}。正反面均按此设置导出。
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, ref } from 'vue'
import {
  NButton,
  NColorPicker,
  NRadioButton,
  NRadioGroup,
  NSelect,
  NSlider,
  NSwitch,
} from 'naive-ui'
import {
  AVATAR_MODES,
  EXPORT_SCALES,
  FONT_LIST,
  THEME_LIST,
  THEMES,
} from '../constants/options.js'
import { CARD_H, CARD_W, resolveFontFamily, resolveTheme } from '../utils/render.js'

const props = defineProps({
  /** 样式配置对象（由父组件持有的 reactive 对象，子组件直接读写；避免与保留属性 style 冲突） */
  cardStyle: { type: Object, required: true },
  /** 当前生效的头像（HTMLImageElement），用于缩略图预览 */
  avatarPreview: { type: Object, default: null },
})

const emit = defineEmits(['notify', 'custom-avatar', 'clear-avatar'])

const style = props.cardStyle

const fileInput = ref(null)
const fontOptions = FONT_LIST.map((f) => ({ label: f.name, value: f.key }))
const theme = computed(() => resolveTheme(style))
const fontFamily = computed(() => resolveFontFamily(style))

const exportW = computed(() => CARD_W * Number(style.exportScale || 1))
const exportH = computed(() => CARD_H * Number(style.exportScale || 1))

const avatarPreviewSrc = computed(() => {
  const img = props.avatarPreview
  if (!img) return ''
  return img.currentSrc || img.src || style.customAvatar || ''
})

const avatarTip = computed(() => {
  const mode = style.avatarMode
  if (mode === 'custom' && style.customAvatar) return '当前使用自定义照片，仅保存在本机浏览器内存中。'
  if (mode === 'male') return '当前固定使用默认男士头像。'
  if (mode === 'female') return '当前固定使用默认女士头像。'
  return '当前“跟随性别”：男性使用男士默认头像，女性使用女士默认头像。'
})

function selectTheme(key) {
  style.themeKey = key
  if (key !== 'custom' && THEMES[key]) {
    // 切换到自定义时，以当前预设为起点继续微调
    style.customBgFrom = THEMES[key].from
    style.customBgTo = THEMES[key].to
    style.customAccent = THEMES[key].accent
    style.customLabel = THEMES[key].label
  }
}

function onAvatarModeChange(mode) {
  if (mode === 'custom' && !style.customAvatar) {
    // 尚未上传照片时，点击“自定义”直接打开文件选择
    pickFile()
    return
  }
  style.avatarMode = mode
}

function pickFile() {
  if (fileInput.value) {
    fileInput.value.value = ''
    fileInput.value.click()
  }
}

function onFileChange(event) {
  const file = event.target.files && event.target.files[0]
  if (!file) return
  if (!file.type.startsWith('image/')) {
    emit('notify', { type: 'warning', text: '请选择 PNG / JPG / WebP 等图片文件' })
    return
  }
  if (file.size > 8 * 1024 * 1024) {
    emit('notify', { type: 'warning', text: '图片大小请控制在 8MB 以内' })
    return
  }
  const reader = new FileReader()
  reader.onload = () => {
    const dataUrl = String(reader.result || '')
    const img = new Image()
    img.onload = () => emit('custom-avatar', { dataUrl, img })
    img.onerror = () => emit('notify', { type: 'error', text: '图片解析失败，请更换图片重试' })
    img.src = dataUrl
  }
  reader.onerror = () => emit('notify', { type: 'error', text: '读取图片失败，请重试' })
  reader.readAsDataURL(file)
  event.target.value = ''
}
</script>
