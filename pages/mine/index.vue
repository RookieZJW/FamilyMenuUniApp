<template>
  <view class="mine-page">
    <!-- 自定义头部 -->
    <NavBar>
      <template #title>
        <text class="nav-title-text">我的</text>
      </template>
      <template #right>
        <view class="nav-notif-wrap" @tap="$navigateTo('/pages/notification/list')">
          <text class="nav-icon">🔔</text>
          <view class="bell-badge" v-if="unreadCount > 0">{{ unreadCount > 99 ? '99+' : unreadCount }}</view>
        </view>
      </template>
    </NavBar>

    <!-- 用户信息卡片 -->
    <view class="user-card">
      <view class="user-avatar">
        <text>{{ userNickname?.charAt(0) || '👤' }}</text>
      </view>
      <view class="user-info">
        <text class="user-name">{{ userNickname || '未设置昵称' }}</text>
        <text class="user-phone">{{ userPhone }}</text>
      </view>
      <text class="edit-btn" @tap="showEditProfile = true">编辑</text>
    </view>

    <!-- 统计信息 -->
    <view class="stats-row">
      <view class="stat-item" @tap="$switchTab('/pages/order/list')">
        <text class="stat-num">{{ stats.activeOrders }}</text>
        <text class="stat-label">进行中</text>
      </view>
      <view class="stat-item" @tap="$switchTab('/pages/order/list')">
        <text class="stat-num">{{ stats.completedOrders }}</text>
        <text class="stat-label">已完成</text>
      </view>
      <view class="stat-item" @tap="$navigateTo('/pages/notification/list')">
        <text class="stat-num">{{ unreadCount }}</text>
        <text class="stat-label">未读消息</text>
      </view>
    </view>

    <!-- 菜单列表 -->
    <view class="menu-card">
      <view class="menu-item" @tap="$navigateTo('/pages/address/list')">
        <text class="menu-icon">📍</text>
        <text class="menu-label">收货地址</text>
        <text class="menu-arrow">›</text>
      </view>
      <view class="menu-item" @tap="$navigateTo('/pages/notification/list')">
        <text class="menu-icon">🔔</text>
        <text class="menu-label">消息通知</text>
        <view class="menu-badge" v-if="unreadCount > 0">{{ unreadCount }}</view>
        <text class="menu-arrow">›</text>
      </view>
      <view class="menu-item" @tap="$switchTab('/pages/family/index')">
        <text class="menu-icon">👨‍👩‍👧‍👦</text>
        <text class="menu-label">家庭管理</text>
        <text class="menu-arrow">›</text>
      </view>
      <view class="menu-item" @tap="contactSupport">
        <text class="menu-icon">💬</text>
        <text class="menu-label">联系客服</text>
        <text class="menu-arrow">›</text>
      </view>
      <view class="menu-item" @tap="showAbout">
        <text class="menu-icon">ℹ️</text>
        <text class="menu-label">关于我们</text>
        <text class="menu-arrow">›</text>
      </view>
    </view>

    <!-- 退出登录 -->
    <view class="logout-section">
      <button class="btn btn-danger btn-block" @tap="handleLogout">退出登录</button>
    </view>

    <!-- 编辑资料弹窗 -->
    <view class="modal-mask" v-if="showEditProfile" @tap="showEditProfile = false">
      <view class="modal-card" @tap.stop>
        <text class="modal-title">编辑资料</text>
        <view class="form-group">
          <text class="form-label">昵称</text>
          <input class="form-input" v-model="editForm.nickname" placeholder="请输入昵称" />
        </view>
        <view class="form-group">
          <text class="form-label">手机号</text>
          <input class="form-input" v-model="editForm.phone" placeholder="请输入手机号" disabled />
        </view>
        <view class="modal-btns">
          <button class="btn btn-outline" @tap="showEditProfile = false">取消</button>
          <button class="btn btn-primary" @tap="saveProfile">保存</button>
        </view>
      </view>
    </view>
  </view>
</template>

<script>
import { mapGetters, mapState, mapActions } from 'vuex'
import NavBar from '@/components/NavBar.vue'
import userApi from '@/api/user.js'
import orderApi from '@/api/order.js'

export default {
  components: { NavBar },
  data() {
    return {
      stats: {
        activeOrders: 0,
        completedOrders: 0
      },
      showEditProfile: false,
      editForm: {
        nickname: '',
        phone: ''
      }
    }
  },
  computed: {
    ...mapGetters(['userNickname', 'userPhone']),
    ...mapState(['unreadCount'])
  },
  onShow() {
    if (!this.$store.getters.isLogin) {
      uni.reLaunch({ url: '/pages/login/login' })
      return
    }
    this.loadStats()
    this.$store.dispatch('fetchUnreadCount')
  },
  methods: {
    ...mapActions(['logout']),
    async loadStats() {
      try {
        // 加载进行中订单
        const activeRes = await orderApi.getOrderList({ pageSize: 1, status: '' })
        if (activeRes.code === 0) {
          const all = activeRes.data.list || []
          this.stats.activeOrders = all.filter((o) => [1, 2, 3, 4, 5, 6].includes(o.status)).length
          this.stats.completedOrders = all.filter((o) => o.status === 7).length
        }
      } catch (e) { /* ignore */ }
    },
    async saveProfile() {
      try {
        const res = await userApi.updateUserInfo({
          nickname: this.editForm.nickname
        })
        if (res.code === 0) {
          this.$store.commit('UPDATE_USER_INFO', { nickname: this.editForm.nickname })
          this.showEditProfile = false
          this.$showToast('保存成功')
        }
      } catch (e) {
        this.$showToast('保存失败')
      }
    },
    contactSupport() {
      uni.makePhoneCall({ phoneNumber: '13800138000' }).catch(() => {})
    },
    showAbout() {
      uni.showModal({
        title: '关于家庭菜单',
        content: '家庭菜单 v1.0.0\n一站式家庭餐饮服务平台\n\n提供食材配送、成品菜配送、上门做菜三大服务，支持家庭共享点餐和家长代付功能。',
        showCancel: false
      })
    },
    async handleLogout() {
      const confirm = await this.$showModal('退出登录', '确定要退出登录吗？')
      if (confirm) {
        await this.logout()
      }
    }
  }
}
</script>

<style lang="scss" scoped>
.mine-page {
  min-height: 100vh;
  background: #F5F6FA;
  padding-top: 0;
  padding-bottom: calc(100rpx + env(safe-area-inset-bottom, 0px));
}

.nav-title-text { font-size: 28rpx; font-weight: 600; }

.nav-notif-wrap {
  position: relative;
  display: flex;
  align-items: center;
}

.nav-icon { font-size: 36rpx; }

.bell-badge {
  position: absolute;
  top: -6rpx;
  right: -8rpx;
  min-width: 28rpx;
  height: 28rpx;
  background: #FA5151;
  color: #FFF;
  font-size: 16rpx;
  border-radius: 14rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0 5rpx;
  border: 2rpx solid #FFF;
  z-index: 10;
}

.user-card {
  display: flex;
  align-items: center;
  background: linear-gradient(135deg, #FF6B35, #FF8F65);
  margin: 16rpx 20rpx;
  padding: 36rpx 30rpx;
  border-radius: 24rpx;
  color: #FFF;
}

.user-avatar {
  width: 88rpx;
  height: 88rpx;
  border-radius: 50%;
  background: rgba(255,255,255,0.25);
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 20rpx;
  text { font-size: 40rpx; }
}

.user-info { flex: 1; }
.user-name { font-size: 36rpx; font-weight: 700; display: block; margin-bottom: 6rpx; }
.user-phone { font-size: 26rpx; opacity: 0.85; }

.edit-btn {
  font-size: 26rpx;
  padding: 10rpx 24rpx;
  background: rgba(255,255,255,0.2);
  border-radius: 24rpx;
}

.stats-row {
  display: flex;
  margin: 0 20rpx 16rpx;
  background: #FFF;
  border-radius: 16rpx;
  padding: 24rpx 0;
}

.stat-item {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;

  & + .stat-item { border-left: 1rpx solid #F0F0F0; }
}

.stat-num { font-size: 40rpx; font-weight: 700; color: #FF6B35; margin-bottom: 6rpx; }
.stat-label { font-size: 24rpx; color: #999; }

.menu-card {
  margin: 0 20rpx;
  background: #FFF;
  border-radius: 20rpx;
  overflow: hidden;
}

.menu-item {
  display: flex;
  align-items: center;
  padding: 28rpx 24rpx;

  & + .menu-item { border-top: 1rpx solid #F5F5F5; }

  &:active { background: #FAFAFA; }
}

.menu-icon { font-size: 36rpx; margin-right: 16rpx; }
.menu-label { flex: 1; font-size: 30rpx; color: #333; }
.menu-badge {
  min-width: 36rpx;
  height: 36rpx;
  background: #FA5151;
  color: #FFF;
  font-size: 22rpx;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 8rpx;
}
.menu-arrow { font-size: 36rpx; color: #CCC; }

.logout-section {
  padding: 60rpx 20rpx;
}

/* Modal */
.modal-mask {
  position: fixed;
  inset: 0;
  background: rgba(0,0,0,0.4);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.modal-card {
  width: 600rpx;
  background: #FFF;
  border-radius: 24rpx;
  padding: 40rpx 30rpx;
}

.modal-title {
  font-size: 34rpx;
  font-weight: 700;
  text-align: center;
  display: block;
  margin-bottom: 30rpx;
}

.form-group { margin-bottom: 20rpx; }
.form-label { font-size: 26rpx; color: #666; display: block; margin-bottom: 10rpx; }
.form-input {
  width: 100%;
  height: 88rpx;
  border: 2rpx solid #E8E8E8;
  border-radius: 16rpx;
  padding: 0 20rpx;
  font-size: 30rpx;
  box-sizing: border-box;
  background: #F8F9FB;
}

.modal-btns {
  display: flex;
  gap: 16rpx;
  margin-top: 10rpx;
  button { flex: 1; }
}
</style>
