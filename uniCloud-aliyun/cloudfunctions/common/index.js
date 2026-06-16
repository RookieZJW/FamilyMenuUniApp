/**
 * 公共工具模块 - 云函数间共享
 */

// 延迟初始化 db（兼容本地调试：uniCloud 在模块 require 时可能未注入全局）
let _dbReal = null
let _dbCmdReal = null
function _initDb() {
  if (!_dbReal) {
    _dbReal = uniCloud.database()
    _dbCmdReal = _dbReal.command
  }
}

// 使用 Proxy 让 db/dbCmd 像原来一样使用，但推迟 uniCloud.database() 调用
const db = new Proxy({}, {
  get(_, prop) {
    _initDb()
    const val = _dbReal[prop]
    return typeof val === 'function' ? val.bind(_dbReal) : val
  }
})

const dbCmd = new Proxy({}, {
  get(_, prop) {
    _initDb()
    const val = _dbCmdReal[prop]
    return typeof val === 'function' ? val.bind(_dbCmdReal) : val
  }
})

// JWT 模拟（简化版，实际项目建议使用 uni-id）
const SECRET_KEY = 'family-menu-jwt-secret-2026'
const TOKEN_EXPIRE = 72 * 60 * 60 * 1000 // 72小时

/**
 * 生成 Token
 */
function generateToken(userId) {
  const payload = {
    uid: userId,
    iat: Date.now(),
    exp: Date.now() + TOKEN_EXPIRE
  }
  // 使用标准 base64 编码（兼容 uniCloud Node.js 低版本，不支持 base64url）
  const toBase64Url = (str) => {
    return Buffer.from(str).toString('base64')
      .replace(/\+/g, '-')
      .replace(/\//g, '_')
      .replace(/=/g, '')
  }
  const header = toBase64Url(JSON.stringify({ alg: 'HS256', typ: 'JWT' }))
  const body = toBase64Url(JSON.stringify(payload))
  const crypto = require('crypto')
  const signature = toBase64Url(
    crypto.createHmac('sha256', SECRET_KEY).update(`${header}.${body}`).digest()
  )
  return `${header}.${body}.${signature}`
}

/**
 * 验证 Token
 */
function verifyToken(token) {
  try {
    const parts = token.split('.')
    if (parts.length !== 3) return null
    // 还原 base64url → base64
    const fromBase64Url = (str) => {
      str = str.replace(/-/g, '+').replace(/_/g, '/')
      // 补齐 padding
      while (str.length % 4 !== 0) str += '='
      return Buffer.from(str, 'base64').toString()
    }
    const payload = JSON.parse(fromBase64Url(parts[1]))
    if (payload.exp < Date.now()) return null
    return payload
  } catch (e) {
    return null
  }
}

/**
 * 获取当前用户
 */
async function getCurrentUser(token) {
  const payload = verifyToken(token)
  if (!payload) return null
  const userCol = db.collection('users')
  const { data } = await userCol.doc(payload.uid).get()
  return data[0] || null
}

/**
 * 密码哈希
 */
function hashPassword(password) {
  return require('crypto').createHash('sha256').update(password + SECRET_KEY).digest('hex')
}

/**
 * 密码校验
 */
function verifyPassword(password, hash) {
  return hashPassword(password) === hash
}

/**
 * 生成订单编号
 */
function generateOrderNo() {
  const now = new Date()
  const ts = [
    now.getFullYear(),
    String(now.getMonth() + 1).padStart(2, '0'),
    String(now.getDate()).padStart(2, '0'),
    String(now.getHours()).padStart(2, '0'),
    String(now.getMinutes()).padStart(2, '0'),
    String(now.getSeconds()).padStart(2, '0')
  ].join('')
  const rand = String(Math.floor(Math.random() * 1000)).padStart(3, '0')
  return `${ts}${rand}`
}

/**
 * 生成邀请码
 */
function generateInviteCode() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
  let code = ''
  for (let i = 0; i < 6; i++) {
    code += chars[Math.floor(Math.random() * chars.length)]
  }
  return code
}

/**
 * 成功响应
 */
function success(data, message = '操作成功') {
  return { code: 0, message, data }
}

/**
 * 失败响应
 */
function fail(code = 1001, message = '操作失败') {
  return { code, message }
}

module.exports = {
  db,
  dbCmd,
  generateToken,
  verifyToken,
  getCurrentUser,
  hashPassword,
  verifyPassword,
  generateOrderNo,
  generateInviteCode,
  success,
  fail
}
