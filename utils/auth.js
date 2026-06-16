/**
 * 认证相关工具
 */

const TOKEN_KEY = 'family_menu_token'
const USER_KEY = 'family_menu_user'
const FAMILY_KEY = 'family_menu_family'

/**
 * 获取 Token
 */
export function getToken() {
  return uni.getStorageSync(TOKEN_KEY) || ''
}

/**
 * 设置 Token
 */
export function setToken(token) {
  uni.setStorageSync(TOKEN_KEY, token)
}

/**
 * 清除 Token
 */
export function clearToken() {
  uni.removeStorageSync(TOKEN_KEY)
}

/**
 * 获取用户信息
 */
export function getUserInfo() {
  try {
    const data = uni.getStorageSync(USER_KEY)
    return data ? JSON.parse(data) : null
  } catch (e) {
    return null
  }
}

/**
 * 设置用户信息
 */
export function setUserInfo(info) {
  uni.setStorageSync(USER_KEY, JSON.stringify(info))
}

/**
 * 清除用户信息
 */
export function clearUserInfo() {
  uni.removeStorageSync(USER_KEY)
}

/**
 * 获取当前家庭信息
 */
export function getCurrentFamily() {
  try {
    const data = uni.getStorageSync(FAMILY_KEY)
    return data ? JSON.parse(data) : null
  } catch (e) {
    return null
  }
}

/**
 * 设置当前家庭信息
 */
export function setCurrentFamily(family) {
  uni.setStorageSync(FAMILY_KEY, JSON.stringify(family))
}

/**
 * 检查是否需要登录
 * 未登录则跳转登录页
 */
export function checkLogin() {
  const token = getToken()
  if (!token) {
    uni.reLaunch({ url: '/pages/login/login' })
    return false
  }
  return true
}

/**
 * 退出登录 - 清除所有缓存
 */
export function logout() {
  clearToken()
  clearUserInfo()
  uni.removeStorageSync(FAMILY_KEY)
  // 清除其他缓存
  const keys = uni.getStorageInfoSync().keys
  keys.forEach((key) => {
    if (key.startsWith('family_menu_') || key.startsWith('cache_')) {
      uni.removeStorageSync(key)
    }
  })
  uni.reLaunch({ url: '/pages/login/login' })
}
