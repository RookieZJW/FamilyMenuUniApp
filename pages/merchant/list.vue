<template>
  <view class="merchant-list-page">
    <NavBar title="商家列表" :showBack="true" />

    <!-- 搜索栏 -->
    <view class="search-bar-inline">
      <input
        class="search-input"
        v-model="keyword"
        placeholder="搜索商家名称..."
        @confirm="onSearch"
        @input="onSearchInput"
      />
      <text class="search-clear" v-if="keyword" @tap="keyword = ''; onSearch()">✕</text>
    </view>

    <!-- 服务类型筛选 -->
    <scroll-view scroll-x class="filter-scroll" :show-scrollbar="false">
      <view
        class="filter-tab"
        :class="{ active: currentServiceType === '' }"
        @tap="setFilter('')"
      >全部</view>
      <view
        class="filter-tab"
        v-for="svc in serviceTypes"
        :key="svc.id"
        :class="{ active: currentServiceType === svc.id }"
        @tap="setFilter(svc.id)"
      >
        {{ svc.icon }} {{ svc.name }}
      </view>
      <view
        class="filter-tab"
        :class="{ active: sortBy === 'rating' }"
        @tap="setSort('rating')"
      >⭐ 评分</view>
      <view
        class="filter-tab"
        :class="{ active: sortBy === 'sales' }"
        @tap="setSort('sales')"
      >📈 销量</view>
    </scroll-view>

    <!-- 商家列表 -->
    <scroll-view
      class="merchant-scroll-area"
      scroll-y
      @scrolltolower="loadMore"
      :show-scrollbar="false"
    >
      <MerchantCard
        v-for="merchant in merchants"
        :key="merchant._id"
        :merchant="merchant"
        @click="$navigateTo('/pages/merchant/detail', { id: merchant._id })"
      />

      <view class="loading-state" v-if="loading">
        <view class="loading-icon"></view>
        <text>加载中...</text>
      </view>

      <Empty icon="🏪" text="暂无商家" subText="换个筛选条件试试" v-if="!loading && merchants.length === 0">
        <button class="btn btn-outline btn-sm" @tap="resetFilters">重置筛选</button>
      </Empty>

      <view class="loading-state" v-if="noMore && merchants.length > 0">
        <text>— 已经到底了 —</text>
      </view>

      <view style="height: 40rpx;"></view>
    </scroll-view>
  </view>
</template>

<script>
import NavBar from '@/components/NavBar.vue'
import { mapGetters } from 'vuex'
import MerchantCard from '@/components/MerchantCard.vue'
import Empty from '@/components/Empty.vue'
import { SERVICE_TYPE_MAP } from '@/utils/index.js'
import { debounce } from '@/utils/index.js'
import merchantApi from '@/api/merchant.js'

export default {
  components: { NavBar, MerchantCard, Empty },
  data() {
    return {
      keyword: '',
      currentServiceType: '',
      sortBy: 'rating',
      merchants: [],
      page: 1,
      pageSize: 10,
      total: 0,
      loading: false,
      noMore: false,
      serviceTypes: Object.entries(SERVICE_TYPE_MAP).map(([id, svc]) => ({
        id: Number(id),
        ...svc
      }))
    }
  },
  onLoad(options) {
    if (options.serviceType) {
      this.currentServiceType = Number(options.serviceType) || ''
    }
    if (options.keyword) {
      this.keyword = options.keyword
    }
    this.loadMerchants()
  },
  methods: {
    setFilter(type) {
      this.currentServiceType = type
      this.page = 1
      this.merchants = []
      this.noMore = false
      this.loadMerchants()
    },
    setSort(sort) {
      this.sortBy = sort
      this.page = 1
      this.merchants = []
      this.noMore = false
      this.loadMerchants()
    },
    resetFilters() {
      this.keyword = ''
      this.currentServiceType = ''
      this.sortBy = 'rating'
      this.page = 1
      this.merchants = []
      this.noMore = false
      this.loadMerchants()
    },
    onSearch() {
      this.page = 1
      this.merchants = []
      this.noMore = false
      this.loadMerchants()
    },
    onSearchInput: debounce(function () {
      this.onSearch()
    }, 500),
    async loadMerchants() {
      if (this.loading || this.noMore) return
      this.loading = true
      try {
        const res = await merchantApi.getMerchantList({
          page: this.page,
          pageSize: this.pageSize,
          serviceType: this.currentServiceType || undefined,
          keyword: this.keyword || undefined,
          sortBy: this.sortBy
        })
        if (res.code === 0) {
          const list = res.data.list || []
          this.merchants = this.page === 1 ? list : [...this.merchants, ...list]
          this.total = res.data.total || 0
          this.noMore = this.merchants.length >= this.total
          this.page++
        }
      } catch (e) {
        console.error('加载商家列表失败:', e)
      }
      this.loading = false
    },
    loadMore() {
      this.loadMerchants()
    }
  }
}
</script>

<style lang="scss" scoped>
.merchant-list-page {
  min-height: 100vh;
  width: 100%;
  background: #F5F6FA;
  padding-top: 0;
  display: flex;
  flex-direction: column;
  overflow-x: hidden;
}

.search-bar-inline {
  display: flex;
  align-items: center;
  background: #FFF;
  margin: 16rpx 20rpx;
  padding: 0 24rpx;
  border-radius: 36rpx;
  height: 72rpx;
  box-shadow: 0 2rpx 8rpx rgba(0,0,0,0.03);
  flex-shrink: 0;
}

.search-input {
  flex: 1;
  height: 100%;
  font-size: 28rpx;
  border: none;
  outline: none;
}

.search-clear {
  font-size: 28rpx;
  color: #CCC;
  padding: 8rpx;
}

.filter-scroll {
  white-space: nowrap;
  padding: 0 16rpx 16rpx;
}

.filter-tab {
  display: inline-flex;
  align-items: center;
  padding: 12rpx 24rpx;
  margin: 4rpx 8rpx;
  border-radius: 28rpx;
  font-size: 26rpx;
  background: #FFF;
  color: #666;
  transition: all 0.2s;

  &.active {
    background: #FF6B35;
    color: #FFF;
    font-weight: 600;
  }
}

.merchant-scroll-area {
  flex: 1;
  width: 100%;
  padding: 0 20rpx;
  overflow-x: hidden;
}
</style>
