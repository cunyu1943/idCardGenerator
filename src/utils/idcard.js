import { findRegion } from '../constants/regions.js'
import { compactToYmd, parseYmd, todayYmd } from './date.js'

/** ISO 7064:1983 MOD 11-2 加权因子 */
export const CHECK_WEIGHTS = [7, 9, 10, 5, 8, 4, 2, 1, 6, 3, 7, 9, 10, 5, 8, 4, 2]
/** 余数对应的校验码 */
export const CHECK_CODES = ['1', '0', 'X', '9', '8', '7', '6', '5', '4', '3', '2']

/** 计算 18 位身份证号第 18 位校验码 */
export function computeCheckCode(first17) {
  const s = String(first17 || '')
  if (!/^\d{17}$/.test(s)) return ''
  let sum = 0
  for (let i = 0; i < 17; i++) sum += Number(s[i]) * CHECK_WEIGHTS[i]
  return CHECK_CODES[sum % 11]
}

/**
 * 解析并校验 18 位居民身份证号（GB 11643-1999）
 * 结构：6 位地址码 + 8 位出生日期码 + 3 位顺序码（奇男偶女）+ 1 位校验码
 */
export function parseIdNumber(input) {
  const s = String(input || '').trim().toUpperCase().replace(/\s+/g, '')
  const result = {
    raw: s,
    valid: false,
    errors: [],
    checksumOk: false,
    region: null,
    regionCode: s.slice(0, 6),
    birthDate: '',
    gender: '',
    sequence: s.slice(14, 17),
    checkCode: s.slice(17, 18),
    expectedCheckCode: '',
  }

  if (s.length !== 18) {
    result.errors.push('身份证号应为 18 位')
    return result
  }
  if (!/^\d{17}[\dX]$/.test(s)) {
    result.errors.push('前 17 位必须为数字，末位只能是数字或大写 X')
    return result
  }

  // 1. 地址码
  result.region = findRegion(s.slice(0, 6))
  if (!result.region) {
    result.errors.push('前 6 位地址码不在内置行政区划数据中，无法生成/匹配地区与签发机关')
  }

  // 2. 出生日期码
  const birthDate = compactToYmd(s.slice(6, 14))
  if (!birthDate) {
    result.errors.push('第 7~14 位出生日期不是有效日期')
  } else if (birthDate > todayYmd()) {
    result.errors.push('第 7~14 位出生日期晚于今天')
  } else if (parseYmd(birthDate).getFullYear() < 1900) {
    result.errors.push('出生日期不能早于 1900 年')
  } else {
    result.birthDate = birthDate
  }

  // 3. 顺序码：第 17 位奇数为男、偶数为女
  const seqDigit = Number(s[16])
  result.gender = seqDigit % 2 === 1 ? 'male' : 'female'
  if (s.slice(14, 17) === '000') {
    result.errors.push('顺序码不能为 000')
  }

  // 4. 校验码
  result.expectedCheckCode = computeCheckCode(s.slice(0, 17))
  result.checksumOk = s[17] === result.expectedCheckCode
  if (!result.checksumOk) {
    result.errors.push(`校验码错误，按规则第 18 位应为 ${result.expectedCheckCode}`)
  }

  result.valid = result.errors.length === 0
  return result
}

/**
 * 由各部分组成 18 位身份证号；未指定校验码时自动计算
 */
export function buildIdNumber({ regionCode, birthDate, sequence, checkCode = '' }) {
  const first17 = `${regionCode}${String(birthDate).replace(/-/g, '')}${sequence}`
  return `${first17}${checkCode || computeCheckCode(first17)}`
}

/** 随机 3 位顺序码（001~999），保证奇偶与性别一致：男单数、女双数 */
export function randomSequence(gender) {
  let n = 1 + Math.floor(Math.random() * 999)
  const last = n % 10
  if (gender === 'male' && last % 2 === 0) n = n === 998 ? 999 : n + 1
  if (gender === 'female' && last % 2 === 1) n = n === 999 ? 998 : n + 1
  return String(n).padStart(3, '0')
}

export function formatGender(gender) {
  return gender === 'male' ? '男' : '女'
}
