<script>
export default {
  onLaunch() {
    // console.log('家庭菜单 App Launch')

    // #ifdef H5
    try {
      const sys = uni.getSystemInfoSync()
      const statusBarHeight = sys.statusBarHeight || 20
      const style = document.documentElement.style
      style.setProperty('--status-bar-height', statusBarHeight + 'px')
      style.setProperty('--nav-bar-height', '32px')
    } catch (e) {}
    // #endif

    // 检查登录状态
    const token = uni.getStorageSync('token')
    if (token) {
      this.$store.commit('SET_TOKEN', token)
      const userInfo = uni.getStorageSync('userInfo')
      if (userInfo) {
        this.$store.commit('SET_USER_INFO', userInfo)
      }
    }
  },
  onShow() {
    // console.log('家庭菜单 App Show')
  },
  onHide() {
    // console.log('家庭菜单 App Hide')
  }
}
</script>

<style lang="scss">
/* 全局样式 */
@import '@/uni.scss';

/* 全局 box-sizing + 溢出控制，防止任何元素撑破宽度 */
view, scroll-view, swiper, swiper-item, image, text, button, input, textarea, navigator {
  box-sizing: border-box;
  max-width: 100%;
}

/* 图片自适应 */
image {
  max-width: 100%;
  height: auto;
}

/* 全局页面级容器溢出控制 */
page {
  overflow-x: hidden;
  width: 100%;
}

page {
  background-color: #F5F6FA;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'PingFang SC',
    'Hiragino Sans GB', 'Microsoft YaHei', 'Helvetica Neue', Helvetica, Arial,
    sans-serif;
  font-size: 28rpx;
  color: #333333;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
  overflow-x: hidden;
  width: 100%;
  max-width: 100vw;
}

/* 全局通用类 */
.flex { display: flex; }
.flex-center { display: flex; align-items: center; justify-content: center; }
.flex-between { display: flex; align-items: center; justify-content: space-between; }
.flex-column { display: flex; flex-direction: column; }
.flex-wrap { flex-wrap: wrap; }
.flex-1 { flex: 1; }

.text-center { text-align: center; }
.text-left { text-align: left; }
.text-right { text-align: right; }

.text-primary { color: #FF6B35; }
.text-success { color: #07C160; }
.text-danger { color: #FA5151; }
.text-warning { color: #FFC300; }
.text-info { color: #10AEFF; }
.text-gray { color: #999999; }
.text-white { color: #FFFFFF; }

.text-sm { font-size: 24rpx; }
.text-md { font-size: 28rpx; }
.text-lg { font-size: 32rpx; }
.text-xl { font-size: 36rpx; }
.text-xxl { font-size: 40rpx; }

.font-bold { font-weight: bold; }

.mt-5 { margin-top: 10rpx; }
.mt-10 { margin-top: 20rpx; }
.mt-15 { margin-top: 30rpx; }
.mt-20 { margin-top: 40rpx; }
.mb-10 { margin-bottom: 20rpx; }
.mb-15 { margin-bottom: 30rpx; }
.mb-20 { margin-bottom: 40rpx; }
.ml-10 { margin-left: 20rpx; }
.mr-10 { margin-right: 20rpx; }

.p-10 { padding: 20rpx; }
.p-15 { padding: 30rpx; }
.p-20 { padding: 40rpx; }

.bg-white { background-color: #FFFFFF; }
.bg-primary { background-color: #FF6B35; }

.rounded { border-radius: 12rpx; }
.rounded-lg { border-radius: 24rpx; }
.rounded-circle { border-radius: 50%; }

.shadow { box-shadow: 0 2rpx 12rpx rgba(0, 0, 0, 0.08); }
.shadow-lg { box-shadow: 0 4rpx 24rpx rgba(0, 0, 0, 0.12); }

/* 安全区域 */
.safe-area-bottom {
  padding-bottom: env(safe-area-inset-bottom);
}

/* 通用按钮样式 */
.btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  height: 80rpx;
  padding: 0 32rpx;
  border-radius: 40rpx;
  font-size: 30rpx;
  font-weight: 500;
  border: none;
  outline: none;
  cursor: pointer;
  transition: all 0.3s;

  &-primary {
    background: linear-gradient(135deg, #FF6B35, #FF8F65);
    color: #FFFFFF;
    &:active { opacity: 0.85; transform: scale(0.98); }
  }

  &-success {
    background: linear-gradient(135deg, #07C160, #06AD56);
    color: #FFFFFF;
  }

  &-danger {
    background: linear-gradient(135deg, #FA5151, #E84040);
    color: #FFFFFF;
  }

  &-outline {
    background: transparent;
    color: #FF6B35;
    border: 2rpx solid #FF6B35;
    &:active { background: rgba(255, 107, 53, 0.05); }
  }

  &-ghost {
    background: rgba(255, 255, 255, 0.2);
    color: #FFFFFF;
  }

  &-block {
    display: flex;
    width: 100%;
  }

  &-sm {
    height: 60rpx;
    padding: 0 24rpx;
    font-size: 26rpx;
    border-radius: 30rpx;
  }

  &-lg {
    height: 96rpx;
    padding: 0 48rpx;
    font-size: 34rpx;
    border-radius: 48rpx;
  }

  &[disabled] {
    opacity: 0.5;
    pointer-events: none;
  }
}

/* 通用输入框 */
.input {
  width: 100%;
  height: 88rpx;
  padding: 0 24rpx;
  border: 2rpx solid #E8E8E8;
  border-radius: 16rpx;
  font-size: 28rpx;
  color: #333;
  background: #F8F9FB;
  transition: border-color 0.3s;
  box-sizing: border-box;

  &:focus {
    border-color: #FF6B35;
    background: #FFFFFF;
  }

  &::placeholder {
    color: #CCCCCC;
  }
}

/* 通用卡片 */
.card {
  background: #FFFFFF;
  border-radius: 20rpx;
  padding: 24rpx;
  margin: 20rpx;
  box-shadow: 0 2rpx 12rpx rgba(0, 0, 0, 0.04);
}

/* 分隔线 */
.divider {
  height: 1rpx;
  background: #F0F0F0;
  margin: 20rpx 0;
}

/* 价格样式 */
.price {
  color: #FF6B35;
  font-weight: 600;
  &::before {
    content: '¥';
    font-size: 0.7em;
  }
}

/* 标签 */
.tag {
  display: inline-flex;
  align-items: center;
  padding: 4rpx 16rpx;
  border-radius: 8rpx;
  font-size: 22rpx;
  font-weight: 500;

  &-primary {
    background: rgba(255, 107, 53, 0.1);
    color: #FF6B35;
  }
  &-success {
    background: rgba(7, 193, 96, 0.1);
    color: #07C160;
  }
  &-warning {
    background: rgba(255, 195, 0, 0.1);
    color: #D4A000;
  }
  &-danger {
    background: rgba(250, 81, 81, 0.1);
    color: #FA5151;
  }
}

/* 单行省略 */
.ellipsis {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

/* 两行省略 */
.ellipsis-2 {
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
  overflow: hidden;
}

/* 页面通用容器 */
.page-container {
  min-height: 100vh;
  padding-bottom: 120rpx;
  box-sizing: border-box;
}

/* 列表项通用样式 */
.list-item {
  display: flex;
  align-items: center;
  padding: 24rpx 30rpx;
  background: #FFFFFF;

  &-arrow::after {
    content: '›';
    color: #CCCCCC;
    font-size: 36rpx;
    margin-left: auto;
  }

  & + & {
    border-top: 1rpx solid #F5F5F5;
  }
}

/* 加载状态 */
.loading-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 60rpx 0;
  color: #999;

  .loading-icon {
    width: 48rpx;
    height: 48rpx;
    border: 4rpx solid #E8E8E8;
    border-top-color: #FF6B35;
    border-radius: 50%;
    animation: spin 0.8s linear infinite;
  }
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

/* 空状态 */
.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 120rpx 0;
  color: #999;

  .empty-icon {
    font-size: 100rpx;
    margin-bottom: 24rpx;
    opacity: 0.5;
  }

  .empty-text {
    font-size: 28rpx;
    color: #B0B0B0;
    margin-bottom: 30rpx;
  }
}
</style>
