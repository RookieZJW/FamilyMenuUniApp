/**
 * 订单相关 API
 */
import { apiCall, get, post, put } from './index'

export default {
  /**
   * 创建订单
   */
  createOrder(data) {
    return apiCall('order-create', data, {
      method: 'POST',
      url: '/order/create'
    })
  },

  /**
   * 获取订单列表
   */
  getOrderList(params = {}) {
    return apiCall('order-list', params, {
      method: 'GET',
      url: '/order/list'
    })
  },

  /**
   * 获取订单详情
   */
  getOrderDetail(orderId) {
    return apiCall('order-detail', { orderId }, {
      method: 'GET',
      url: `/order/${orderId}`
    })
  },

  /**
   * 更新订单状态
   */
  updateOrderStatus(orderId, status) {
    return apiCall('order-update-status', { orderId, status }, {
      method: 'PUT',
      url: `/order/${orderId}/status`
    })
  },

  /**
   * 取消订单
   */
  cancelOrder(orderId) {
    return this.updateOrderStatus(orderId, 8)
  },

  /**
   * 确认收货
   */
  confirmOrder(orderId) {
    return this.updateOrderStatus(orderId, 7)
  },

  /**
   * 支付订单
   */
  payOrder(orderId) {
    return apiCall('order-pay', { orderId }, {
      method: 'POST',
      url: '/payment/pay'
    })
  },

  /**
   * 申请家长代付
   */
  requestApproval(orderId) {
    return apiCall('order-request-approval', { orderId }, {
      method: 'POST',
      url: '/payment/requestApproval'
    })
  },

  /**
   * 获取家庭订单（共享订单）
   */
  getFamilyOrders(params = {}) {
    return apiCall('family-orders', params, {
      method: 'GET',
      url: '/family/orders'
    })
  }
}
