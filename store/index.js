import { createStore } from 'vuex'

const store = createStore({
  state: {
    // 用户 Token
    token: '',
    // 用户信息
    userInfo: null,
    // 当前家庭ID
    currentFamilyId: null,
    // 当前家庭成员角色
    familyRole: '',
    // 购物车数量
    cartCount: 0,
    // 未读通知数
    unreadCount: 0,
    // 导航栏总高度（状态栏+导航栏，px），默认H5值
    navTotalHeight: 52,
    // 状态栏高度
    statusBarHeight: 20,
    // 是否已初始化
    isInitialized: false
  },

  getters: {
    // 是否已登录
    isLogin: (state) => !!state.token,
    // 用户ID
    userId: (state) => state.userInfo?._id || state.userInfo?.id || '',
    // 手机号
    userPhone: (state) => state.userInfo?.phone || '',
    // 昵称
    userNickname: (state) => state.userInfo?.nickname || '未设置',
    // 头像
    userAvatar: (state) => state.userInfo?.avatar || '',
    // 当前家庭ID
    familyId: (state) => state.currentFamilyId || state.userInfo?.current_family_id || '',
    // 是否是家长
    isParent: (state) => state.familyRole === 'parent',
    // 导航栏总高度（用于页面 padding-top）
    navPaddingTop: (state) => state.navTotalHeight,
    // 是否是孩子
    isChild: (state) => state.familyRole === 'child'
  },

  mutations: {
    // 设置 Token
    SET_TOKEN(state, token) {
      state.token = token
      uni.setStorageSync('token', token)
    },
    // 清除 Token
    CLEAR_TOKEN(state) {
      state.token = ''
      uni.removeStorageSync('token')
    },
    // 设置用户信息
    SET_USER_INFO(state, info) {
      state.userInfo = info
      uni.setStorageSync('userInfo', info)
    },
    // 清除用户信息
    CLEAR_USER_INFO(state) {
      state.userInfo = null
      uni.removeStorageSync('userInfo')
    },
    // 设置购物车数量
    SET_CART_COUNT(state, count) {
      state.cartCount = count
    },
    // 设置未读通知数
    SET_UNREAD_COUNT(state, count) {
      state.unreadCount = count
    },
    // 设置当前家庭
    SET_CURRENT_FAMILY(state, { familyId, role }) {
      state.currentFamilyId = familyId
      state.familyRole = role
    },
    // 设置导航栏高度
    SET_NAV_HEIGHT(state, { statusBarHeight, navBarHeight }) {
      state.statusBarHeight = statusBarHeight
      state.navTotalHeight = statusBarHeight + navBarHeight
    },
    // 设置初始化状态
    SET_INITIALIZED(state, val) {
      state.isInitialized = val
    },
    // 更新用户信息部分字段
    UPDATE_USER_INFO(state, updates) {
      if (state.userInfo) {
        Object.assign(state.userInfo, updates)
        uni.setStorageSync('userInfo', state.userInfo)
      }
    }
  },

  actions: {
    // 登录
    async login({ commit }, { phone, password }) {
      uni.showLoading({ title: '登录中...', mask: true })
      try {
        const token = uni.getStorageSync('token') || ''
        const result = await uniCloud.callFunction({
          name: 'family-menu-api',
          data: { action: 'user-login', data: { phone, password }, token }
        })
        uni.hideLoading()
        if (result.result.code === 0) {
          const { token: newToken, userInfo } = result.result.data
          commit('SET_TOKEN', newToken)
          commit('SET_USER_INFO', userInfo)
          commit('SET_INITIALIZED', true)
          uni.showToast({ title: '登录成功', icon: 'success' })
          return { success: true }
        } else {
          uni.showToast({ title: result.result.message || '登录失败', icon: 'none' })
          return { success: false, message: result.result.message }
        }
      } catch (e) {
        uni.hideLoading()
        console.error('登录失败详情:', JSON.stringify(e))
        const errMsg = e.message || '未知错误'
        uni.showToast({ title: '登录失败: ' + errMsg, icon: 'none', duration: 4000 })
        return { success: false, message: errMsg }
      }
    },

    // 注册
    async register({ commit }, { phone, password, nickname }) {
      uni.showLoading({ title: '注册中...', mask: true })
      try {
        const token = uni.getStorageSync('token') || ''
        const result = await uniCloud.callFunction({
          name: 'family-menu-api',
          data: { action: 'user-register', data: { phone, password, nickname }, token }
        })
        uni.hideLoading()
        if (result.result.code === 0) {
          const { token: newToken, userInfo } = result.result.data
          commit('SET_TOKEN', newToken)
          commit('SET_USER_INFO', userInfo)
          commit('SET_INITIALIZED', true)
          uni.showToast({ title: '注册成功', icon: 'success' })
          return { success: true }
        } else {
          uni.showToast({ title: result.result.message || '注册失败', icon: 'none' })
          return { success: false, message: result.result.message }
        }
      } catch (e) {
        uni.hideLoading()
        console.error('注册失败详情:', JSON.stringify(e))
        const errMsg = e.message || '未知错误'
        uni.showToast({ title: '注册失败: ' + errMsg, icon: 'none', duration: 4000 })
        return { success: false, message: errMsg }
      }
    },

    // 退出登录
    async logout({ commit }) {
      commit('CLEAR_TOKEN')
      commit('CLEAR_USER_INFO')
      commit('SET_CART_COUNT', 0)
      commit('SET_UNREAD_COUNT', 0)
      commit('SET_CURRENT_FAMILY', { familyId: null, role: '' })
      commit('SET_INITIALIZED', false)
      uni.clearStorageSync()
      uni.reLaunch({ url: '/pages/login/login' })
    },

    // 获取购物车数量
    async fetchCartCount({ commit }) {
      try {
        const token = uni.getStorageSync('token') || ''
        const result = await uniCloud.callFunction({
          name: 'family-menu-api',
          data: { action: 'cart-list', data: {}, token }
        })
        if (result.result.code === 0) {
          const count = (result.result.data || []).reduce((sum, item) => sum + item.quantity, 0)
          commit('SET_CART_COUNT', count)
        }
      } catch (e) {
        // 静默失败
      }
    },

    // 获取未读通知数
    async fetchUnreadCount({ commit }) {
      try {
        const token = uni.getStorageSync('token') || ''
        const result = await uniCloud.callFunction({
          name: 'family-menu-api',
          data: { action: 'notification-unread-count', data: {}, token }
        })
        if (result.result.code === 0) {
          commit('SET_UNREAD_COUNT', result.result.data.count)
        }
      } catch (e) {
        // 静默失败
      }
    }
  }
})

export default store
