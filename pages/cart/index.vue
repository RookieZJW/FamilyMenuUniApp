<template>
  <view class="cart-page">
    <NavBar title="购物车" :showBack="true" />

    <!-- 空购物车 -->
    <Empty
      icon="🛒"
      text="购物车空空如也"
      subText="快去挑选美食吧"
      v-if="!loading && cartItems.length === 0"
    >
      <button class="btn btn-primary" @tap="$switchTab('/pages/index/index')">去逛逛</button>
    </Empty>

    <!-- 购物车内容 -->
    <template v-else>
      <!-- 商家信息 -->
      <view class="cart-merchant-bar" v-if="merchantInfo.name">
        <text class="merchant-icon">{{ merchantInfo.logo || '🏪' }}</text>
        <text class="merchant-name">{{ merchantInfo.name }}</text>
        <text class="merchant-clear" @tap="handleClear">清空</text>
      </view>

      <!-- 商品列表 -->
      <view class="cart-items">
        <view class="cart-item" v-for="item in cartItems" :key="item._id">
          <image
            class="cart-item-img"
            :src="item.dishImage || '/static/images/default-dish.png'"
            mode="aspectFill"
          />
          <view class="cart-item-info">
            <text class="cart-item-name ellipsis">{{ item.dishName }}</text>
            <text class="cart-item-price price">{{ item.dishPrice }}</text>
          </view>
          <view class="cart-item-actions">
            <view
              class="action-btn minus"
              @tap="updateQty(item, item.quantity - 1)"
            ><text>−</text></view>
            <text class="action-num">{{ item.quantity }}</text>
            <view
              class="action-btn plus"
              :class="{ disabled: item.quantity >= (item.stock || 999) }"
              @tap="updateQty(item, item.quantity + 1)"
            ><text>+</text></view>
          </view>
        </view>
      </view>

      <!-- 推荐菜品 -->
      <view class="section" v-if="hotDishes.length">
        <view class="section-header">
          <text class="section-title">🔥 为你推荐</text>
        </view>
        <view class="hot-dish-scroll">
          <view
            class="hot-dish-card"
            v-for="dish in hotDishes"
            :key="dish._id"
            @tap="addHotDish(dish)"
          >
            <text class="hot-dish-emoji">🍽️</text>
            <text class="hot-dish-name ellipsis">{{ dish.name }}</text>
            <text class="hot-dish-price price">{{ dish.price }}</text>
            <text class="hot-dish-add">+</text>
          </view>
        </view>
      </view>

      <!-- 底部结算栏 -->
      <view class="cart-footer">
        <view class="footer-info">
          <text class="footer-total">
            合计：<text class="price">{{ totalAmount }}</text>
          </text>
          <text class="footer-count">共{{ totalCount }}件</text>
        </view>
        <button class="btn btn-primary" @tap="goToConfirm">去结算</button>
      </view>
    </template>
  </view>
</template>

<script>
import NavBar from '@/components/NavBar.vue'
import { mapGetters } from 'vuex'
import Empty from '@/components/Empty.vue'
import cartApi from '@/api/cart.js'
import merchantApi from '@/api/merchant.js'

export default {
  components: { NavBar, Empty },
  data() {
    return {
      cartItems: [],
      merchantInfo: {},
      hotDishes: [],
      loading: true,
      merchantId: null
    }
  },
  computed: {
    totalCount() {
      return this.cartItems.reduce((sum, i) => sum + i.quantity, 0)
    },
    totalAmount() {
      return this.cartItems
        .reduce((sum, i) => sum + (i.dishPrice || 0) * i.quantity, 0)
        .toFixed(2)
    }
  },
  onLoad(options) {
    this.merchantId = options.merchantId || null
  },
  onShow() {
    this.loadCart()
  },
  methods: {
    async loadCart() {
      this.loading = true
      try {
        const res = await cartApi.getCartList(this.merchantId)
        if (res.code === 0) {
          this.cartItems = res.data || []
          // 获取商家信息
          if (this.cartItems.length > 0) {
            const firstItem = this.cartItems[0]
            if (firstItem.merchant_id) {
              try {
                const mRes = await merchantApi.getMerchantDetail(firstItem.merchant_id)
                if (mRes.code === 0) {
                  this.merchantInfo = mRes.data.merchant || {}
                  this.hotDishes = (mRes.data.dishes || [])
                    .filter((d) => d.stock > 0)
                    .slice(0, 6)
                }
              } catch (e) { /* ignore */ }
            }
          }
        }
      } catch (e) {
        console.error('加载购物车失败:', e)
      }
      this.loading = false
    },
    async updateQty(item, newQty) {
      if (newQty <= 0) {
        await cartApi.removeFromCart(item.dish_id)
      } else {
        await cartApi.updateCartItem(item.dish_id, newQty)
      }
      await this.loadCart()
      this.$store.dispatch('fetchCartCount')
    },
    async handleClear() {
      const confirm = await this.$showModal('确认清空', '确定要清空购物车吗？')
      if (confirm) {
        await cartApi.clearCart()
        this.cartItems = []
        this.merchantInfo = {}
        this.$store.dispatch('fetchCartCount')
        this.$showToast('购物车已清空')
      }
    },
    async addHotDish(dish) {
      await cartApi.addToCart(dish._id, 1)
      await this.loadCart()
      this.$store.dispatch('fetchCartCount')
      this.$showToast('已添加到购物车')
    },
    goToConfirm() {
      if (this.cartItems.length === 0) return
      this.$navigateTo('/pages/order/confirm', {
        merchantId: this.cartItems[0].merchant_id
      })
    }
  }
}
</script>

<style lang="scss" scoped>
.cart-page {
  min-height: 100vh;
  background: #F5F6FA;
  padding-top: 0;
}

.cart-merchant-bar {
  display: flex;
  align-items: center;
  background: #FFF;
  padding: 20rpx 24rpx;
  margin: 16rpx 20rpx;
  border-radius: 16rpx;

  .merchant-icon { font-size: 36rpx; margin-right: 12rpx; }
  .merchant-name { font-size: 30rpx; font-weight: 600; flex: 1; color: #1A1A1A; }
  .merchant-clear { font-size: 26rpx; color: #B0B0B0; padding: 4rpx 8rpx; }
}

.cart-items {
  background: #FFF;
  margin: 0 20rpx;
  border-radius: 20rpx;
  overflow: hidden;
}

.cart-item {
  display: flex;
  align-items: center;
  padding: 20rpx 24rpx;

  & + .cart-item { border-top: 1rpx solid #F5F5F5; }
}

.cart-item-img {
  width: 100rpx;
  height: 100rpx;
  border-radius: 12rpx;
  flex-shrink: 0;
}

.cart-item-info {
  flex: 1;
  margin: 0 16rpx;
}

.cart-item-name {
  font-size: 28rpx;
  font-weight: 500;
  color: #333;
  display: block;
  margin-bottom: 8rpx;
}

.cart-item-price {
  font-size: 30rpx;
}

.cart-item-actions {
  display: flex;
  align-items: center;
  gap: 8rpx;
}

.action-btn {
  width: 44rpx;
  height: 44rpx;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 30rpx;
  font-weight: 600;

  &.plus { background: #FF6B35; color: #FFF; &.disabled { background: #CCC; } }
  &.minus { border: 2rpx solid #FF6B35; color: #FF6B35; }
}

.action-num {
  font-size: 28rpx;
  font-weight: 600;
  min-width: 36rpx;
  text-align: center;
}

/* 推荐 */
.section {
  margin: 24rpx 20rpx;
}

.section-header {
  margin-bottom: 16rpx;
}

.section-title {
  font-size: 30rpx;
  font-weight: 700;
  color: #1A1A1A;
}

.hot-dish-scroll {
  display: flex;
  flex-wrap: wrap;
  gap: 12rpx;
}

.hot-dish-card {
  background: #FFF;
  border-radius: 16rpx;
  padding: 16rpx;
  display: flex;
  flex-direction: column;
  align-items: center;
  width: calc(33.33% - 8rpx);
  box-sizing: border-box;
  position: relative;

  .hot-dish-emoji { font-size: 44rpx; margin-bottom: 8rpx; }
  .hot-dish-name { font-size: 22rpx; color: #666; margin-bottom: 6rpx; max-width: 100%; }
  .hot-dish-price { font-size: 26rpx; }
  .hot-dish-add {
    position: absolute;
    right: 8rpx;
    bottom: 8rpx;
    width: 40rpx;
    height: 40rpx;
    border-radius: 50%;
    background: #FF6B35;
    color: #FFF;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 30rpx;
    box-shadow: 0 2rpx 8rpx rgba(255,107,53,0.3);
  }
}

/* 底部栏 */
.cart-footer {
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
  box-sizing: border-box;
  padding-bottom: calc(16rpx + env(safe-area-inset-bottom, 0px));
}

.footer-info {
  display: flex;
  flex-direction: column;
}

.footer-total {
  font-size: 28rpx;
  color: #333;
  .price { font-size: 36rpx; }
}

.footer-count {
  font-size: 22rpx;
  color: #999;
}

.btn {
  padding: 0 40rpx;
  height: 76rpx;
  border-radius: 38rpx;
}
</style>
