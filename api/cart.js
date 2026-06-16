/**
 * 购物车相关 API
 */
import { apiCall, get, post, put, delReq as del } from './index'

export default {
  /**
   * 获取购物车列表
   */
  getCartList(merchantId) {
    return apiCall('cart-list', { merchantId }, {
      method: 'GET',
      url: '/cart/list'
    })
  },

  /**
   * 添加到购物车
   */
  addToCart(dishId, quantity = 1) {
    return apiCall('cart-add', { dishId, quantity }, {
      method: 'POST',
      url: '/cart/add'
    })
  },

  /**
   * 更新购物车商品数量
   */
  updateCartItem(dishId, quantity) {
    return apiCall('cart-update', { dishId, quantity }, {
      method: 'PUT',
      url: '/cart/update'
    })
  },

  /**
   * 从购物车删除
   */
  removeFromCart(dishId) {
    return apiCall('cart-remove', { dishId }, {
      method: 'DELETE',
      url: `/cart/remove/${dishId}`
    })
  },

  /**
   * 清空购物车
   */
  clearCart() {
    return apiCall('cart-clear', {}, {
      method: 'DELETE',
      url: '/cart/clear'
    })
  }
}
