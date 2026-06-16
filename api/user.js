/**
 * 用户相关 API
 */
import { apiCall, get, post, put } from './index'

export default {
  /**
   * 用户登录
   */
  login(phone, password) {
    return apiCall('user-login', { phone, password }, {
      method: 'POST',
      url: '/user/login'
    })
  },

  /**
   * 用户注册
   */
  register(phone, password, nickname) {
    return apiCall('user-register', { phone, password, nickname }, {
      method: 'POST',
      url: '/user/register'
    })
  },

  /**
   * 获取当前用户信息
   */
  getUserInfo() {
    return apiCall('user-info', {}, {
      method: 'GET',
      url: '/user/info'
    })
  },

  /**
   * 更新用户信息
   */
  updateUserInfo(data) {
    return apiCall('user-update', data, {
      method: 'PUT',
      url: '/user/update'
    })
  },

  /**
   * 手机号验证码登录（预留）
   */
  loginBySms(phone, code) {
    return apiCall('user-login-sms', { phone, code }, {
      method: 'POST',
      url: '/user/login/sms'
    })
  },

  /**
   * 发送验证码（预留）
   */
  sendSmsCode(phone) {
    return apiCall('user-send-sms', { phone }, {
      method: 'POST',
      url: '/user/sendSms'
    })
  }
}
