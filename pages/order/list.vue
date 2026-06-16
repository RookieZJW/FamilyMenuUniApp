<template>
  <view class="order-list-page">
    <NavBar title="我的订单" />

    <!-- 状态筛选 Tab -->
    <view class="status-tabs">
      <scroll-view scroll-x :show-scrollbar="false">
        <view
          class="status-tab"
          :class="{ active: currentStatus === status.value }"
          v-for="status in statusList"
          :key="status.value"
          @tap="filterByStatus(status.value)"
        >
          {{ status.label }}
        </view>
      </scroll-view>
    </view>

    <!-- 订单列表 -->
    <scroll-view
      class="order-scroll"
      scroll-y
      @scrolltolower="loadMore"
      :refresher-enabled="true"
      @refresherrefresh="refresh"
    >
      <OrderCard
        v-for="order in orders"
        :key="order._id"
        :order="order"
        :isParent="isParent"
        @click="goDetail(order)"
        @pay="handlePay(order)"
        @cancel="handleCancel(order)"
        @confirm="handleConfirm(order)"
        @review="goReview(order)"
        @pay-for-child="handlePayForChild(order)"
      />

      <view class="loading-state" v-if="loading">
        <view class="loading-icon"></view>
      </view>

      <Empty icon="📋" text="暂无订单" subText="去首页逛逛吧" v-if="!loading && orders.length === 0">
        <button class="btn btn-primary" @tap="$switchTab('/pages/index/index')">去逛逛</button>
      </Empty>

      <view class="loading-state" v-if="noMore && orders.length > 0">
        <text>— 已经到底了 —</text>
      </view>
    </scroll-view>
  </view>
</template>

<script>
import { mapGetters } from 'vuex'
import NavBar from '@/components/NavBar.vue'
import OrderCard from '@/components/OrderCard.vue'
import Empty from '@/components/Empty.vue'
import orderApi from '@/api/order.js'

export default {
  components: { NavBar, OrderCard, Empty },
  data() {
    return {
      currentStatus: '',
      orders: [],
      page: 1,
      pageSize: 10,
      total: 0,
      loading: false,
      noMore: false,
      statusList: [
        { label: '全部', value: '' },
        { label: '待支付', value: 1 },
        { label: '待接单', value: 2 },
        { label: '已接单', value: 3 },
        { label: '配送中', value: 4 },
        { label: '已完成', value: 7 },
        { label: '已取消', value: 8 }
      ]
    }
  },
  computed: {
    ...mapGetters(['isParent'])
  },
  onShow() {
    this.page = 1
    this.orders = []
    this.noMore = false
    this.loadOrders()
  },
  methods: {
    filterByStatus(status) {
      this.currentStatus = status
      this.page = 1
      this.orders = []
      this.noMore = false
      this.loadOrders()
    },
    async refresh() {
      this.page = 1
      this.orders = []
      this.noMore = false
      await this.loadOrders()
    },
    async loadOrders() {
      if (this.loading || this.noMore) return
      this.loading = true
      try {
        const res = await orderApi.getOrderList({
          status: this.currentStatus || undefined,
          page: this.page,
          pageSize: this.pageSize
        })
        if (res.code === 0) {
          const list = res.data.list || []
          this.orders = this.page === 1 ? list : [...this.orders, ...list]
          this.total = res.data.total || 0
          this.noMore = this.orders.length >= this.total
          this.page++
        }
      } catch (e) {
        console.error('加载订单失败:', e)
      }
      this.loading = false
    },
    loadMore() {
      this.loadOrders()
    },
    goDetail(order) {
      this.$navigateTo('/pages/order/detail', { id: order._id })
    },
    async handlePay(order) {
      const confirm = await this.$showModal('确认支付', `确认支付 ¥${order.pay_amount}？`)
      if (!confirm) return
      try {
        const res = await orderApi.payOrder(order._id)
        if (res.code === 0) {
          this.$showToast('支付成功！')
          this.refresh()
        } else {
          this.$showToast(res.message || '支付失败')
        }
      } catch (e) {
        this.$showToast('支付失败')
      }
    },
    async handlePayForChild(order) {
      const confirm = await this.$showModal('代付确认', `确认为孩子代付 ¥${order.pay_amount}？`)
      if (!confirm) return
      try {
        const res = await orderApi.payOrder(order._id)
        if (res.code === 0) {
          this.$showToast('代付成功！')
          this.refresh()
        } else {
          this.$showToast(res.message || '代付失败')
        }
      } catch (e) {
        this.$showToast('代付失败')
      }
    },
    async handleCancel(order) {
      const confirm = await this.$showModal('取消订单', '确定要取消该订单吗？')
      if (!confirm) return
      try {
        const res = await orderApi.cancelOrder(order._id)
        if (res.code === 0) {
          this.$showToast('订单已取消')
          this.refresh()
        } else {
          this.$showToast(res.message || '取消失败')
        }
      } catch (e) {
        this.$showToast('取消失败')
      }
    },
    async handleConfirm(order) {
      const confirm = await this.$showModal('确认收货', '确认已收到商品？')
      if (!confirm) return
      try {
        const res = await orderApi.confirmOrder(order._id)
        if (res.code === 0) {
          this.$showToast('已确认收货')
          this.refresh()
        } else {
          this.$showToast(res.message || '操作失败')
        }
      } catch (e) {
        this.$showToast('操作失败')
      }
    },
    goReview(order) {
      this.$navigateTo('/pages/review/edit', { orderId: order._id, merchantId: order.merchant_id })
    }
  }
}
</script>

<style lang="scss" scoped>
.order-list-page {
  min-height: 100vh;
  width: 100%;
  overflow-x: hidden;
  background: #F5F6FA;
  padding-top: 0;
  padding-bottom: calc(100rpx + env(safe-area-inset-bottom, 0px));
}

.status-tabs {
  background: #FFF;
  padding: 16rpx 0;
  border-bottom: 1rpx solid #F0F0F0;
  white-space: nowrap;
}

.status-tab {
  display: inline-flex;
  align-items: center;
  padding: 12rpx 24rpx;
  margin: 0 8rpx;
  border-radius: 24rpx;
  font-size: 26rpx;
  color: #666;
  background: #F5F6FA;
  white-space: nowrap;

  &:first-child { margin-left: 20rpx; }
  &:last-child { margin-right: 20rpx; }

  &.active {
    background: #FF6B35;
    color: #FFF;
    font-weight: 600;
  }
}

.order-scroll {
  width: 100%;
  height: calc(100vh - var(--status-bar-height, 0px) - 32px - 80rpx);
  
}
</style>
