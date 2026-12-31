<template>
  <div class="info-form">
    <div class="field">
      <label class="field-label">姓名 <span class="label-extra">随机虚构姓名</span></label>
      <n-input v-model:value="form.name" placeholder="请输入姓名" :maxlength="20" clearable />
    </div>

    <div class="field-row">
      <div class="field">
        <label class="field-label">性别</label>
        <n-radio-group :value="form.gender" name="gender" @update:value="onGenderChange">
          <n-radio-button value="male">男</n-radio-button>
          <n-radio-button value="female">女</n-radio-button>
        </n-radio-group>
      </div>
      <div class="field">
        <label class="field-label">民族</label>
        <n-select
          v-model:value="form.ethnicity"
          :options="ethnicityOptions"
          filterable
          placeholder="选择民族"
        />
      </div>
    </div>

    <div class="random-box">
      <div class="random-box-title">随机生成设置</div>
      <div class="age-range-row">
        <span class="age-range-label">年龄范围</span>
        <n-input-number
          class="age-input"
          :value="ageRange.min"
          :min="0"
          :max="maxAge"
          :precision="0"
          :show-button="false"
          size="small"
          placeholder="最小"
          aria-label="最小年龄（岁）"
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
          aria-label="最大年龄（岁）"
          @update:value="(v) => updateAge('max', v)"
        />
        <span class="age-range-unit">岁</span>
      </div>
      <div class="field-hint">
        默认 18~60 岁，范围 0~{{ maxAge }} 岁；随机生成时按此区间虚构下方出生日期，与「批量」页共享。
      </div>
    </div>

    <div class="field">
      <label class="field-label">
        出生日期
        <span class="label-extra">与身份证号第 7~14 位一致</span>
      </label>
      <n-date-picker
        class="w-full"
        type="date"
        value-format="yyyy-MM-dd"
        :formatted-value="form.birthDate"
        :is-date-disabled="disableBirthDate"
        :clearable="false"
        @update:formatted-value="onBirthDateChange"
      />
    </div>

    <div class="field">
      <label class="field-label">
        住址
        <span class="label-extra">正面最多显示 3 行，自动缩放字号</span>
      </label>
      <n-input
        v-model:value="form.address"
        type="textarea"
        placeholder="省 / 市 / 区 + 街道门牌（虚构地址）"
        :maxlength="60"
        :autosize="{ minRows: 2, maxRows: 3 }"
        show-count
      />
    </div>

    <div class="field">
      <label class="field-label">
        身份证号
        <span class="label-extra">修改后自动同步性别 / 出生日期 / 签发机关</span>
      </label>
      <n-input
        :value="form.idNumber"
        placeholder="18 位身份证号，末位可为 X"
        :maxlength="18"
        @update:value="onIdInput"
      />
      <div class="status-line" :class="idStatus.ok ? 'ok' : 'err'">
        <span>{{ idStatus.ok ? '✓' : '✕' }}</span>
        <span>{{ idStatus.text }}</span>
      </div>
    </div>

    <div class="field">
      <label class="field-label">
        签发机关
        <span class="label-extra">反面显示内容</span>
      </label>
      <n-input v-model:value="form.issuingAuthority" placeholder="如：上海市公安局徐汇分局" :maxlength="40">
        <template #suffix>
          <n-button text type="primary" size="tiny" @click="resetAuthority">按地区重置</n-button>
        </template>
      </n-input>
      <div class="field-hint">由身份证号前 6 位地区码自动生成，可手动修改；名称较长时会自动缩小字号适配。</div>
    </div>

    <div class="group-block">
      <h3 class="section-title">反面：签发日期与有效期限</h3>
      <div class="field-row">
        <div class="field">
          <label class="field-label">签发日期</label>
          <n-date-picker
            class="w-full"
            type="date"
            value-format="yyyy-MM-dd"
            :formatted-value="form.validFrom"
            :is-date-disabled="disableIssueDate"
            :clearable="false"
            @update:formatted-value="onValidFromChange"
          />
        </div>
        <div class="field">
          <label class="field-label">有效期截止</label>
          <n-date-picker
            class="w-full"
            type="date"
            value-format="yyyy-MM-dd"
            :formatted-value="form.longTerm ? null : form.validUntil || null"
            :is-date-disabled="disableUntilDate"
            :disabled="form.longTerm"
            :clearable="false"
            placeholder="长期"
            @update:formatted-value="onValidUntilChange"
          />
        </div>
      </div>

      <div class="validity-box">
        <div class="validity-line">
          <span>反面显示有效期限</span>
          <span class="validity-period">{{ periodText }}</span>
        </div>
        <div class="validity-line">
          <span>
            签发时年龄 {{ Number.isFinite(ageAtIssue) ? ageAtIssue : '—' }} 周岁 · 按规则应为
            {{ ruleLabel }}
          </span>
        </div>
        <div class="switch-row">
          <span class="switch-text">
            长期有效
            <n-switch :value="form.longTerm" size="small" @update:value="onLongTermChange" />
          </span>
          <n-button size="tiny" secondary type="primary" @click="matchRule">按规则匹配有效期</n-button>
        </div>
        <ul v-if="softIssues.length" class="issue-list">
          <li v-for="(it, i) in softIssues" :key="i" :class="it.level">
            <span>{{ it.level === 'warning' ? '⚠' : 'ℹ' }}</span>
            <span>{{ it.message }}</span>
          </li>
        </ul>
      </div>
    </div>

    <div class="form-actions">
      <n-button type="primary" size="large" @click="emit('random')">随机生成测试数据</n-button>
    </div>

    <details class="rules-details">
      <summary>身份证编码与有效期规则说明</summary>
      <div class="rules-body">
        <div>
          • 18 位结构：<code>6 位地址码</code> + <code>8 位出生日期码</code> + <code>3 位顺序码</code> +
          <code>1 位校验码</code>。
        </div>
        <div>
          • 顺序码第 3 位（第 17 位）奇数为男、偶数为女；校验码按 ISO 7064:1983 MOD 11-2
          计算，余数为 2 时记为 <code>X</code>。
        </div>
        <div>
          • 有效期按签发时年龄：未满 16 周岁 5 年；16~25 周岁 10 年；26~45 周岁 20 年；46
          周岁以上长期。
        </div>
        <div>• 签发日期不早于出生日期；自动生成时保证卡片在当前日期仍处于有效期内。</div>
        <div>
          • 修改性别、出生日期或身份证号后，身份证号、签发机关与有效期限会自动保持配套；粘贴其他地区（前 6 位不同）的身份证号时，自动生成的住址也会同步更换为新地区的虚构住址。
        </div>
        <div>
          • 手动修改有效期截止日期时仅作规则提示与警告、不强制阻断；身份证号本身不合法（校验码 / 地区码 / 出生日期错误）时禁止导出。
        </div>
      </div>
    </details>
  </div>
</template>

<script setup>
import { computed, ref, watch } from 'vue'
import {
  NButton,
  NDatePicker,
  NInput,
  NInputNumber,
  NRadioButton,
  NRadioGroup,
  NSelect,
  NSwitch,
} from 'naive-ui'
import { ETHNICITIES } from '../constants/options.js'
import { issuingAuthorityOf } from '../constants/regions.js'
import {
  addYears,
  ageAt,
  formatDotDate,
  todayYmd,
  validityRuleByAge,
} from '../utils/date.js'
import { formatGender, parseIdNumber } from '../utils/idcard.js'
import {
  applyRuleValidity,
  autoValidityFor,
  maxAgeLimit,
  randomAddress,
  rebuildIdNumberFromForm,
} from '../utils/generator.js'

function regionPrefix(region) {
  if (!region) return ''
  return region.municipality
    ? `${region.province}${region.district}`
    : `${region.province}${region.city}${region.district}`
}

const props = defineProps({
  form: { type: Object, required: true },
  validation: { type: Object, required: true },
  /** 外部整体替换表单（随机生成 / 载入批量数据）时递增，用于重置内部跟踪状态 */
  formEpoch: { type: Number, default: 0 },
  /** 随机生成年龄区间 { min, max }（与「批量」页共享） */
  ageRange: { type: Object, required: true },
})

const emit = defineEmits(['random', 'notify'])

const maxAge = maxAgeLimit()

function updateAge(key, value) {
  props.ageRange[key] = typeof value === 'number' && Number.isFinite(value) ? Math.round(value) : null
}

const ethnicityOptions = ETHNICITIES.map((name) => ({ label: name, value: name }))

function notify(type, text) {
  emit('notify', { type, text })
}

/* --------------------------- 地区变化自动跟踪 --------------------------- */
// 记录最近一次有效身份证号对应的地区与自动生成的签发机关，
// 用于区分“自动生成的签发机关”和“用户手动修改过的签发机关”，
// 以及判断住址是否仍是由旧地区自动生成的（地区变化时同步换成新地区的虚构住址）。
const lastRegion = ref(null)
const autoAuthority = ref('')

function resetAuthorityTracking() {
  const info = parseIdNumber(props.form.idNumber)
  lastRegion.value = info.valid ? info.region : null
  autoAuthority.value = info.valid && info.region ? issuingAuthorityOf(info.region) : ''
}

resetAuthorityTracking()
watch(
  () => props.formEpoch,
  () => resetAuthorityTracking()
)

/* --------------------------- 身份证号校验状态 --------------------------- */

const idStatus = computed(() => {
  const info = props.validation.idInfo
  if (info.valid) {
    const r = info.region
    const regionName = r.municipality
      ? `${r.province}${r.district}`
      : `${r.province}${r.city}${r.district}`
    return {
      ok: true,
      text: `校验通过 · ${regionName} · 出生 ${info.birthDate} · ${formatGender(info.gender)} · 校验码 ${info.checkCode}`,
    }
  }
  return {
    ok: false,
    text: info.errors.length ? info.errors.join('；') : '身份证号不符合编码规则',
  }
})

const periodText = computed(() => {
  const from = formatDotDate(props.form.validFrom)
  const to = props.form.longTerm ? '长期' : formatDotDate(props.form.validUntil)
  return `${from || '----.--.--'} - ${to || '----.--.--'}`
})

const ageAtIssue = computed(() => props.validation.ageAtIssue)
const ruleLabel = computed(() => props.validation.ruleLabel)

/** 过滤掉已在上方身份证号状态中展示的错误，避免重复 */
const softIssues = computed(() => {
  const idErrors = props.validation.idInfo.errors || []
  return props.validation.issues.filter((it) => !idErrors.includes(it.message))
})

/* ------------------------------ 内部同步逻辑 ------------------------------ */

function resyncValidity(keepFrom = true) {
  const f = props.form
  if (!keepFrom || !f.validFrom || f.validFrom < f.birthDate) {
    Object.assign(f, autoValidityFor(f.birthDate))
  } else {
    applyRuleValidity(f)
  }
}

/* ------------------------------- 字段事件 ------------------------------- */

function onGenderChange(gender) {
  const f = props.form
  if (f.gender === gender) return
  f.gender = gender
  const rebuilt = rebuildIdNumberFromForm(f)
  if (rebuilt && rebuilt !== f.idNumber) {
    f.idNumber = rebuilt
    notify('info', '已按性别同步身份证号顺序码与校验码')
  }
}

function onIdInput(raw) {
  const f = props.form
  const cleaned = String(raw || '')
    .toUpperCase()
    .replace(/[^0-9X]/g, '')
    .slice(0, 18)
  f.idNumber = cleaned
  if (cleaned.length !== 18) return
  const info = parseIdNumber(cleaned)
  if (!info.valid) return

  const oldBirth = f.birthDate
  const prevRegion = lastRegion.value
  const regionChanged = !prevRegion || prevRegion.code !== info.region.code
  const nextAuthority = issuingAuthorityOf(info.region)
  f.gender = info.gender
  f.birthDate = info.birthDate
  // 地区变化、签发机关为空、或当前签发机关仍是自动生成的值时，自动更新签发机关；
  // 用户手动改过的签发机关在同一地区内保持不变
  if (regionChanged || !f.issuingAuthority || f.issuingAuthority === autoAuthority.value) {
    f.issuingAuthority = nextAuthority
  }
  // 地区变化时，如果住址仍是旧地区自动生成的（或为空），同步替换为新地区的虚构住址
  if (regionChanged) {
    const oldPrefix = regionPrefix(prevRegion)
    if (!f.address || (oldPrefix && f.address.startsWith(oldPrefix))) {
      f.address = randomAddress(info.region)
    }
  }
  autoAuthority.value = nextAuthority
  lastRegion.value = info.region
  if (oldBirth !== info.birthDate) {
    resyncValidity(true)
  }
}

function onBirthDateChange(v) {
  if (typeof v !== 'string' || !v) return
  const f = props.form
  if (v === f.birthDate) return
  if (v > todayYmd()) {
    notify('warning', '出生日期不能晚于今天')
    return
  }
  f.birthDate = v
  const rebuilt = rebuildIdNumberFromForm(f)
  if (rebuilt) f.idNumber = rebuilt
  resyncValidity(true)
}

function disableBirthDate(ts) {
  const d = new Date(ts)
  const today = new Date()
  today.setHours(23, 59, 59, 999)
  return d.getTime() > today.getTime() || d.getFullYear() < 1900
}

function disableIssueDate(ts) {
  const d = new Date(ts)
  if (d.getFullYear() < 1900) return true
  const min = props.form.birthDate || '1900-01-01'
  return ts < new Date(`${min}T00:00:00`).getTime()
}

function disableUntilDate(ts) {
  const d = new Date(ts)
  if (d.getFullYear() < 1900) return true
  const min = props.form.validFrom || '1900-01-01'
  return ts <= new Date(`${min}T00:00:00`).getTime()
}

function onValidFromChange(v) {
  if (typeof v !== 'string' || !v) return
  const f = props.form
  if (v === f.validFrom) return
  if (v < f.birthDate) {
    notify('warning', '签发日期不能早于出生日期')
    return
  }
  f.validFrom = v
  applyRuleValidity(f)
  notify('info', '已按签发时年龄重新匹配有效期限')
}

function onValidUntilChange(v) {
  if (typeof v !== 'string' || !v) return
  props.form.validUntil = v
}

function onLongTermChange(v) {
  const f = props.form
  f.longTerm = Boolean(v)
  if (f.longTerm) {
    f.validUntil = ''
    return
  }
  const rule = validityRuleByAge(ageAt(f.birthDate, f.validFrom))
  f.validUntil = addYears(f.validFrom, rule.longTerm ? 20 : rule.years)
}

function matchRule() {
  const f = props.form
  if (!f.birthDate) return
  if (!f.validFrom || f.validFrom < f.birthDate) {
    Object.assign(f, autoValidityFor(f.birthDate))
  } else {
    applyRuleValidity(f)
  }
  notify('success', '已按规则匹配有效期限')
}

function resetAuthority() {
  const info = parseIdNumber(props.form.idNumber)
  if (!info.region) {
    notify('warning', '身份证号前 6 位地区码无效，无法生成签发机关')
    return
  }
  const next = issuingAuthorityOf(info.region)
  props.form.issuingAuthority = next
  autoAuthority.value = next
  lastRegion.value = info.region
  notify('success', '已按身份证号地区码重置签发机关')
}
</script>
