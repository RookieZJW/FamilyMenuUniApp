/**
 * 家庭管理相关 API
 */
import { apiCall, get, post, put, delReq as del } from './index'

export default {
  /**
   * 创建家庭
   */
  createFamily(name) {
    return apiCall('family-create', { name }, {
      method: 'POST',
      url: '/family/create'
    })
  },

  /**
   * 生成邀请码
   */
  generateInviteCode(familyId) {
    return apiCall('family-generate-invite', { familyId }, {
      method: 'POST',
      url: '/family/generateInviteCode'
    })
  },

  /**
   * 通过邀请码加入家庭
   */
  joinFamily(inviteCode) {
    return apiCall('family-join', { inviteCode }, {
      method: 'POST',
      url: '/family/join'
    })
  },

  /**
   * 获取家庭信息
   */
  getFamilyInfo(familyId) {
    return apiCall('family-info', { familyId }, {
      method: 'GET',
      url: '/family/info'
    })
  },

  /**
   * 获取家庭成员列表
   */
  getFamilyMembers(familyId) {
    return apiCall('family-members', { familyId }, {
      method: 'GET',
      url: '/family/members'
    })
  },

  /**
   * 获取用户的家庭列表
   */
  getMyFamilies() {
    return apiCall('family-my', {}, {
      method: 'GET',
      url: '/family/myFamilies'
    })
  },

  /**
   * 切换当前家庭
   */
  switchFamily(familyId) {
    return apiCall('family-switch', { familyId }, {
      method: 'POST',
      url: '/family/switch'
    })
  },

  /**
   * 设置成员角色
   */
  setMemberRole(familyId, memberUserId, role) {
    return apiCall('family-set-role', { familyId, memberUserId, role }, {
      method: 'PUT',
      url: `/family/member/${memberUserId}/role`
    })
  },

  /**
   * 移除家庭成员
   */
  removeMember(familyId, memberUserId) {
    return apiCall('family-remove-member', { familyId, memberUserId }, {
      method: 'DELETE',
      url: `/family/member/${memberUserId}`
    })
  },

  /**
   * 家庭仪表盘：一次请求获取家庭信息 + 成员 + 订单
   */
  getFamilyDashboard(familyId) {
    return apiCall('family-dashboard', { familyId }, {
      method: 'GET',
      url: '/family/dashboard'
    })
  }
}
