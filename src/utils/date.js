/** 日期工具：全部以本地时区的 YYYY-MM-DD 字符串为输入输出，避免时区偏移问题 */

export function pad2(n) {
  return String(n).padStart(2, '0')
}

/** Date -> 'YYYY-MM-DD' */
export function formatYmd(date) {
  return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`
}

/** 今天的 'YYYY-MM-DD' */
export function todayYmd() {
  return formatYmd(new Date())
}

/** 'YYYY-MM-DD' -> Date（本地时间 00:00）；非法返回 null */
export function parseYmd(str) {
  if (typeof str !== 'string') return null
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(str.trim())
  if (!m) return null
  const y = Number(m[1])
  const mo = Number(m[2])
  const d = Number(m[3])
  if (y < 1900 || y > 2200 || mo < 1 || mo > 12 || d < 1 || d > 31) return null
  const date = new Date(y, mo - 1, d)
  if (date.getFullYear() !== y || date.getMonth() !== mo - 1 || date.getDate() !== d) return null
  return date
}

export function isValidYmd(str) {
  return parseYmd(str) !== null
}

/** 'YYYYMMDD' -> 'YYYY-MM-DD'；非法返回 null */
export function compactToYmd(str) {
  if (!/^\d{8}$/.test(String(str || ''))) return null
  const ymd = `${str.slice(0, 4)}-${str.slice(4, 6)}-${str.slice(6, 8)}`
  return isValidYmd(ymd) ? ymd : null
}

/** 'YYYY-MM-DD' -> 'YYYY年M月D日'（身份证正面出生日期格式） */
export function formatCnDate(ymd) {
  const d = parseYmd(ymd)
  if (!d) return ymd || ''
  return `${d.getFullYear()}年${d.getMonth() + 1}月${d.getDate()}日`
}

/** 'YYYY-MM-DD' -> 'YYYY.MM.DD'（身份证反面有效期限格式） */
export function formatDotDate(ymd) {
  const d = parseYmd(ymd)
  if (!d) return ymd || ''
  return `${d.getFullYear()}.${pad2(d.getMonth() + 1)}.${pad2(d.getDate())}`
}

/** 日期字符串加减天数 */
export function addDays(ymd, days) {
  const d = parseYmd(ymd)
  if (!d) return ymd
  d.setDate(d.getDate() + days)
  return formatYmd(d)
}

/** 日期字符串加减年数；2 月 29 日加非闰年时回退到 2 月 28 日 */
export function addYears(ymd, years) {
  const d = parseYmd(ymd)
  if (!d) return ymd
  const y = d.getFullYear() + years
  const m = d.getMonth()
  const lastDay = new Date(y, m + 1, 0).getDate()
  const day = Math.min(d.getDate(), lastDay)
  return `${String(y).padStart(4, '0')}-${pad2(m + 1)}-${pad2(day)}`
}

/** 两个日期相差的天数（b - a） */
export function diffDays(a, b) {
  const da = parseYmd(a)
  const db = parseYmd(b)
  if (!da || !db) return 0
  return Math.round((db.getTime() - da.getTime()) / 86400000)
}

/** 在 [a, b] 闭区间内随机取一天；a > b 时返回 a */
export function randomDayBetween(a, b) {
  const span = diffDays(a, b)
  if (span <= 0) return a
  return addDays(a, Math.floor(Math.random() * (span + 1)))
}

/**
 * 周岁：出生日期 birth 到 at 日期时的完整年数
 */
export function ageAt(birthYmd, atYmd) {
  const b = parseYmd(birthYmd)
  const a = parseYmd(atYmd)
  if (!b || !a) return NaN
  let years = a.getFullYear() - b.getFullYear()
  const beforeBirthday =
    a.getMonth() < b.getMonth() || (a.getMonth() === b.getMonth() && a.getDate() < b.getDate())
  if (beforeBirthday) years -= 1
  return years
}

/** 当前周岁 */
export function currentAge(birthYmd, today = todayYmd()) {
  return ageAt(birthYmd, today)
}

/**
 * 居民身份证有效期规则（按签发时年龄）：
 * 未满 16 周岁 -> 5 年；16~25 周岁 -> 10 年；26~45 周岁 -> 20 年；46 周岁以上 -> 长期
 */
export function validityRuleByAge(age) {
  if (!Number.isFinite(age) || age < 16) return { years: 5, longTerm: false }
  if (age <= 25) return { years: 10, longTerm: false }
  if (age <= 45) return { years: 20, longTerm: false }
  return { years: null, longTerm: true }
}

export function validityRuleLabel(age) {
  const rule = validityRuleByAge(age)
  return rule.longTerm ? '长期' : `${rule.years}年`
}

/**
 * 根据出生日期与签发日期计算应得的有效期限
 * @returns {{ age:number, termYears:number|null, longTerm:boolean, until:string|null, label:string }}
 */
export function computeValidity(birthYmd, fromYmd) {
  const age = ageAt(birthYmd, fromYmd)
  const rule = validityRuleByAge(age)
  if (rule.longTerm) {
    return { age, termYears: null, longTerm: true, until: null, label: '长期' }
  }
  return {
    age,
    termYears: rule.years,
    longTerm: false,
    until: addYears(fromYmd, rule.years),
    label: `${rule.years}年`,
  }
}
