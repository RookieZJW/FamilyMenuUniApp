<template>
	<view class="merchant-detail-page">
		<NavBar :title="merchant.name || '商家详情'" :showBack="true" />

		<!-- 商家头部 -->
		<view class="detail-header">
			<view class="detail-header-top">
				<text class="detail-logo-emoji">{{ merchant.logo || '🏪' }}</text>
				<view class="detail-header-info">
					<text class="detail-name">{{ merchant.name }}</text>
					<view class="detail-tags">
						<text class="tag tag-primary" v-if="merchant.cuisine_type">{{ merchant.cuisine_type }}</text>
						<text class="rating-text">⭐ {{ merchant.rating || '5.0' }}</text>
						<text class="sales-text">已售{{ merchant.total_sales || 0 }}+</text>
					</view>
					<text class="detail-desc" v-if="merchant.description">{{ merchant.description }}</text>
				</view>
			</view>
			<view class="detail-meta">
				<text class="meta-item">🚀
					{{ merchant.delivery_fee === 0 ? '免配送费' : '配送费¥' + merchant.delivery_fee }}</text>
				<text class="meta-item">📋 起送¥{{ merchant.min_order_amount || 0 }}</text>
				<text class="meta-item">🕐 {{ merchant.business_hours || '09:00-22:00' }}</text>
			</view>
		</view>

		<!-- 服务Tab + 分类 + 菜品 -->
		<view class="detail-body">
			<!-- 左侧分类 -->
			<scroll-view class="category-sidebar" scroll-y :show-scrollbar="false">
				<view class="category-item" :class="{ active: activeCategory === cat._id }" v-for="cat in categories"
					:key="cat._id" @tap="activeCategory = cat._id">
					<text>{{ cat.name }}</text>
					<view class="category-dot" v-if="getCategoryCount(cat._id) > 0">{{ getCategoryCount(cat._id) }}
					</view>
				</view>
			</scroll-view>

			<!-- 右侧菜品 -->
			<scroll-view class="dish-scroll" scroll-y :show-scrollbar="false"
				:scroll-into-view="'cat-' + activeCategory" :refresher-enabled="true" @refresherrefresh="loadData">
				<view v-for="cat in categories" :key="cat._id" :id="'cat-' + cat._id" class="dish-group">
					<view class="dish-group-title">{{ cat.name }}</view>
					<DishCard v-for="dish in getCategoryDishes(cat._id)" :key="dish._id" :dish="dish"
						:quantity="getCartQuantity(dish._id)" :showActions="true" @update="handleQuantityUpdate" />
				</view>

				<Empty icon="🍽️" text="该分类暂无菜品" v-if="allDishes.length === 0" />

				<view style="height: 120rpx;"></view>
			</scroll-view>
		</view>

		<!-- 底部购物车悬浮栏 -->
		<view class="cart-bar" v-if="cartTotalCount > 0">
			<view class="cart-bar-left" @tap="$navigateTo('/pages/cart/index', { merchantId: merchant._id })">
				<view class="cart-bar-icon">
					<text>🛒</text>
					<view class="cart-bar-badge">{{ cartTotalCount }}</view>
				</view>
				<text class="cart-bar-total price">{{ cartTotalAmount }}</text>
			</view>
			<view class="cart-bar-right" @tap="goToConfirm">
				<text>去结算</text>
				<text class="cart-bar-arrow">›</text>
			</view>
		</view>
	</view>
</template>

<script>
	import NavBar from '@/components/NavBar.vue'
import { mapGetters } from 'vuex'
	import DishCard from '@/components/DishCard.vue'
	import Empty from '@/components/Empty.vue'
	import merchantApi from '@/api/merchant.js'
	import cartApi from '@/api/cart.js'

	export default {
		components: {
			NavBar,
			DishCard,
			Empty
		},
		data() {
			return {
				merchant: {},
				categories: [],
				allDishes: [],
				activeCategory: null,
				cartItems: [], // 当前商家的购物车
				merchantId: null
			}
		},
		computed: {
			cartTotalCount() {
				return this.cartItems.reduce((sum, item) => sum + item.quantity, 0)
			},
			cartTotalAmount() {
				return this.cartItems.reduce(
					(sum, item) => sum + (item.dishPrice || 0) * item.quantity,
					0
				).toFixed(2)
			}
		},
		onLoad(options) {
			this.merchantId = options.id
			if (!this.merchantId) {
				this.$showToast('商家ID无效')
				setTimeout(() => this.$goBack(), 1500)
				return
			}
			this.loadData()
		},
		onShow() {
			// 刷新购物车
			if (this.merchantId) {
				this.loadCart()
			}
		},
		methods: {
			async loadData() {
				try {
					const res = await merchantApi.getMerchantDetail(this.merchantId)
					if (res.code === 0) {
						this.merchant = res.data.merchant || {}
						this.categories = res.data.categories || []
						this.allDishes = res.data.dishes || []
						if (this.categories.length > 0 && !this.activeCategory) {
							this.activeCategory = this.categories[0]._id
						}
					}
				} catch (e) {
					console.error('加载商家详情失败:', e)
				}
				this.loadCart()
			},
			async loadCart() {
				try {
					const res = await cartApi.getCartList(this.merchantId)
					if (res.code === 0) {
						this.cartItems = res.data || []
					}
				} catch (e) {
					// 静默
				}
			},
			getCategoryDishes(catId) {
				return this.allDishes.filter((d) => d.category_id === catId)
			},
			getCategoryCount(catId) {
				return this.getCategoryDishes(catId).length
			},
			getCartQuantity(dishId) {
				const item = this.cartItems.find((ci) => ci.dish_id === dishId)
				return item ? item.quantity : 0
			},
			async handleQuantityUpdate(dish, newQuantity) {
				try {
					if (newQuantity === 0) {
						await cartApi.removeFromCart(dish._id)
					} else {
						// 检查是否已有购物车且属于不同商家
						const existingItem = this.cartItems.find((ci) => ci.dish_id === dish._id)
						if (existingItem) {
							await cartApi.updateCartItem(dish._id, newQuantity)
						} else {
							await cartApi.addToCart(dish._id, newQuantity)
						}
					}
					// 刷新本地购物车状态
					await this.loadCart()
					this.$store.dispatch('fetchCartCount')
				} catch (e) {
					this.$showToast('操作失败，请重试')
				}
			},
			goToConfirm() {
				this.$navigateTo('/pages/order/confirm', {
					merchantId: this.merchantId,
					serviceType: 1 // 默认食材配送，用户可在确认页选择
				})
			}
		}
	}
</script>

<style lang="scss" scoped>
	.merchant-detail-page {
		min-height: 100vh;
		background: #F5F6FA;
		padding-top: 0;
		display: flex;
		flex-direction: column;
	}

	.detail-header {
		background: linear-gradient(135deg, #FF6B35, #FF8F65);
		padding: 24rpx 24rpx 20rpx;
		color: #FFF;
	}

	.detail-header-top {
		display: flex;
		align-items: flex-start;
	}

	.detail-logo-emoji {
		font-size: 64rpx;
		margin-right: 16rpx;
		flex-shrink: 0;
	}

	.detail-header-info {
		flex: 1;
	}

	.detail-name {
		font-size: 36rpx;
		font-weight: 700;
		display: block;
		margin-bottom: 8rpx;
	}

	.detail-tags {
		display: flex;
		align-items: center;
		gap: 16rpx;
		margin-bottom: 8rpx;

		.tag {
			background: rgba(255, 255, 255, 0.2);
			color: #FFF;
		}

		.rating-text {
			font-size: 24rpx;
		}

		.sales-text {
			font-size: 24rpx;
			opacity: 0.85;
		}
	}

	.detail-desc {
		font-size: 24rpx;
		opacity: 0.85;
	}

	.detail-meta {
		display: flex;
		flex-wrap: wrap;
		gap: 20rpx;
		margin-top: 16rpx;
		padding-top: 16rpx;
		border-top: 1rpx solid rgba(255, 255, 255, 0.2);
	}

	.meta-item {
		font-size: 22rpx;
		opacity: 0.85;
	}

	/* 主体：分类 + 菜品 */
	.detail-body { width: 100%;
		flex: 1;
		display: flex;
		overflow: hidden;
	}

	.category-sidebar {
		width: 180rpx;
		background: #FFF;
		flex-shrink: 0;
	}

	.category-item {
		display: flex;
		align-items: center;
		justify-content: center;
		height: 88rpx;
		font-size: 26rpx;
		color: #666;
		position: relative;
		border-bottom: 1rpx solid #F5F5F5;

		&.active {
			color: #FF6B35;
			font-weight: 600;
			background: #FFF5F0;

			&::before {
				content: '';
				position: absolute;
				left: 0;
				top: 50%;
				transform: translateY(-50%);
				width: 6rpx;
				height: 40rpx;
				background: #FF6B35;
				border-radius: 0 3rpx 3rpx 0;
			}
		}
	}

	.category-dot {
		position: absolute;
		top: 6rpx;
		right: 10rpx;
		min-width: 28rpx;
		height: 28rpx;
		background: #FF6B35;
		color: #FFF;
		font-size: 18rpx;
		border-radius: 14rpx;
		display: flex;
		align-items: center;
		justify-content: center;
	}

	.dish-scroll { min-width: 0; overflow-x: hidden;
		flex: 1;
		background: #FFF;
		padding: 0 24rpx;
	}

	.dish-group-title {
		font-size: 30rpx;
		font-weight: 700;
		color: #1A1A1A;
		padding: 24rpx 0 12rpx;
		background: #FFF;
		position: sticky;
		top: 0;
		z-index: 2;
	}

	/* 底部购物车栏 */
	.cart-bar {
		position: fixed;
		bottom: 0;
		left: 0;
		right: 0;
		max-width: 450px;
		margin: 0 auto;
		background: #1A1A1A;
		display: flex;
		align-items: center;
		justify-content: space-between;
		padding: 16rpx 24rpx;
		z-index: 100;
		box-sizing: border-box;
	}

	.cart-bar-left {
		display: flex;
		align-items: center;
		gap: 16rpx;
	}

	.cart-bar-icon {
		position: relative;

		text {
			font-size: 48rpx;
		}
	}

	.cart-bar-badge {
		position: absolute;
		top: -10rpx;
		right: -14rpx;
		min-width: 36rpx;
		height: 36rpx;
		background: #FF6B35;
		color: #FFF;
		font-size: 20rpx;
		font-weight: 600;
		border-radius: 50%;
		display: flex;
		align-items: center;
		justify-content: center;
	}

	.cart-bar-total {
		font-size: 36rpx;
		color: #FFF !important;
	}

	.cart-bar-right {
		display: flex;
		align-items: center;
		background: linear-gradient(135deg, #FF6B35, #FF8F65);
		color: #FFF;
		padding: 16rpx 32rpx;
		border-radius: 40rpx;
		font-size: 28rpx;
		font-weight: 600;

		.cart-bar-arrow {
			font-size: 36rpx;
			margin-left: 6rpx;
		}
	}
</style>