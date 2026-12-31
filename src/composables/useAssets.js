import { reactive } from 'vue'
import maleUrl from '../assets/avatar-male.png'
import femaleUrl from '../assets/avatar-female.png'
import backUrl from '../assets/idcard-back-base.png'

function loadImage(src) {
  return new Promise((resolve) => {
    const img = new Image()
    img.decoding = 'async'
    img.onload = () => resolve(img)
    img.onerror = () => resolve(null)
    img.src = src
  })
}

/**
 * 预加载默认男女头像与反面底图（均为本地静态资源，不产生网络请求）
 */
export function useAssets() {
  const assets = reactive({
    male: null,
    female: null,
    back: null,
    ready: false,
  })

  Promise.all([loadImage(maleUrl), loadImage(femaleUrl), loadImage(backUrl)]).then(
    ([male, female, back]) => {
      assets.male = male
      assets.female = female
      assets.back = back
      assets.ready = true
    }
  )

  return { assets }
}
