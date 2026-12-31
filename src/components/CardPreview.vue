<template>
  <canvas
    ref="canvasRef"
    class="card-canvas"
    :width="pixelW"
    :height="pixelH"
    role="img"
    :aria-label="ariaLabel"
  />
</template>

<script setup>
import { computed, onMounted, ref, watch } from 'vue'
import { CARD_W, CARD_H, drawFront, drawBack } from '../utils/render.js'

const props = defineProps({
  /** 'front' 正面（人像面） | 'back' 反面（国徽面） */
  side: { type: String, default: 'front' },
  person: { type: Object, required: true },
  /** 卡片样式配置（避免使用保留属性名 style） */
  cardStyle: { type: Object, required: true },
  avatarImg: { type: Object, default: null },
  backImg: { type: Object, default: null },
  previewScale: { type: Number, default: 2 },
})

const canvasRef = ref(null)
const pixelW = computed(() => Math.round(CARD_W * props.previewScale))
const pixelH = computed(() => Math.round(CARD_H * props.previewScale))
const ariaLabel = computed(() =>
  props.side === 'front' ? '身份证正面（人像面）测试预览' : '身份证反面（国徽面）测试预览'
)

let raf = 0

function paint() {
  const canvas = canvasRef.value
  if (!canvas) return
  const ctx = canvas.getContext('2d')
  ctx.setTransform(1, 0, 0, 1, 0, 0)
  ctx.clearRect(0, 0, canvas.width, canvas.height)
  const scale = canvas.width / CARD_W
  if (props.side === 'front') {
    drawFront(ctx, {
      person: props.person,
      avatarImg: props.avatarImg,
      style: props.cardStyle,
      scale,
    })
  } else {
    drawBack(ctx, {
      backImg: props.backImg,
      issuingAuthority: props.person.issuingAuthority,
      validFrom: props.person.validFrom,
      longTerm: props.person.longTerm,
      validUntil: props.person.validUntil,
      style: props.cardStyle,
      scale,
    })
  }
}

function schedule() {
  if (raf) cancelAnimationFrame(raf)
  raf = requestAnimationFrame(() => {
    raf = 0
    paint()
  })
}

watch(
  () => [props.side, props.person, props.cardStyle, props.avatarImg, props.backImg, props.previewScale],
  schedule,
  { deep: true }
)

onMounted(paint)
</script>
