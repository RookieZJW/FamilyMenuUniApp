<template>
  <view class="search-page">
    <NavBar title="搜索" :showBack="true" />

    <!-- 搜索栏 -->
    <view class="search-bar-fixed">
      <view class="search-input-wrap">
        <text class="search-icon">🔍</text>
        <input
          class="search-input"
          v-model="keyword"
          placeholder="搜索商家或菜品..."
          focus
          @confirm="doSearch"
        />
        <text class="search-clear" v-if="keyword" @tap="keyword = ''; doSearch()">✕</text>
      </view>
      <text class="search-btn" @tap="doSearch">搜索</text>
    </view>

    <!-- 搜索结果 -->
    <view class="search-results" v-if="hasSearched">
      <!-- 商家结果 -->
      <view class="result-section" v-if="merchants.length > 0">
        <text class="result-title">🏪 商家 ({{ merchants.length }})</text>
        <MerchantCard
          v-for="m in merchants"
          :key="m._id"
          :merchant="m"
          @click="$navigateTo('/pages/merchant/detail', { id: m._id })"
        />
      </view>

      <!-- 菜品结果 -->
      <view class="result-section" v-if="dishes.length > 0">
        <text class="result-title">🍽️ 菜品 ({{ dishes.length }})</text>
        <view class="dish-result-list">
          <view
            class="dish-result-item"
            v-for="d in dishes"
            :key="d._id"
            @tap="$navigateTo('/pages/merchant/detail', { id: d.merchant_id })"
          >
            <text class="dish-emoji">🍽️</text>
            <view class="dish-info">
              <text class="dish-name ellipsis">{{ d.name }}</text>
              <text class="dish-desc ellipsis" v-if="d.description">{{ d.description }}</text>
            </view>
            <text class="dish-price price">{{ d.price }}</text>
          </view>
        </view>
      </view>

      <Empty
        icon="🔍"
        text="未找到相关结果"
        subText="试试其他关键词"
        v-if="merchants.length === 0 && dishes.length === 0 && !loading"
      />
    </view>

    <!-- 搜索历史 -->
    <view class="search-history" v-else>
      <view class="history-header" v-if="history.length > 0">
        <text class="history-title">搜索历史</text>
        <text class="history-clear" @tap="clearHistory">清除</text>
      </view>
      <view class="history-tags">
        <view
          class="history-tag"
          v-for="(h, idx) in history"
          :key="idx"
          @tap="keyword = h; doSearch()"
        >
          {{ h }}
        </view>
      </view>

      <!-- 热门搜索 -->
      <view class="hot-section">
        <text class="hot-title">🔥 热门搜索</text>
        <view class="hot-tags">
          <view class="hot-tag" v-for="hot in hotKeywords" :key="hot" @tap="keyword = hot; doSearch()">
            {{ hot }}
          </view>
        </view>
      </view>
    </view>
  </view>
</template>

<script>
import NavBar from '@/components/NavBar.vue'
import { mapGetters } from 'vuex'
import MerchantCard from '@/components/MerchantCard.vue'
import Empty from '@/components/Empty.vue'
import merchantApi from '@/api/merchant.js'

export default {
  components: { NavBar, MerchantCard, Empty },
  data() {
    return {
      keyword: '',
      merchants: [],
      dishes: [],
      hasSearched: false,
      loading: false,
      history: [],
      hotKeywords: ['水煮鱼', '川菜', '烧烤', '早餐', '火锅', '小龙虾', '沙拉', '煲仔饭', '酸菜鱼', '甜品']
    }
  },
  onLoad() {
    // 从缓存加载搜索历史
    const saved = uni.getStorageSync('search_history')
    if (saved) {
      try { this.history = JSON.parse(saved) } catch (e) { this.history = [] }
    }
  },
  methods: {
    async doSearch() {
      const kw = this.keyword.trim()
      if (!kw) return

      this.hasSearched = true
      this.loading = true
      this.merchants = []
      this.dishes = []

      // 保存搜索历史
      if (!this.history.includes(kw)) {
        this.history.unshift(kw)
        if (this.history.length > 10) this.history.pop()
        uni.setStorageSync('search_history', JSON.stringify(this.history))
      }

      try {
        const res = await merchantApi.search(kw)
        if (res.code === 0) {
          this.merchants = res.data.merchants || []
          this.dishes = res.data.dishes || []
        }
      } catch (e) {
        console.error('搜索失败:', e)
      }
      this.loading = false
    },
    clearHistory() {
      this.history = []
      uni.removeStorageSync('search_history')
    }
  }
}
</script>

<style lang="scss" scoped>
.search-page {
  min-height: 100vh;
  background: #F5F6FA;
  padding-top: 0;
}

.search-bar-fixed {
  display: flex;
  align-items: center;
  background: #FFF;
  padding: 12rpx 20rpx;
  gap: 16rpx;
  border-bottom: 1rpx solid #F0F0F0;
}

.search-input-wrap {
  flex: 1;
  display: flex;
  align-items: center;
  background: #F5F6FA;
  border-radius: 36rpx;
  padding: 0 20rpx;
  height: 68rpx;
}

.search-icon { font-size: 28rpx; margin-right: 8rpx; color: #999; }
.search-input { flex: 1; height: 100%; font-size: 28rpx; border: none; outline: none; background: transparent; }
.search-clear { font-size: 28rpx; color: #CCC; padding: 6rpx; }
.search-btn { font-size: 28rpx; color: #FF6B35; font-weight: 600; flex-shrink: 0; }

.search-results { padding: 0 0 40rpx; }

.result-section { padding: 20rpx; }

.result-title {
  font-size: 30rpx;
  font-weight: 700;
  color: #1A1A1A;
  margin-bottom: 16rpx;
  display: block;
}

.dish-result-list {
  background: #FFF;
  border-radius: 20rpx;
  overflow: hidden;
}

.dish-result-item {
  display: flex;
  align-items: center;
  padding: 20rpx 24rpx;

  & + & { border-top: 1rpx solid #F5F5F5; }
}

.dish-emoji { font-size: 40rpx; margin-right: 16rpx; }

.dish-info { flex: 1; }
.dish-name { font-size: 28rpx; color: #333; font-weight: 500; display: block; }
.dish-desc { font-size: 24rpx; color: #999; }

.dish-price { font-size: 30rpx; margin-left: 16rpx; }

.search-history { padding: 30rpx 20rpx; }

.history-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 20rpx;
}

.history-title { font-size: 30rpx; font-weight: 700; color: #1A1A1A; }
.history-clear { font-size: 26rpx; color: #CCC; }

.history-tags, .hot-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 16rpx;
}

.history-tag {
  background: #FFF;
  padding: 12rpx 24rpx;
  border-radius: 24rpx;
  font-size: 26rpx;
  color: #666;
}

.hot-section { margin-top: 40rpx; }

.hot-title {
  font-size: 30rpx;
  font-weight: 700;
  color: #1A1A1A;
  margin-bottom: 20rpx;
  display: block;
}

.hot-tag {
  background: linear-gradient(135deg, #FFF5F0, #FFEBE0);
  padding: 12rpx 24rpx;
  border-radius: 24rpx;
  font-size: 26rpx;
  color: #FF6B35;
}
</style>
