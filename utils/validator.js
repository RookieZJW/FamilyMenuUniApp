/**
 * 表单验证工具
 */

/**
 * 验证手机号
 */
export function validatePhone(phone) {
  if (!phone) return '请输入手机号'
  if (!/^1[3-9]\d{9}$/.test(phone)) return '请输入正确的11位手机号'
  return ''
}

/**
 * 验证密码
 */
export function validatePassword(password) {
  if (!password) return '请输入密码'
  if (password.length < 6) return '密码至少6位'
  if (password.length > 20) return '密码最多20位'
  return ''
}

/**
 * 验证昵称
 */
export function validateNickname(name) {
  if (!name || !name.trim()) return '请输入昵称'
  if (name.trim().length > 20) return '昵称最多20个字符'
  return ''
}

/**
 * 验证地址
 */
export function validateAddress(data) {
  if (!data.name || !data.name.trim()) return '请输入联系人姓名'
  if (!data.phone || !/^1[3-9]\d{9}$/.test(data.phone)) return '请输入正确的手机号'
  if (!data.detail || !data.detail.trim()) return '请输入详细地址'
  return ''
}

/**
 * 验证家庭名称
 */
export function validateFamilyName(name) {
  if (!name || !name.trim()) return '请输入家庭名称'
  if (name.trim().length > 20) return '家庭名称最多20个字符'
  return ''
}

/**
 * 验证邀请码
 */
export function validateInviteCode(code) {
  if (!code || !code.trim()) return '请输入邀请码'
  if (code.trim().length !== 6) return '邀请码为6位字符'
  return ''
}

/**
 * 验证评价
 */
export function validateReview(rating, content) {
  if (!rating || rating < 1 || rating > 5) return '请选择评分'
  if (!content || !content.trim()) return '请输入评价内容'
  if (content.trim().length > 500) return '评价内容最多500字'
  return ''
}
