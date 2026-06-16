/**
 * 通知相关 API
 */
import { apiCall, get, post } from './index'

export default {
  /**
   * 获取通知列表
   */
  getNotificationList(params = {}) {
    return apiCall('notification-list', params, {
      method: 'GET',
      url: '/notification/list'
    })
  },

  /**
   * 标记通知为已读
   */
  readNotification(notificationId) {
    return apiCall('notification-read', { notificationId }, {
      method: 'POST',
      url: `/notification/${notificationId}/read`
    })
  },

  /**
   * 获取未读通知数量
   */
  getUnreadCount() {
    return apiCall('notification-unread-count', {}, {
      method: 'GET',
      url: '/notification/unreadCount'
    })
  }
}
