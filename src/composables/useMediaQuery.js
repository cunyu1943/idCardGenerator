import { onBeforeUnmount, ref } from 'vue'

/** 响应式媒体查询（用于移动端与桌面端不同的预览排布） */
export function useMediaQuery(query) {
  const matches = ref(false)
  let mql = null

  const update = (e) => {
    matches.value = e.matches
  }

  if (typeof window !== 'undefined' && window.matchMedia) {
    mql = window.matchMedia(query)
    matches.value = mql.matches
    mql.addEventListener('change', update)
  }

  onBeforeUnmount(() => {
    if (mql) mql.removeEventListener('change', update)
  })

  return matches
}
