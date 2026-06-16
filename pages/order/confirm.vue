<template>
  <view class="order-confirm-page">
    <NavBar title="确认订单" :showBack="true" />

    <!-- 地址选择 -->
    <view class="confirm-section address-section" @tap="$navigateTo('/pages/address/list', { selectMode: 1 })">
      <view class="section-icon">📍</view>
      <view class="section-content" v-if="selectedAddress">
        <view class="address-top">
          <text class="address-name">{{ selectedAddress.name }}</text>
          <text class="address-phone">{{ selectedAddress.phone }}</text>
          <text class="address-default" v-if="selectedAddress.is_default">默认</text>
        </view>
        <text class="address-detail ellipsis">
          {{ selectedAddress.province }}{{ selectedAddress.city }}{{ selectedAddress.district }}{{ selectedAddress.detail }}
        </text>
      </view>
      <view class="section-content" v-else>
        <text class="text-gray">请选择收货地址</text>
      </view>
      <text class="section-arrow">›</text>
    </view>

    <!-- 商家 & 服务类型 -->
    <view class="confirm-card">
      <view class="confirm-row">
        <text class="row-label">🏪 商家</text>
        <text class="row-value">{{ merchantName }}</text>
      </view>
      <view class="confirm-row service-row">
        <text class="row-label">📦 服务类型</text>
        <view class="service-options">
          <view
            class="service-option"
            :class="{ active: orderForm.serviceType === svc.id }"
            v-for="svc in serviceTypes"
            :key="svc.id"
            @tap="orderForm.serviceType = svc.id"
          >
            <text>{{ svc.icon }} {{ svc.name }}</text>
          </view>
        </view>
      </view>
      <view class="confirm-row" @tap="showTimePicker = true">
        <text class="row-label">🕐 预约时间</text>
        <text class="row-value" :class="{ 'text-gray': !orderForm.appointmentTime }">
          {{ orderForm.appointmentTime || '尽快送达' }}
        </text>
        <text class="section-arrow">›</text>
      </view>
      <view class="confirm-row">
        <text class="row-label">📝 备注</text>
        <input class="remark-input" v-model="orderForm.remark" placeholder="口味要求等（选填）" />
      </view>
    </view>

    <!-- 商品列表 -->
    <view class="confirm-card">
      <view class="card-title">📋 订单明细</view>
      <view class="confirm-item" v-for="item in orderItems" :key="item.dish_id">
        <image
          class="item-img"
          :src="item.dishImage || '/static/images/default-dish.png'"
          mode="aspectFill"
        />
        <view class="item-info">
          <text class="item-name ellipsis">{{ item.dishName }}</text>
          <text class="item-price price">{{ item.dishPrice }}</text>
        </view>
        <text class="item-qty">x{{ item.quantity }}</text>
        <text class="item-subtotal price">{{ (item.dishPrice * item.quantity).toFixed(2) }}</text>
      </view>
    </view>

    <!-- 费用明细 -->
    <view class="confirm-card">
      <view class="fee-row">
        <text>商品小计</text>
        <text class="price">{{ goodsTotal.toFixed(2) }}</text>
      </view>
      <view class="fee-row">
        <text>配送费</text>
        <text>{{ deliveryFee === 0 ? '免费' : '¥' + deliveryFee.toFixed(2) }}</text>
      </view>
      <view class="fee-row fee-total">
        <text>实付金额</text>
        <text class="price" style="font-size: 36rpx;">{{ payAmount.toFixed(2) }}</text>
      </view>
      <!-- 代付提示 -->
      <view class="approval-notice" v-if="isChild">
        <text>👶 您的订单需要家长代付，提交后将通知家长</text>
      </view>
    </view>

    <!-- 支付方式 -->
    <view class="confirm-card">
      <view class="card-title">💳 支付方式</view>
      <view class="pay-method">
        <view
          class="pay-option"
          :class="{ active: payMethod === 'self' }"
          @tap="payMethod = 'self'"
          v-if="!isChild"
        >
          <text>💰 在线支付</text>
          <text class="check-mark" v-if="payMethod === 'self'">✓</text>
        </view>
        <view
          class="pay-option"
          :class="{ active: payMethod === 'parent' }"
          @tap="payMethod = 'parent'"
          v-if="isChild"
        >
          <text>👨‍👩‍👧‍👦 家长代付</text>
          <text class="check-mark" v-if="payMethod === 'parent'">✓</text>
        </view>
      </view>
    </view>

    <!-- 提交按钮 -->
    <view class="submit-bar">
      <view class="submit-total">
        <text>实付：</text>
        <text class="price" style="font-size: 40rpx;">{{ payAmount.toFixed(2) }}</text>
      </view>
      <button class="btn btn-primary btn-lg" @tap="submitOrder" :disabled="submitting">
        {{ submitting ? '提交中...' : '提交订单' }}
      </button>
    </view>

    <!-- 时间选择器弹窗 -->
    <view class="time-picker-mask" v-if="showTimePicker" @tap="showTimePicker = false">
      <view class="time-picker" @tap.stop>
        <view class="picker-title">选择预约时间</view>
        <view class="picker-options">
          <view
            class="picker-option"
            :class="{ active: !orderForm.appointmentTime }"
            @tap="orderForm.appointmentTime = ''; showTimePicker = false"
          >
            <text>🚀 尽快送达</text>
            <text class="picker-sub">约30-60分钟</text>
          </view>
          <view
            class="picker-option"
            v-for="time in presetTimes"
            :key="time.value"
            :class="{ active: orderForm.appointmentTime === time.label }"
            @tap="orderForm.appointmentTime = time.label; showTimePicker = false"
          >
            <text>{{ time.label }}</text>
            <text class="picker-sub">{{ time.desc }}</text>
          </view>
        </view>
      </view>
    </view>
  </view>
</template>

<script>
import NavBar from '@/components/NavBar.vue'
import { mapGetters } from 'vuex'
import { SERVICE_TYPE_MAP } from '@/utils/index.js'
import cartApi from '@/api/cart.js'
import orderApi from '@/api/order.js'
import addressApi from '@/api/address.js'

export default {
  components: { NavBar },
  data() {
    return {
      merchantId: null,
      merchantName: '',
      deliveryFee: 0,
      orderForm: {
        serviceType: 1,
        appointmentTime: '',
        remark: ''
      },
      orderItems: [],
      selectedAddress: null,
      payMethod: 'self',
      showTimePicker: false,
      submitting: false,
      serviceTypes: Object.entries(SERVICE_TYPE_MAP).map(([id, svc]) => ({
        id: Number(id), ...svc
      })),
      presetTimes: [
        { label: '今天 11:30', desc: '午餐时间', value: 'today_1130' },
        { label: '今天 12:00', desc: '午餐时间', value: 'today_1200' },
        { label: '今天 17:30', desc: '晚餐时间', value: 'today_1730' },
        { label: '今天 18:00', desc: '晚餐时间', value: 'today_1800' },
        { label: '明天 11:30', desc: '次日午餐', value: 'tomorrow_1130' },
        { label: '明天 17:30', desc: '次日晚餐', value: 'tomorrow_1730' }
      ]
    }
  },
  computed: {
    ...mapGetters(['isChild']),
    goodsTotal() {
      return this.orderItems.reduce((s, i) => s + (i.dishPrice || 0) * i.quantity, 0)
    },
    payAmount() {
      return this.goodsTotal + this.deliveryFee
    }
  },
  onLoad(options) {
    this.merchantId = options.merchantId
    if (!this.merchantId) {
      this.$showToast('参数错误')
      setTimeout(() => this.$goBack(), 1500)
      return
    }
    this.loadCartItems()
    this.loadDefaultAddress()
  },
  onShow() {
    // 从地址选择页返回时刷新地址
    const selectedAddr = uni.getStorageSync('selected_address')
    if (selectedAddr) {
      this.selectedAddress = selectedAddr
      uni.removeStorageSync('selected_address')
    }
  },
  methods: {
    async loadCartItems() {
      try {
        const res = await cartApi.getCartList(this.merchantId)
        if (res.code === 0) {
          this.orderItems = res.data || []
          if (this.orderItems.length > 0) {
            this.merchantName = this.orderItems[0].merchantName || '商家'
          }
        }
      } catch (e) {
        console.error('加载购物车失败:', e)
      }
    },
    async loadDefaultAddress() {
      try {
        const res = await addressApi.getAddressList()
        if (res.code === 0) {
          const list = res.data || []
          this.selectedAddress = list.find((a) => a.is_default) || list[0] || null
        }
      } catch (e) { /* ignore */ }
    },
    async submitOrder() {
      if (!this.selectedAddress) return this.$showToast('请选择收货地址')
      if (this.orderItems.length === 0) return this.$showToast('购物车为空')

      this.submitting = true
      try {
        const res = await orderApi.createOrder({
          merchantId: this.merchantId,
          serviceType: this.orderForm.serviceType,
          items: this.orderItems.map((i) => ({
            dishId: i.dish_id,
            quantity: i.quantity
          })),
          addressId: this.selectedAddress._id,
          appointmentTime: this.orderForm.appointmentTime || null,
          remark: this.orderForm.remark
        })
        if (res.code === 0) {
          const orderData = res.data
          this.$store.dispatch('fetchCartCount')
          // 如果需要代付
          if (orderData.isNeedPayApproval) {
            await orderApi.requestApproval(orderData.orderId)
            this.$showToast('订单已提交，等待家长代付')
          } else {
            // 直接支付
            const payRes = await orderApi.payOrder(orderData.orderId)
            if (payRes.code === 0) {
              this.$showToast('下单成功！')
            }
          }
          setTimeout(() => {
            uni.redirectTo({ url: `/pages/order/detail?id=${orderData.orderId}` })
          }, 800)
        } else {
          this.$showToast(res.message || '提交失败')
        }
      } catch (e) {
        this.$showToast('提交失败，请重试')
      }
      this.submitting = false
    }
  }
}
</script>

<style lang="scss" scoped>
.order-confirm-page {
  min-height: 100vh;
  background: #F5F6FA;
  padding-top: 0;
  padding-bottom: 140rpx;
}

/* 地址 */
.address-section {
  background: linear-gradient(135deg, #FFF8F0, #FFF);
  display: flex;
  align-items: center;
  padding: 28rpx 24rpx;
  margin: 16rpx 20rpx;
  border-radius: 20rpx;
  box-shadow: 0 2rpx 8rpx rgba(0,0,0,0.03);
}

.section-icon { font-size: 36rpx; margin-right: 16rpx; }

.section-content {
  flex: 1;
}

.address-top {
  display: flex;
  align-items: center;
  gap: 16rpx;
  margin-bottom: 8rpx;
}

.address-name { font-size: 30rpx; font-weight: 600; color: #1A1A1A; }
.address-phone { font-size: 26rpx; color: #666; }
.address-default {
  font-size: 20rpx;
  background: #FF6B35;
  color: #FFF;
  padding: 2rpx 10rpx;
  border-radius: 6rpx;
}

.address-detail { font-size: 26rpx; color: #999; }

.section-arrow { font-size: 40rpx; color: #CCC; margin-left: 8rpx; }

/* 通用卡片 */
.confirm-card {
  background: #FFF;
  border-radius: 20rpx;
  margin: 16rpx 20rpx;
  padding: 24rpx;
  box-shadow: 0 2rpx 8rpx rgba(0,0,0,0.03);
}

.card-title {
  font-size: 30rpx;
  font-weight: 700;
  color: #1A1A1A;
  margin-bottom: 20rpx;
}

.confirm-row {
  display: flex;
  align-items: center;
  padding: 16rpx 0;

  & + .confirm-row { border-top: 1rpx solid #F5F5F5; }
}

.row-label { font-size: 28rpx; color: #666; margin-right: 16rpx; flex-shrink: 0; min-width: 140rpx; }
.row-value { font-size: 28rpx; color: #333; flex: 1; }

.service-row { flex-direction: column; align-items: flex-start; }
.service-options { display: flex; flex-wrap: wrap; gap: 10rpx; margin-top: 12rpx; width: 100%; }
.service-option {
  padding: 12rpx 20rpx;
  border-radius: 20rpx;
  border: 2rpx solid #E8E8E8;
  font-size: 24rpx;
  color: #666;
  transition: all 0.2s;
  &.active { border-color: #FF6B35; background: rgba(255,107,53,0.05); color: #FF6B35; }
}

.remark-input {
  flex: 1;
  height: 60rpx;
  font-size: 26rpx;
  border: none;
  outline: none;
}

/* 订单明细 */
.confirm-item {
  display: flex;
  align-items: center;
  padding: 16rpx 0;

  & + .confirm-item { border-top: 1rpx solid #F5F5F5; }
}

.item-img {
  width: 80rpx;
  height: 80rpx;
  border-radius: 10rpx;
  flex-shrink: 0;
}

.item-info {
  flex: 1;
  margin: 0 16rpx;
}

.item-name { font-size: 26rpx; color: #333; display: block; margin-bottom: 6rpx; }
.item-price { font-size: 26rpx; }

.item-qty { font-size: 24rpx; color: #999; margin-right: 12rpx; }
.item-subtotal { font-size: 28rpx; }

/* 费用 */
.fee-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12rpx 0;
  font-size: 26rpx;
  color: #666;
}

.fee-total {
  border-top: 1rpx solid #F0F0F0;
  padding-top: 16rpx;
  margin-top: 8rpx;
  font-size: 30rpx;
  font-weight: 700;
  color: #1A1A1A;
}

.approval-notice {
  background: rgba(250,81,81,0.06);
  border-radius: 12rpx;
  padding: 16rpx;
  margin-top: 16rpx;
  text { font-size: 24rpx; color: #FA5151; }
}

/* 支付方式 */
.pay-method { display: flex; flex-direction: column; gap: 12rpx; }
.pay-option {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 20rpx;
  border-radius: 14rpx;
  border: 2rpx solid #E8E8E8;
  font-size: 28rpx;
  color: #333;
  &.active { border-color: #FF6B35; background: rgba(255,107,53,0.03); }
  .check-mark {
    width: 40rpx;
    height: 40rpx;
    border-radius: 50%;
    background: #FF6B35;
    color: #FFF;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 24rpx;
  }
}

/* 提交栏 */
.submit-bar {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  max-width: 450px;
  margin: 0 auto;
  background: #FFF;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16rpx 24rpx;
  box-shadow: 0 -4rpx 20rpx rgba(0,0,0,0.06);
  z-index: 100;
  padding-bottom: calc(16rpx + env(safe-area-inset-bottom, 0px));
  box-sizing: border-box;
}

.submit-total { display: flex; align-items: baseline; font-size: 28rpx; color: #333; }

/* 时间选择器 */
.time-picker-mask {
  position: fixed;
  inset: 0;
  background: rgba(0,0,0,0.4);
  z-index: 1000;
  display: flex;
  align-items: flex-end;
}

.time-picker {
  width: 100%;
  max-width: 450px;
  margin: 0 auto;
  background: #FFF;
  border-radius: 32rpx 32rpx 0 0;
  padding: 30rpx;
}

.picker-title {
  font-size: 32rpx;
  font-weight: 700;
  text-align: center;
  margin-bottom: 24rpx;
}

.picker-options { display: flex; flex-wrap: wrap; gap: 14rpx; }
.picker-option {
  width: calc(50% - 7rpx);
  padding: 20rpx;
  border-radius: 14rpx;
  border: 2rpx solid #E8E8E8;
  display: flex;
  flex-direction: column;
  align-items: center;
  font-size: 28rpx;
  &.active { border-color: #FF6B35; background: rgba(255,107,53,0.05); }
  .picker-sub { font-size: 22rpx; color: #999; margin-top: 6rpx; }
}
</style>
