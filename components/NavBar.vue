<template>
  <view class="custom-navbar">
    <view class="status-bar" :style="{ height: statusBarHeight + 'px' }"></view>
    <view class="nav-body" :style="navBodyStyle">
      <view class="nav-left" @tap="handleBack" v-if="showBack">
        <text class="nav-back-icon">‹</text>
      </view>
      <view class="nav-left" v-else-if="$slots.left">
        <slot name="left"></slot>
      </view>
      <view class="nav-left" v-else></view>

      <view class="nav-title">
        <slot name="title">
          <text class="nav-title-text">{{ title }}</text>
        </slot>
      </view>

      <view class="nav-right" v-if="$slots.right">
        <slot name="right"></slot>
      </view>
      <view class="nav-right nav-right-empty" v-else></view>
    </view>
  </view>
  <!-- 占位块：把页面内容顶到导航栏下方 -->
  <view :style="{ height: (statusBarHeight + navHeight) + 'px' }"></view>
</template>

<script>
export default {
  name: 'NavBar',
  props: {
    title: { type: String, default: '' },
    showBack: { type: Boolean, default: false },
    bgColor: { type: String, default: '#FF6B35' }
  },
  data() {
    return {
      statusBarHeight: 20,
      navHeight: 32
    }
  },
  computed: {
    navBodyStyle() {
      return {
        background: 'linear-gradient(135deg, #FF6B35 0%, #FF8A5C 100%)',
        height: this.navHeight + 'px'
      }
    }
  },
  mounted() {
    const sys = uni.getSystemInfoSync()
    this.statusBarHeight = sys.statusBarHeight || 20
    // #ifdef H5
    this.navHeight = 32
    // #endif
    // #ifdef MP-WEIXIN
    const menu = uni.getMenuButtonBoundingClientRect()
    // 对齐胶囊按钮底部：胶囊底部 - 状态栏高度
    this.navHeight = menu.top + menu.height - this.statusBarHeight
    // #endif

    // #ifdef H5
    try {
      const style = document.documentElement.style
      style.setProperty('--status-bar-height', this.statusBarHeight + 'px')
      style.setProperty('--nav-bar-height', this.navHeight + 'px')
    } catch (e) {}
    // #endif
    if (this.$store) { this.$store.commit('SET_NAV_HEIGHT', { statusBarHeight: this.statusBarHeight, navBarHeight: this.navHeight }) }
  },
  methods: {
    handleBack() {
      const pages = getCurrentPages()
      if (pages.length > 1) {
        uni.navigateBack()
      } else {
        uni.switchTab({ url: '/pages/index/index' })
      }
    }
  }
}
</script>

<style lang="scss" scoped>
.custom-navbar {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  z-index: 999;
  max-width: 450px;
  margin: 0 auto;
  box-shadow: 0 2rpx 10rpx rgba(255, 107, 53, 0.2);
}

.status-bar {
  width: 100%;
  background: linear-gradient(135deg, #FF6B35 0%, #FF8A5C 100%);
}

.nav-body {
  display: flex;
  align-items: center;
  padding: 0 16rpx;
  color: #fff;
}

.nav-left {
  width: 56rpx;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.nav-back-icon {
  font-size: 40rpx;
  font-weight: 300;
  color: #fff;
  line-height: 1;
}

.nav-title {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
}

.nav-title-text {
  font-size: 28rpx;
  font-weight: 600;
  color: #fff;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.nav-right {
  height: 100%;
  display: flex;
  align-items: center;
  flex-shrink: 0;
}

/* 无右侧内容时：占位保持标题居中 */
.nav-right-empty {
  width: 56rpx;
  justify-content: center;
}
</style>
