/**
 * API 请求封装
 * 统一处理 uniCloud 云函数调用（H5 + 小程序自适应）
 *
 * 架构说明：
 *   所有请求统一通过 family-menu-api 云函数路由，action 参数分发到具体业务逻辑。
 *   - 小程序端：使用 uniCloud.callFunction 原生调用
 *   - H5 端：使用 uniCloud.callFunction（底层走 HTTP），自动注入 token
 */

// 请求超时时间（毫秒）
const REQUEST_TIMEOUT = 15000

/**
 * 云函数调用
 * 统一通过 family-menu-api 云函数路由，使用 action 参数分发
 */
async function callCloudFunction(action, data = {}) {
  const token = uni.getStorageSync('token') || ''

  const callData = { action, data, token }

  // #ifdef H5
  // H5 远程访问（ngrok等）走 dev-server 代理而非直连 :7000
  const isRemote = typeof window !== 'undefined' && window.location &&
    !window.location.hostname.match(/^(localhost|127\.0\.0\.1|0\.0\.0\.0)$/)
  if (isRemote) {
    return new Promise((resolve) => {
      uni.request({
        url: '/cloudfunctions/family-menu-api',
        method: 'POST',
        header: { 'Content-Type': 'application/json' },
        data: callData,
        timeout: 15000,
        success: (res) => { resolve(res.statusCode === 200 && res.data ? res.data : { code: 5001, message: '服务异常' }) },
        fail: () => { resolve({ code: 5001, message: '连接失败' }) }
      })
    })
  }
  // #endif

  // 本地H5 + 微信小程序：直接调用 uniCloud.callFunction
  try {
    const result = await uniCloud.callFunction({
      name: 'family-menu-api',
      data: callData
    })

    if (!result || !result.result) {
      return { code: 5001, message: '云函数返回为空，请检查云函数是否已部署' }
    }

    return result.result
  } catch (e) {
    console.error(`云函数 [${action}] 调用失败:`, e.message || e)

    // 本地调用失败，尝试走代理兜底
    return new Promise((resolve) => {
      uni.request({
        url: '/cloudfunctions/family-menu-api',
        method: 'POST',
        header: { 'Content-Type': 'application/json' },
        data: callData,
        timeout: 15000,
        success: (res) => {
          if (res.statusCode === 200 && res.data) {
            resolve(res.data)
          } else {
            resolve({ code: 5001, message: '服务异常' })
          }
        },
        fail: () => {
          resolve({ code: 5001, message: '连接失败，请确认：\n1. 云函数已上传部署\n2. HBuilderX已关联uniCloud' })
        }
      })
    })
  }
}

/**
 * HTTP 请求（HTTP 模式备用，当前不使用）
 */
function httpRequest(url, method = 'GET', data = null) {
  const token = uni.getStorageSync('token') || ''
  return new Promise((resolve, reject) => {
    uni.request({
      url,
      method,
      timeout: REQUEST_TIMEOUT,
      header: {
        'Content-Type': 'application/json',
        Authorization: token ? `Bearer ${token}` : ''
      },
      data,
      success: (res) => {
        if (res.statusCode === 200) {
          resolve(res.data)
        } else if (res.statusCode === 401) {
          uni.removeStorageSync('token')
          uni.removeStorageSync('userInfo')
          uni.reLaunch({ url: '/pages/login/login' })
          reject(new Error('未登录'))
        } else {
          reject(new Error(`请求失败: ${res.statusCode}`))
        }
      },
      fail: (err) => {
        console.error('请求失败:', err)
        reject(new Error('网络错误'))
      }
    })
  })
}

/**
 * 统一API调用入口 — 所有请求通过 family-menu-api 云函数
 */
export async function apiCall(name, data = {}, options = {}) {
  return callCloudFunction(name, data)
}

/**
 * GET 请求
 */
export function get(url, params = {}) {
  const query =
    Object.keys(params).length > 0
      ? '?' +
        Object.keys(params)
          .map((k) => `${k}=${encodeURIComponent(params[k])}`)
          .join('&')
      : ''
  return httpRequest(url + query, 'GET')
}

/**
 * POST 请求
 */
export function post(url, data = {}) {
  return httpRequest(url, 'POST', data)
}

/**
 * PUT 请求
 */
export function put(url, data = {}) {
  return httpRequest(url, 'PUT', data)
}

/**
 * DELETE 请求
 */
export function delReq(url, params = {}) {
  const query =
    Object.keys(params).length > 0
      ? '?' +
        Object.keys(params)
          .map((k) => `${k}=${encodeURIComponent(params[k])}`)
          .join('&')
      : ''
  return httpRequest(url + query, 'DELETE')
}

// HTTP 方法已通过 export function 导出，此处不再重复导出
