import { createSSRApp } from 'vue'
import App from './App.vue'
import store from './store'

export function createApp() {
  const app = createSSRApp(App)
  app.use(store)

  // 全局混入：页面路由 + 导航栏高度
  app.mixin({
    data() {
      return { _navPad: 52 }
    },
    created() {
      const s = uni.getSystemInfoSync()
      const sh = s.statusBarHeight || 20
      // #ifdef H5
      this._navPad = sh + 32
      // #endif
      // #ifdef MP-WEIXIN
      try {
        const m = uni.getMenuButtonBoundingClientRect()
        this._navPad = m.top + m.height
      } catch (e) {
        this._navPad = sh + 44
      }
      // #endif
    },
    methods: {
      $navigateTo(url, params) {
        const query = params ? '?' + Object.keys(params).map((k) => encodeURIComponent(k) + '=' + encodeURIComponent(params[k])).join('&') : ''
        uni.navigateTo({ url: url + query })
      },
      $goBack(delta = 1) {
        const pages = getCurrentPages()
        if (pages.length > 1) { uni.navigateBack({ delta }) }
        else { uni.switchTab({ url: '/pages/index/index' }) }
      },
      $switchTab(url) { uni.switchTab({ url }) },
      $showToast(title, icon = 'none', duration = 2000) { uni.showToast({ title, icon, duration }) },
      $showLoading(title = '加载中...') { uni.showLoading({ title, mask: true }) },
      $hideLoading() { uni.hideLoading() },
      $showModal(title, content, showCancel = true) {
        return new Promise((resolve) => {
          uni.showModal({ title, content, showCancel, success: (res) => resolve(res.confirm), fail: () => resolve(false) })
        })
      }
    }
  })

  return { app }
}
