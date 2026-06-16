<template>
  <view class="login-page">
    <!-- 导航栏 -->
    <NavBar title="登录" :transparent="true" />

    <!-- 登录头部 -->
    <view class="login-header">
      <view class="login-bg"></view>
      <view class="login-logo-wrap">
        <text class="login-logo">🍽️</text>
        <text class="login-title">家庭菜单</text>
        <text class="login-subtitle">一站式家庭餐饮服务平台</text>
      </view>
    </view>

    <!-- 登录表单 -->
    <view class="login-card">
      <!-- Tab 切换 -->
      <view class="login-tabs">
        <view
          class="login-tab"
          :class="{ active: activeTab === 'login' }"
          @tap="activeTab = 'login'"
        >登录</view>
        <view
          class="login-tab"
          :class="{ active: activeTab === 'register' }"
          @tap="activeTab = 'register'"
        >注册</view>
      </view>

      <!-- 登录表单 -->
      <view class="form" v-if="activeTab === 'login'">
        <view class="form-item">
          <view class="form-icon">📱</view>
          <input
            class="form-input"
            v-model="loginForm.phone"
            type="number"
            placeholder="请输入手机号"
            maxlength="11"
            @input="loginForm.phone = loginForm.phone.slice(0, 11)"
          />
        </view>
        <view class="form-item">
          <view class="form-icon">🔒</view>
          <input
            class="form-input"
            v-model="loginForm.password"
            type="password"
            placeholder="请输入密码（至少6位）"
            maxlength="20"
          />
        </view>
        <button class="btn btn-primary btn-block btn-lg" @tap="handleLogin" :disabled="loading">
          {{ loading ? '登录中...' : '登录' }}
        </button>
      </view>

      <!-- 注册表单 -->
      <view class="form" v-if="activeTab === 'register'">
        <view class="form-item">
          <view class="form-icon">👤</view>
          <input
            class="form-input"
            v-model="registerForm.nickname"
            type="text"
            placeholder="请输入昵称"
            maxlength="20"
          />
        </view>
        <view class="form-item">
          <view class="form-icon">📱</view>
          <input
            class="form-input"
            v-model="registerForm.phone"
            type="number"
            placeholder="请输入手机号"
            maxlength="11"
            @input="registerForm.phone = registerForm.phone.slice(0, 11)"
          />
        </view>
        <view class="form-item">
          <view class="form-icon">🔒</view>
          <input
            class="form-input"
            v-model="registerForm.password"
            type="password"
            placeholder="请输入密码（至少6位）"
            maxlength="20"
          />
        </view>
        <button
          class="btn btn-primary btn-block btn-lg"
          @tap="handleRegister"
          :disabled="loading"
        >
          {{ loading ? '注册中...' : '注册' }}
        </button>
      </view>

      <!-- 演示账号提示 -->
      <view class="demo-tip">
        <text>💡 演示账号：13800138000 / 123456</text>
      </view>
    </view>

    <!-- 协议 -->
    <view class="agreement">
      <text>登录即表示同意《用户服务协议》和《隐私政策》</text>
    </view>
  </view>
</template>

<script>
import { mapActions, mapGetters } from 'vuex'
import NavBar from '@/components/NavBar.vue'
import { isValidPhone } from '@/utils/index.js'

export default {
  components: { NavBar },
  data() {
    return {
      activeTab: 'login',
      loading: false,
      loginForm: {
        phone: '13800138000',
        password: '123456'
      },
      registerForm: {
        nickname: '',
        phone: '',
        password: ''
      }
    }
  },
  methods: {
    ...mapActions(['login', 'register']),

    // 登录
    async handleLogin() {
      const { phone, password } = this.loginForm
      if (!phone) return this.$showToast('请输入手机号')
      if (!isValidPhone(phone)) return this.$showToast('请输入正确的手机号')
      if (!password) return this.$showToast('请输入密码')
      if (password.length < 6) return this.$showToast('密码至少6位')

      this.loading = true
      const result = await this.login({ phone, password })
      this.loading = false

      if (result.success) {
        // 延迟跳转显示欢迎
        setTimeout(() => {
          uni.switchTab({ url: '/pages/index/index' })
        }, 300)
      }
    },

    // 注册
    async handleRegister() {
      const { nickname, phone, password } = this.registerForm
      if (!nickname || !nickname.trim()) return this.$showToast('请输入昵称')
      if (!phone) return this.$showToast('请输入手机号')
      if (!isValidPhone(phone)) return this.$showToast('请输入正确的手机号')
      if (!password) return this.$showToast('请输入密码')
      if (password.length < 6) return this.$showToast('密码至少6位')

      this.loading = true
      const result = await this.register({
        phone,
        password,
        nickname: nickname.trim()
      })
      this.loading = false

      if (result.success) {
        setTimeout(() => {
          uni.switchTab({ url: '/pages/index/index' })
        }, 300)
      }
    }
  }
}
</script>

<style lang="scss" scoped>
.login-page {
  min-height: 100vh;
  background: #F5F6FA;
  position: relative;
  padding-top: 0;
}

.login-header {
  position: relative;
  padding-top: 160rpx;
  padding-bottom: 60rpx;
  overflow: hidden;
}

.login-bg {
  position: absolute;
  top: -60%;
  left: -30%;
  width: 160%;
  height: 140%;
  background: linear-gradient(160deg, #FF6B35 0%, #FF8F65 40%, #FFB088 100%);
  border-radius: 0 0 50% 50%;
  transform: rotate(-5deg);
}

.login-logo-wrap {
  position: relative;
  z-index: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
}

.login-logo {
  font-size: 100rpx;
  margin-bottom: 20rpx;
  filter: drop-shadow(0 8rpx 16rpx rgba(0, 0, 0, 0.15));
}

.login-title {
  font-size: 44rpx;
  font-weight: 700;
  color: #FFFFFF;
  margin-bottom: 12rpx;
  text-shadow: 0 2rpx 4rpx rgba(0, 0, 0, 0.1);
}

.login-subtitle {
  font-size: 26rpx;
  color: rgba(255, 255, 255, 0.85);
}

.login-card {
  background: #FFFFFF;
  border-radius: 32rpx;
  margin: -20rpx 30rpx 0;
  padding: 40rpx 30rpx 30rpx;
  box-shadow: 0 8rpx 40rpx rgba(0, 0, 0, 0.1);
  position: relative;
  z-index: 2;
}

.login-tabs {
  display: flex;
  margin-bottom: 40rpx;
  border-bottom: 2rpx solid #F0F0F0;
}

.login-tab {
  flex: 1;
  text-align: center;
  padding: 0 0 20rpx;
  font-size: 32rpx;
  color: #999;
  position: relative;
  transition: all 0.3s;

  &.active {
    color: #FF6B35;
    font-weight: 700;

    &::after {
      content: '';
      position: absolute;
      bottom: -2rpx;
      left: 50%;
      transform: translateX(-50%);
      width: 60rpx;
      height: 6rpx;
      background: #FF6B35;
      border-radius: 3rpx;
    }
  }
}

.form {
  display: flex;
  flex-direction: column;
  gap: 24rpx;
}

.form-item {
  display: flex;
  align-items: center;
  background: #F8F9FB;
  border-radius: 20rpx;
  padding: 0 24rpx;
  height: 100rpx;
  border: 2rpx solid transparent;
  transition: border-color 0.3s;

  &:focus-within {
    border-color: #FF6B35;
    background: #FFFFFF;
  }
}

.form-icon {
  font-size: 36rpx;
  margin-right: 16rpx;
  flex-shrink: 0;
}

.form-input {
  flex: 1;
  height: 100%;
  font-size: 30rpx;
  color: #333;
  border: none;
  outline: none;
  background: transparent;

  &::placeholder {
    color: #CCC;
  }
}

.btn-lg {
  height: 96rpx;
  border-radius: 48rpx;
  margin-top: 10rpx;
  font-size: 34rpx;
}

.demo-tip {
  text-align: center;
  margin-top: 30rpx;
  padding: 16rpx;
  background: rgba(255, 107, 53, 0.05);
  border-radius: 12rpx;
  font-size: 24rpx;
  color: #B0B0B0;
}

.agreement {
  text-align: center;
  padding: 40rpx;
  font-size: 22rpx;
  color: #CCC;
}
</style>
