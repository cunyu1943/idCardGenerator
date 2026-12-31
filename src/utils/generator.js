import { REGIONS, issuingAuthorityOf } from '../constants/regions.js'
import {
  ETHNICITIES, SURNAMES, MALE_CHARS, FEMALE_CHARS, STREETS,
} from '../constants/options.js'
import {
  addDays, addYears, ageAt, diffDays, pad2, todayYmd, validityRuleByAge, validityRuleLabel, computeValidity,
} from './date.js'
import {
  buildIdNumber, parseIdNumber, randomSequence,
} from './idcard.js'

function randInt(min, max) {
  return min + Math.floor(Math.random() * (max - min + 1))
}

function pick(list) {
  return list[Math.floor(Math.random() * list.length)]
}

/** 随机虚构姓名（按性别从用字池组合） */
export function randomName(gender) {
  const surname = pick(SURNAMES)
  const pool = gender === 'male' ? MALE_CHARS : FEMALE_CHARS
  if (Math.random() < 0.28) return surname + pick(pool)
  const a = pick(pool)
  let b = pick(pool)
  let guard = 0
  while (b === a && guard++ < 10) b = pick(pool)
  return surname + a + b
}

/** 随机民族：汉族约占 88%，其余从 55 个少数民族中随机 */
export function randomEthnicity() {
  if (Math.random() < 0.88) return '汉族'
  return pick(ETHNICITIES.slice(1))
}

/** 随机住址（由地区 + 虚构街道门牌组成） */
export function randomAddress(region) {
  const prefix = region.municipality
    ? `${region.province}${region.district}`
    : `${region.province}${region.city}${region.district}`
  const street = pick(STREETS)
  const num = randInt(1, 300)
  const r = Math.random()
  if (r < 0.25) return `${prefix}${street}${num}号`
  if (r < 0.78) {
    return `${prefix}${street}${num}号${randInt(1, 16)}幢${randInt(1, 3)}单元${randInt(1, 28)}${pad2(randInt(1, 4))}室`
  }
  return `${prefix}${street}${num}号${randInt(1, 20)}栋${randInt(1, 28)}${pad2(randInt(1, 4))}室`
}

/** 允许的最大年龄：保证出生年份不早于 1900 年，且不超过 120 岁 */
export function maxAgeLimit(today = todayYmd()) {
  const year = Number(String(today).slice(0, 4))
  if (!Number.isFinite(year)) return 120
  return Math.max(0, Math.min(120, year - 1901))
}

/**
 * 规范化年龄区间 { min, max }：
 * - 允许只填一端（另一端取 0 / 上限）；
 * - 两端都为空或非法时返回 null（采用默认年龄分布）；
 * - 超出范围的值自动夹取，min > max 时自动交换。
 */
export function normalizeAgeRange(range, today = todayYmd()) {
  if (!range) return null
  const limit = maxAgeLimit(today)
  const toNum = (v) => {
    if (v === null || v === undefined || v === '') return null
    const n = Number(v)
    return Number.isFinite(n) ? Math.round(n) : null
  }
  const rawMin = toNum(range.min)
  const rawMax = toNum(range.max)
  if (rawMin === null && rawMax === null) return null
  let lo = Math.min(Math.max(rawMin === null ? 0 : rawMin, 0), limit)
  let hi = Math.min(Math.max(rawMax === null ? limit : rawMax, 0), limit)
  if (lo > hi) [lo, hi] = [hi, lo]
  return { min: lo, max: hi }
}

/**
 * 随机出生日期
 * @param {string} today 当前日期 YYYY-MM-DD
 * @param {{min:number,max:number}|null} ageRange 年龄区间；为空时按默认分布（覆盖各年龄段与各有效期规则）
 */
export function randomBirthDate(today = todayYmd(), ageRange = null) {
  const range = normalizeAgeRange(ageRange, today)
  let age
  if (range) {
    age = randInt(range.min, range.max)
  } else {
    const r = Math.random()
    if (r < 0.08) age = randInt(6, 14) // 儿童 -> 5 年
    else if (r < 0.22) age = randInt(16, 24) // 青年 -> 10 年
    else if (r < 0.58) age = randInt(25, 45) // 中青年 -> 20 年
    else age = randInt(46, 69) // 46 周岁以上 -> 长期
  }
  return addDays(addYears(today, -age), -randInt(0, 360))
}

/**
 * 自动生成与出生日期配套的有效期限（保证卡片在当前日期仍处于有效期内）
 * @returns {{ validFrom:string, longTerm:boolean, validUntil:string }}
 */
export function autoValidityFor(birthDate, today = todayYmd()) {
  const ageNow = ageAt(birthDate, today)

  // 未满 16 周岁：有效期为 5 年；签发日期取近 4 年内（不早于出生日期）
  if (!Number.isFinite(ageNow) || ageNow < 0 || ageNow < 16) {
    const earliest = addDays(today, -365 * 4)
    const lo = birthDate > earliest ? birthDate : earliest
    const validFrom = pickDay(lo, today)
    const v = computeValidity(birthDate, validFrom)
    return { validFrom, longTerm: v.longTerm, validUntil: v.longTerm ? '' : v.until }
  }

  // 已满 16 周岁：在 16 周岁 ~ 当前周岁的每个周岁区间里寻找“当前仍有效”的签发日期
  const ranges = []
  let total = 0
  for (let age = 16; age <= ageNow; age++) {
    const yearStart = addYears(birthDate, age)
    const yearEnd = addDays(addYears(birthDate, age + 1), -1)
    const hi = yearEnd < today ? yearEnd : today
    const rule = validityRuleByAge(age)
    let lo = yearStart
    if (!rule.longTerm) {
      // 固定年限：签发日 + 年限 >= 今天（取近似边界，误差仅闰年 1 天）
      const minStart = addYears(today, -rule.years)
      if (minStart > lo) lo = minStart
    }
    if (lo > hi) continue
    const span = diffDays(lo, hi) + 1
    if (span <= 0) continue
    ranges.push({ lo, hi, span })
    total += span
  }

  let validFrom = today
  if (total > 0) {
    let n = Math.floor(Math.random() * total)
    for (const r of ranges) {
      if (n < r.span) {
        validFrom = addDays(r.lo, n)
        break
      }
      n -= r.span
    }
  }
  const v = computeValidity(birthDate, validFrom)
  return { validFrom, longTerm: v.longTerm, validUntil: v.longTerm ? '' : v.until }
}

function pickDay(lo, hi) {
  const span = diffDays(lo, hi)
  if (span <= 0) return lo
  return addDays(lo, Math.floor(Math.random() * (span + 1)))
}

/**
 * 生成一条完整的随机测试记录（正面信息 + 配套的反面有效期）
 * @param {{ today?:string, ageRange?:{min?:number|null,max?:number|null}|null }} options
 */
export function generateRandomRecord({ today = todayYmd(), ageRange = null } = {}) {
  const region = pick(REGIONS)
  const gender = Math.random() < 0.5 ? 'male' : 'female'
  const birthDate = randomBirthDate(today, ageRange)
  const sequence = randomSequence(gender)
  const idNumber = buildIdNumber({ regionCode: region.code, birthDate, sequence })
  const validity = autoValidityFor(birthDate, today)
  return {
    name: randomName(gender),
    gender,
    ethnicity: randomEthnicity(),
    birthDate,
    address: randomAddress(region),
    idNumber,
    issuingAuthority: issuingAuthorityOf(region),
    ...validity,
  }
}

/**
 * 按规则重算并写回 validFrom 对应的有效期限（修改出生日期/签发日期后调用）
 */
export function applyRuleValidity(form) {
  const v = computeValidity(form.birthDate, form.validFrom)
  form.longTerm = v.longTerm
  form.validUntil = v.longTerm ? '' : v.until
  return v
}

/**
 * 表单整体校验
 * @returns {{ idInfo:object, ageAtIssue:number, ruleLabel:string, expected:object, issues:Array, canExport:boolean }}
 */
export function validateForm(form, today = todayYmd()) {
  const idInfo = parseIdNumber(form.idNumber)
  const issues = []
  for (const msg of idInfo.errors) issues.push({ level: 'error', message: msg })

  if (idInfo.birthDate && form.birthDate && idInfo.birthDate !== form.birthDate) {
    issues.push({ level: 'error', message: '出生日期与身份证号第 7~14 位不一致' })
  }
  if (idInfo.valid && form.gender && idInfo.gender !== form.gender) {
    issues.push({ level: 'error', message: '性别与身份证号顺序码（奇男偶女）不一致' })
  }
  if (!form.name || !form.name.trim()) issues.push({ level: 'error', message: '姓名不能为空' })
  if (!form.address || !form.address.trim()) issues.push({ level: 'error', message: '住址不能为空' })
  if (!form.ethnicity) issues.push({ level: 'error', message: '民族不能为空' })

  const ageAtIssue = ageAt(form.birthDate, form.validFrom)
  const expected = computeValidity(form.birthDate, form.validFrom)
  const ruleLabel = validityRuleLabel(ageAtIssue)

  if (Number.isFinite(ageAtIssue)) {
    if (ageAtIssue < 0) {
      issues.push({ level: 'error', message: '签发日期不能早于出生日期' })
    } else {
      if (form.validFrom > today) {
        issues.push({ level: 'warning', message: '签发日期晚于今天，仅建议用于特殊测试场景' })
      }
      if (form.longTerm) {
        if (!expected.longTerm) {
          issues.push({
            level: 'warning',
            message: `签发时年龄 ${ageAtIssue} 周岁，按规则有效期应为 ${ruleLabel}，而非长期`,
          })
        }
      } else {
        if (!form.validUntil) {
          issues.push({ level: 'error', message: '请选择有效期限截止日期' })
        } else if (form.validUntil <= form.validFrom) {
          issues.push({ level: 'error', message: '有效期限截止日期必须晚于签发日期' })
        } else {
          if (expected.longTerm) {
            issues.push({
              level: 'warning',
              message: `签发时年龄 ${ageAtIssue} 周岁（46 周岁以上），按规则应为长期有效`,
            })
          } else if (form.validUntil !== expected.until) {
            issues.push({
              level: 'warning',
              message: `签发时年龄 ${ageAtIssue} 周岁，按规则有效期应为 ${ruleLabel}（至 ${expected.until}）`,
            })
          }
          if (form.validUntil < today) {
            issues.push({ level: 'info', message: '有效期限已过期，仅建议用于过期场景测试' })
          }
        }
      }
    }
  }

  return {
    idInfo,
    ageAtIssue,
    ruleLabel,
    expected,
    issues,
    canExport: !issues.some((i) => i.level === 'error'),
  }
}

/**
 * 依据表单当前字段重建身份证号（用于性别/出生日期变化后保持号码一致）
 * 仅当原号码为 18 位结构时执行
 */
export function rebuildIdNumberFromForm(form) {
  const current = String(form.idNumber || '').trim().toUpperCase()
  if (!/^\d{17}[\dX]$/.test(current)) return ''
  const regionCode = current.slice(0, 6)
  let sequence = current.slice(14, 17)
  const lastDigit = Number(sequence[2])
  // 调整顺序码末位奇偶与性别一致
  if (form.gender === 'male' && lastDigit % 2 === 0) {
    sequence = sequence.slice(0, 2) + (lastDigit === 8 ? '9' : String(lastDigit + 1))
  }
  if (form.gender === 'female' && lastDigit % 2 === 1) {
    sequence = sequence.slice(0, 2) + String(lastDigit - 1)
  }
  if (sequence === '000') sequence = form.gender === 'male' ? '001' : '010'
  return buildIdNumber({ regionCode, birthDate: form.birthDate, sequence })
}
