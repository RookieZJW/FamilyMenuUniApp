/**
 * 商家/菜品相关 API
 */
import { apiCall, get } from './index'

export default {
  /**
   * 获取商家列表
   */
  getMerchantList(params = {}) {
    return apiCall('merchant-list', params, {
      method: 'GET',
      url: '/merchant/list'
    })
  },

  /**
   * 获取商家详情（含菜品和分类）
   */
  getMerchantDetail(merchantId) {
    return apiCall('merchant-detail', { merchantId }, {
      method: 'GET',
      url: `/merchant/${merchantId}`
    })
  },

  /**
   * 获取菜品列表
   */
  getDishList(params = {}) {
    return apiCall('dish-list', params, {
      method: 'GET',
      url: '/dish/list'
    })
  },

  /**
   * 搜索商家和菜品
   */
  search(keyword) {
    return apiCall('search', { keyword }, {
      method: 'GET',
      url: '/search'
    })
  },

  /**
   * 获取首页数据
   */
  getHomeData() {
    return apiCall('home-data', {}, {
      method: 'GET',
      url: '/home/data'
    })
  },

  /**
   * 获取商家评价
   */
  getMerchantReviews(merchantId, params = {}) {
    return apiCall('review-merchant', { merchantId, ...params }, {
      method: 'GET',
      url: `/review/merchant/${merchantId}`
    })
  }
}
