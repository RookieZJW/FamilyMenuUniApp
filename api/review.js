/**
 * 评价相关 API
 */
import { apiCall, get, post } from './index'

export default {
  /**
   * 创建评价
   */
  createReview(data) {
    return apiCall('review-create', data, {
      method: 'POST',
      url: '/review/create'
    })
  },

  /**
   * 获取商家评价列表
   */
  getMerchantReviews(merchantId, params = {}) {
    return apiCall('review-merchant-list', { merchantId, ...params }, {
      method: 'GET',
      url: `/review/merchant/${merchantId}`
    })
  },

  /**
   * 获取订单评价
   */
  getOrderReview(orderId) {
    return apiCall('review-order', { orderId }, {
      method: 'GET',
      url: `/review/order/${orderId}`
    })
  }
}
