/**
 * 工具函数集合
 */

/**
 * 格式化手机号：138****8000
 */
export function maskPhone(phone) {
  if (!phone || phone.length !== 11) return phone
  return phone.replace(/(\d{3})\d{4}(\d{4})/, '$1****$2')
}

/**
 * 格式化时间
 */
export function formatTime(dateStr, format = 'YYYY-MM-DD HH:mm') {
  if (!dateStr) return ''
  const d = new Date(dateStr)
  const year = d.getFullYear()
  const month = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  const hour = String(d.getHours()).padStart(2, '0')
  const minute = String(d.getMinutes()).padStart(2, '0')
  const second = String(d.getSeconds()).padStart(2, '0')

  return format
    .replace('YYYY', year)
    .replace('MM', month)
    .replace('DD', day)
    .replace('HH', hour)
    .replace('mm', minute)
    .replace('ss', second)
}

/**
 * 相对时间（刚刚、几分钟前、几小时前...）
 */
export function timeAgo(dateStr) {
  if (!dateStr) return ''
  const now = Date.now()
  const then = new Date(dateStr).getTime()
  const diff = now - then

  const minute = 60 * 1000
  const hour = 60 * minute
  const day = 24 * hour

  if (diff < minute) return '刚刚'
  if (diff < hour) return `${Math.floor(diff / minute)}分钟前`
  if (diff < day) return `${Math.floor(diff / hour)}小时前`
  if (diff < 7 * day) return `${Math.floor(diff / day)}天前`
  return formatTime(dateStr, 'MM-DD HH:mm')
}

/**
 * 订单状态映射
 */
export const ORDER_STATUS_MAP = {
  1: { label: '待支付', color: '#FF6B35', icon: '💰' },
  2: { label: '待接单', color: '#10AEFF', icon: '📝' },
  3: { label: '已接单', color: '#07C160', icon: '✅' },
  4: { label: '配送中', color: '#10AEFF', icon: '🚀' },
  5: { label: '待上门', color: '#FFC300', icon: '🏠' },
  6: { label: '服务中', color: '#10AEFF', icon: '👨‍🍳' },
  7: { label: '已完成', color: '#07C160', icon: '✔️' },
  8: { label: '已取消', color: '#999999', icon: '❌' },
  9: { label: '退款中', color: '#FA5151', icon: '🔄' }
}

/**
 * 服务类型映射
 */
export const SERVICE_TYPE_MAP = {
  1: { label: '食材配送', icon: '🥬', desc: '新鲜食材直送到家' },
  2: { label: '成品菜配送', icon: '🍱', desc: '美味佳肴即时送达' },
  3: { label: '上门做菜', icon: '👨‍🍳', desc: '大厨亲临私厨体验' }
}

/**
 * 支付类型映射
 */
export const PAY_TYPE_MAP = {
  1: '自付',
  2: '家长代付'
}

/**
 * 生成订单编号
 */
export function generateOrderNo() {
  const now = new Date()
  const ts =
    now.getFullYear().toString() +
    String(now.getMonth() + 1).padStart(2, '0') +
    String(now.getDate()).padStart(2, '0') +
    String(now.getHours()).padStart(2, '0') +
    String(now.getMinutes()).padStart(2, '0') +
    String(now.getSeconds()).padStart(2, '0')
  const rand = String(Math.floor(Math.random() * 1000)).padStart(3, '0')
  return `${ts}${rand}`
}

/**
 * 校验手机号
 */
export function isValidPhone(phone) {
  return /^1[3-9]\d{9}$/.test(phone)
}

/**
 * 防抖
 */
export function debounce(fn, delay = 300) {
  let timer = null
  return function (...args) {
    clearTimeout(timer)
    timer = setTimeout(() => fn.apply(this, args), delay)
  }
}

/**
 * 节流
 */
export function throttle(fn, delay = 300) {
  let last = 0
  return function (...args) {
    const now = Date.now()
    if (now - last >= delay) {
      last = now
      fn.apply(this, args)
    }
  }
}

/**
 * 深拷贝
 */
export function deepClone(obj) {
  return JSON.parse(JSON.stringify(obj))
}

/**
 * 获取图片完整URL
 */
export function getImageUrl(path) {
  if (!path) return '/static/images/default-dish.png'
  if (path.startsWith('http')) return path
  if (path.startsWith('/')) return path
  return `/static/images/${path}`
}

/**
 * 计算星级显示
 */
export function getStarArray(rating) {
  const full = Math.floor(rating)
  const half = rating % 1 >= 0.5 ? 1 : 0
  const empty = 5 - full - half

  return {
    fullStars: Array(full).fill(1),
    halfStar: half,
    emptyStars: Array(empty).fill(0)
  }
}
