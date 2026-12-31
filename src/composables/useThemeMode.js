import { computed, ref, watch } from 'vue'

export const THEME_STORAGE_KEY = 'idcardgen-theme-mode'

/** 可选的三种主题模式 */
export const THEME_MODES = [
  { value: 'light', label: '明亮模式', shortLabel: '明亮' },
  { value: 'dark', label: '黑暗模式', shortLabel: '黑暗' },
  { value: 'auto', label: '跟随系统', shortLabel: '自动' },
]

const VALID_MODES = THEME_MODES.map((m) => m.value)
const THEME_META_COLORS = { light: '#f2f5fa', dark: '#0d1320' }

function readStoredMode() {
  try {
    const stored = localStorage.getItem(THEME_STORAGE_KEY)
    if (VALID_MODES.includes(stored)) return stored
  } catch (e) {
    // 隐私模式等场景下 localStorage 不可用，忽略并回退到跟随系统
  }
  return 'auto'
}

/* 模块级单例状态：整个应用共享同一份模式与系统深浅色状态 */
const mode = ref(typeof window === 'undefined' ? 'auto' : readStoredMode())
const systemDark = ref(false)
let mediaBound = false

function bindSystemListener() {
  if (mediaBound || typeof window === 'undefined' || !window.matchMedia) return
  mediaBound = true
  const mql = window.matchMedia('(prefers-color-scheme: dark)')
  systemDark.value = mql.matches
  const onChange = (event) => {
    systemDark.value = event.matches
  }
  if (typeof mql.addEventListener === 'function') mql.addEventListener('change', onChange)
  else if (typeof mql.addListener === 'function') mql.addListener(onChange)
}

/** 实际是否使用深色主题：dark，或 auto 且系统为深色 */
export const isDark = computed(
  () => mode.value === 'dark' || (mode.value === 'auto' && systemDark.value)
)

function applyThemeToDom(dark) {
  if (typeof document === 'undefined') return
  const root = document.documentElement
  root.dataset.theme = dark ? 'dark' : 'light'
  root.style.colorScheme = dark ? 'dark' : 'light'
  const meta = document.querySelector('meta[name="theme-color"]')
  if (meta) meta.setAttribute('content', dark ? THEME_META_COLORS.dark : THEME_META_COLORS.light)
}

function persistMode(value) {
  try {
    localStorage.setItem(THEME_STORAGE_KEY, value)
  } catch (e) {
    // 存储不可用时仅保留本次会话内的切换效果
  }
}

/** 设置主题模式（light / dark / auto）并写入 localStorage 保留偏好 */
export function setThemeMode(next) {
  if (!VALID_MODES.includes(next)) return
  if (mode.value !== next) mode.value = next
  persistMode(next)
}

/** 在 明亮 → 黑暗 → 自动 之间循环切换 */
export function cycleThemeMode() {
  const index = VALID_MODES.indexOf(mode.value)
  setThemeMode(VALID_MODES[(index + 1) % VALID_MODES.length])
}

/** 在当前页面启用主题模式（同步 DOM 属性、跟随系统变化并持久化偏好） */
export function useThemeMode() {
  bindSystemListener()
  applyThemeToDom(isDark.value)
  watch(isDark, (dark) => applyThemeToDom(dark))
  return { mode, isDark, setThemeMode, cycleThemeMode, modes: THEME_MODES }
}
