/**
 * 地址管理相关 API
 */
import { apiCall, get, post, put, delReq as del } from './index'

export default {
  /**
   * 获取地址列表
   */
  getAddressList() {
    return apiCall('address-list', {}, {
      method: 'GET',
      url: '/address/list'
    })
  },

  /**
   * 添加地址
   */
  createAddress(data) {
    return apiCall('address-create', data, {
      method: 'POST',
      url: '/address/create'
    })
  },

  /**
   * 更新地址
   */
  updateAddress(addressId, data) {
    return apiCall('address-update', { addressId, ...data }, {
      method: 'PUT',
      url: `/address/${addressId}`
    })
  },

  /**
   * 删除地址
   */
  deleteAddress(addressId) {
    return apiCall('address-delete', { addressId }, {
      method: 'DELETE',
      url: `/address/${addressId}`
    })
  },

  /**
   * 设为默认地址
   */
  setDefaultAddress(addressId) {
    return apiCall('address-set-default', { addressId }, {
      method: 'POST',
      url: `/address/${addressId}/default`
    })
  }
}
