<template>
  <div class="batch-panel">
    <p class="field-hint" style="margin: 0 0 12px">
      一键生成一批符合编码规则的测试数据：姓名、性别、民族、地区、年龄随机组合，身份证号校验位与有效期限自动配套。默认 5 人，可自定义人数，单次最多 50 人。
    </p>

    <div class="batch-toolbar">
      <div class="count-inline">
        <span class="age-range-label">生成</span>
        <n-input-number
          class="count-input"
          :value="count"
          :min="1"
          :max="MAX_BATCH_COUNT"
          :precision="0"
          :show-button="false"
          size="small"
          placeholder="人数"
          aria-label="批量随机生成人数（1~50）"
          @update:value="(v) => emit('update:count', v)"
        />
        <span class="age-range-unit">人</span>
      </div>
      <div class="age-range-inline">
        <span class="age-range-label">年龄</span>
        <n-input-number
          class="age-input"
          :value="ageRange.min"
          :min="0"
          :max="maxAge"
          :precision="0"
          :show-button="false"
          size="small"
          placeholder="最小"
          aria-label="批量随机最小年龄（岁）"
          @update:value="(v) => updateAge('min', v)"
        />
        <span class="age-range-sep">~</span>
        <n-input-number
          class="age-input"
          :value="ageRange.max"
          :min="0"
          :max="maxAge"
          :precision="0"
          :show-button="false"
          size="small"
          placeholder="最大"
          aria-label="批量随机最大年龄（岁）"
          @update:value="(v) => updateAge('max', v)"
        />
        <span class="age-range-unit">岁</span>
      </div>
      <n-button type="primary" @click="emit('generate')">一键生成随机批量数据</n-button>
      <n-button :disabled="!items.length" :loading="exporting" @click="emit('export-zip')">
        {{ exporting && progress ? `导出中 ${progress.done}/${progress.total}` : '批量导出 ZIP' }}
      </n-button>
    </div>

    <template v-if="items.length">
      <p class="batch-meta">
        共 {{ items.length }} 人 · 每人含正面 + 反面共 {{ items.length * 2 }} 张 · 导出使用当前样式、清晰度与格式
      </p>

      <div class="batch-grid">
        <article v-for="(item, idx) in items" :key="item.idNumber" class="batch-item">
          <div class="batch-thumb">
            <CardPreview
              side="front"
              :person="item"
              :card-style="cardStyle"
              :avatar-img="avatarImgFor(item)"
              :back-img="backImg"
              :preview-scale="0.32"
            />
          </div>
          <div class="batch-row">
            <span class="batch-name">
              {{ item.name }}
              <n-tag size="tiny" :bordered="false" :type="item.gender === 'male' ? 'info' : 'warning'">
                {{ item.gender === 'male' ? '男' : '女' }}
              </n-tag>
              <n-tag size="tiny" :bordered="false">{{ item.ethnicity }}</n-tag>
            </span>
            <span class="batch-index">#{{ idx + 1 }}</span>
          </div>
          <div class="batch-id">{{ item.idNumber }}</div>
          <div class="batch-sub">
            <span>{{ regionName(item) }}</span>
            <span>{{ validityText(item) }}</span>
          </div>
          <div class="batch-actions">
            <n-button size="tiny" type="primary" secondary @click="emit('apply', item)">载入编辑</n-button>
            <n-button size="tiny" :disabled="exporting" @click="emit('export-front', item)">导出正面</n-button>
            <n-button size="tiny" :disabled="exporting" @click="emit('export-back', item)">导出反面</n-button>
          </div>
        </article>
      </div>
    </template>

    <div v-else class="batch-empty">
      <n-empty description="还没有批量数据，点击下方按钮一键生成" />
    </div>
  </div>
</template>

<script setup>
import { NButton, NEmpty, NInputNumber, NTag } from 'naive-ui'
import CardPreview from './CardPreview.vue'
import { MAX_BATCH_COUNT } from '../constants/options.js'
import { formatDotDate } from '../utils/date.js'
import { maxAgeLimit } from '../utils/generator.js'
import { parseIdNumber } from '../utils/idcard.js'

const props = defineProps({
  items: { type: Array, required: true },
  count: { type: Number, required: true },
  cardStyle: { type: Object, required: true },
  backImg: { type: Object, default: null },
  avatarImgFor: { type: Function, required: true },
  ageRange: { type: Object, required: true },
  exporting: { type: Boolean, default: false },
  progress: { type: Object, default: null },
})

const emit = defineEmits(['update:count', 'generate', 'apply', 'export-front', 'export-back', 'export-zip'])

const maxAge = maxAgeLimit()

function updateAge(key, value) {
  props.ageRange[key] = typeof value === 'number' && Number.isFinite(value) ? Math.round(value) : null
}

function regionName(item) {
  const region = parseIdNumber(item.idNumber).region
  if (!region) return '未知地区'
  return region.municipality
    ? `${region.province}${region.district}`
    : `${region.province}${region.city}${region.district}`
}

function validityText(item) {
  const to = item.longTerm ? '长期' : formatDotDate(item.validUntil)
  return `${formatDotDate(item.validFrom)} - ${to}`
}
</script>
