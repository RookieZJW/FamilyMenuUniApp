<template>
	<view class="home-page">
		<!-- 自定义导航栏 -->
		<NavBar>
			<template #title>
				<view class="home-nav-title">
					<text class="nav-location">📍</text>
					<text class="nav-address ellipsis" @tap="$navigateTo('/pages/address/list')">
						{{ currentAddress || '请添加收货地址' }}
					</text>
					<text class="nav-arrow">▾</text>
				</view>
			</template>
			<template #right>
				<view class="nav-right-icons">
					<text class="nav-icon" @tap="$navigateTo('/pages/search/index')">🔍</text>
					<view class="notification-bell" @tap="$navigateTo('/pages/notification/list')">
						<text class="nav-icon">🔔</text>
						<view class="bell-badge" v-if="unreadCount > 0">{{ unreadCount > 99 ? '99+' : unreadCount }}
						</view>
					</view>
				</view>
			</template>
		</NavBar>

		<!-- 可滚动内容 -->
		<scroll-view class="home-content" scroll-y enhanced :show-scrollbar="false" :refresher-enabled="true"
			@refresherrefresh="onRefresh">
			<!-- 搜索栏 -->
			<view class="search-bar" @tap="$navigateTo('/pages/search/index')">
				<text class="search-icon">🔍</text>
				<text class="search-placeholder">搜索商家或菜品...</text>
			</view>

			<!-- Banner 轮播 -->
			<swiper class="banner-swiper" :indicator-dots="true" :autoplay="true" :interval="4000" :duration="500"
				circular>
				<swiper-item v-for="(banner, idx) in banners" :key="idx" @tap="handleBannerTap(banner)">
					<view class="banner-slide" :style="{ background: banner.bgColor }">
						<view class="banner-text">
							<text class="banner-title">{{ banner.title }}</text>
							<text class="banner-sub">{{ banner.subtitle }}</text>
						</view>
						<text class="banner-emoji">{{ banner.emoji }}</text>
					</view>
				</swiper-item>
			</swiper>

			<!-- 服务类型入口 -->
			<view class="service-section">
				<view class="service-card" v-for="svc in serviceTypes" :key="svc.id"
					:style="{ background: svc.bgColor }"
					@tap="$navigateTo('/pages/merchant/list', { serviceType: svc.id })">
					<text class="service-icon">{{ svc.icon }}</text>
					<view class="service-info">
						<text class="service-title">{{ svc.name }}</text>
						<text class="service-desc">{{ svc.desc }}</text>
					</view>
					<text class="service-arrow">›</text>
				</view>
			</view>

			<!-- 推荐商家 -->
			<view class="section">
				<view class="section-header">
					<text class="section-title">🏪 推荐商家</text>
					<text class="section-more" @tap="$navigateTo('/pages/merchant/list')">更多 ›</text>
				</view>
				<view class="merchant-scroll" v-if="homeData.merchants && homeData.merchants.length">
					<scroll-view scroll-x class="merchant-x-scroll" :show-scrollbar="false">
						<view class="merchant-mini-card" v-for="m in homeData.merchants" :key="m._id"
							@tap="$navigateTo('/pages/merchant/detail', { id: m._id })">
							<view class="mini-card-img-wrap">
								<text class="mini-card-emoji">{{ m.logo || '🏪' }}</text>
								<text class="mini-card-rating">⭐{{ m.rating || '5.0' }}</text>
							</view>
							<text class="mini-card-name ellipsis">{{ m.name }}</text>
							<text class="mini-card-desc ellipsis">{{ m.cuisine_type || m.description }}</text>
							<text class="mini-card-info">
								{{ m.delivery_fee === 0 ? '免配送费' : '¥' + m.delivery_fee }} · {{ m.total_sales || 0 }}单
							</text>
						</view>
					</scroll-view>
				</view>
				<view v-else class="loading-state">
					<view class="loading-icon"></view>
				</view>
			</view>

			<!-- 热门菜品 -->
			<view class="section">
				<view class="section-header">
					<text class="section-title">🔥 热门菜品</text>
				</view>
				<view class="dish-grid" v-if="homeData.hotDishes && homeData.hotDishes.length">
					<view class="dish-mini-card" v-for="dish in homeData.hotDishes" :key="dish._id"
						@tap="$navigateTo('/pages/merchant/detail', { id: dish.merchant_id })">
						<view class="dish-mini-img">
							<text class="dish-mini-emoji">{{ getDishEmoji(dish.name) }}</text>
						</view>
						<view class="dish-mini-info">
							<text class="dish-mini-name ellipsis-2">{{ dish.name }}</text>
							<text class="dish-mini-price price">{{ dish.price }}</text>
							<text class="dish-mini-sales">已售{{ dish.sales || 0 }}</text>
						</view>
					</view>
				</view>
				<view v-else class="loading-state">
					<view class="loading-icon"></view>
				</view>
			</view>

			<!-- 底部安全距离 -->
			<view style="height: 40rpx;"></view>
		</scroll-view>
	</view>
</template>

<script>
	import {
		mapGetters,
		mapState,
		mapActions
	} from 'vuex'
	import NavBar from '@/components/NavBar.vue'
	import {
		SERVICE_TYPE_MAP,
		getImageUrl
	} from '@/utils/index.js'
	import merchantApi from '@/api/merchant.js'

	export default {
		components: {
			NavBar
		},
		data() {
			return {
				currentAddress: '',
				banners: [{
						title: '新鲜食材',
						subtitle: '产地直供，当日送达',
						emoji: '🥬',
						bgColor: 'linear-gradient(135deg, #E8F5E9, #C8E6C9)',
						link: 'merchantList',
						params: {
							serviceType: 1
						}
					},
					{
						title: '名厨上门',
						subtitle: '星级体验，味蕾盛宴',
						emoji: '👨‍🍳',
						bgColor: 'linear-gradient(135deg, #FFF3E0, #FFE0B2)',
						link: 'merchantList',
						params: {
							serviceType: 3
						}
					},
					{
						title: '家庭共享',
						subtitle: '一起点餐，欢乐加倍',
						emoji: '👨‍👩‍👧‍👦',
						bgColor: 'linear-gradient(135deg, #E3F2FD, #BBDEFB)',
						link: 'family',
						params: {}
					}
				],
				serviceTypes: Object.entries(SERVICE_TYPE_MAP).map(([id, svc]) => ({
					id: Number(id),
					...svc,
					bgColor: id === '1' ? 'linear-gradient(135deg, #F1F8E9, #DCEDC8)' : id === '2' ?
						'linear-gradient(135deg, #FFF8E1, #FFECB3)' :
						'linear-gradient(135deg, #FCE4EC, #F8BBD9)'
				})),
				homeData: {
					merchants: [],
					hotDishes: []
				}
			}
		},
		computed: {
			...mapGetters(['isLogin', 'userPhone']),
			...mapState(['unreadCount'])
		},
		onLoad() {
			if (!this.isLogin) {
				uni.reLaunch({
					url: '/pages/login/login'
				})
				return
			}
			this.loadHomeData()
			this.loadDefaultAddress()
			this.$store.dispatch('fetchUnreadCount')
		},
		onShow() {
			if (this.isLogin) {
				this.loadDefaultAddress()
				this.$store.dispatch('fetchUnreadCount')
			}
		},
		methods: {
			async loadHomeData() {
				try {
					const res = await merchantApi.getHomeData()
					if (res.code === 0) {
						this.homeData = res.data
					}
				} catch (e) {
					console.error('加载首页数据失败:', e)
				}
			},
			loadDefaultAddress() {
				const addresses = uni.getStorageSync('family_menu_addresses') || []
				const defaultAddr = addresses.find((a) => a.is_default) || addresses[0]
				if (defaultAddr) {
					this.currentAddress = defaultAddr.detail || '已选择地址'
				}
			},
			getDishEmoji(name) {
				const emojiMap = {
					'鱼': '🐟',
					'肉': '🥩',
					'鸡': '🍗',
					'虾': '🦐',
					'菜': '🥬',
					'面': '🍜',
					'汤': '🥣',
					'蛋': '🥚',
					'豆': '🫘',
					'粉': '🍜',
					'套餐': '🍽️',
					'烧': '🍖'
				}
				for (const [key, emoji] of Object.entries(emojiMap)) {
					if (name.includes(key)) return emoji
				}
				return '🍽️'
			},
			handleBannerTap(banner) {
				if (banner.link === 'merchantList') {
					this.$navigateTo('/pages/merchant/list', banner.params)
				} else if (banner.link === 'family') {
					uni.switchTab({
						url: '/pages/family/index'
					})
				}
			},
			async onRefresh() {
				await this.loadHomeData()
			}
		}
	}
</script>

<style lang="scss" scoped>
	.home-page {
		min-height: 100vh;
		background: #F5F6FA;
		padding-top: 0;
		padding-bottom: calc(100rpx + env(safe-area-inset-bottom, 0px));
	}

	/* 导航栏自定义标题 */
	.home-nav-title {
		display: flex;
		align-items: center;
		background: rgba(255, 255, 255, 0.2);
		border-radius: 30rpx;
		padding: 8rpx 20rpx;
		max-width: 320rpx;

		.nav-location {
			font-size: 22rpx;
			margin-right: 6rpx;
		}

		.nav-address {
			font-size: 24rpx;
			color: #FFF;
			max-width: 200rpx;
		}

		.nav-arrow {
			font-size: 22rpx;
			color: rgba(255, 255, 255, 0.7);
			margin-left: 4rpx;
		}
	}

	.nav-right-icons {
		display: flex;
		align-items: center;
		gap: 20rpx;
		padding-right: 4rpx;
	}

	.nav-icon {
		font-size: 36rpx;
	}

	.notification-bell {
		position: relative;

		.bell-badge {
			position: absolute;
			top: -6rpx;
			right: -8rpx;
			min-width: 28rpx;
			height: 28rpx;
			background: #FA5151;
			color: #FFF;
			font-size: 16rpx;
			border-radius: 14rpx;
			display: flex;
			align-items: center;
			justify-content: center;
			padding: 0 5rpx;
			border: 2rpx solid #FFF;
		}
	}

	.home-content {
		height: calc(100vh - var(--status-bar-height, 0px) - 32px);
	}

	/* 搜索栏 */
	.search-bar {
		display: flex;
		align-items: center;
		background: #FFFFFF;
		margin: 16rpx 20rpx;
		padding: 16rpx 24rpx;
		border-radius: 40rpx;
		box-shadow: 0 2rpx 12rpx rgba(0, 0, 0, 0.04);

		.search-icon {
			font-size: 32rpx;
			margin-right: 12rpx;
		}

		.search-placeholder {
			color: #CCC;
			font-size: 28rpx;
			flex: 1;
		}
	}

	/* Banner */
	.banner-swiper {
		height: 240rpx;
		margin: 0 20rpx 24rpx;
	}

	.banner-slide {
		display: flex;
		align-items: center;
		justify-content: space-between;
		padding: 30rpx 40rpx;
		border-radius: 24rpx;
		height: 100%;
		box-sizing: border-box;
	}

	.banner-text {
		display: flex;
		flex-direction: column;
	}

	.banner-title {
		font-size: 38rpx;
		font-weight: 700;
		color: #1A1A1A;
		margin-bottom: 10rpx;
	}

	.banner-sub {
		font-size: 26rpx;
		color: #666;
	}

	.banner-emoji {
		font-size: 100rpx;
	}

	/* 服务类型 */
	.service-section {
		display: flex;
		flex-direction: column;
		gap: 16rpx;
		padding: 0 20rpx;
		margin-bottom: 24rpx;
	}

	.service-card {
		display: flex;
		align-items: center;
		padding: 28rpx 24rpx;
		border-radius: 20rpx;
		transition: transform 0.2s;

		&:active {
			transform: scale(0.98);
		}
	}

	.service-icon {
		font-size: 56rpx;
		margin-right: 20rpx;
	}

	.service-info {
		flex: 1;
		display: flex;
		flex-direction: column;
	}

	.service-title {
		font-size: 30rpx;
		font-weight: 600;
		color: #1A1A1A;
		margin-bottom: 6rpx;
	}

	.service-desc {
		font-size: 24rpx;
		color: #888;
	}

	.service-arrow {
		font-size: 40rpx;
		color: #CCC;
	}

	/* 通用区块 */
	.section {
		margin-bottom: 30rpx;
	}

	.section-header {
		display: flex;
		align-items: center;
		justify-content: space-between;
		padding: 0 20rpx;
		margin-bottom: 16rpx;
	}

	.section-title {
		font-size: 34rpx;
		font-weight: 700;
		color: #1A1A1A;
	}

	.section-more {
		font-size: 26rpx;
		color: #FF6B35;
	}

	/* 推荐商家横滚 */
	.merchant-x-scroll {
		white-space: nowrap;
		padding: 0 10rpx;
	}

	.merchant-mini-card {
		display: inline-flex;
		flex-direction: column;
		width: 220rpx;
		background: #FFF;
		border-radius: 20rpx;
		padding: 20rpx;
		margin: 0 10rpx;
		box-shadow: 0 2rpx 10rpx rgba(0, 0, 0, 0.04);

		&:active {
			transform: scale(0.97);
		}
	}

	.mini-card-img-wrap {
		display: flex;
		align-items: center;
		justify-content: space-between;
		margin-bottom: 12rpx;
	}

	.mini-card-emoji {
		font-size: 52rpx;
	}

	.mini-card-rating {
		font-size: 22rpx;
		color: #FF6B35;
		font-weight: 600;
	}

	.mini-card-name {
		font-size: 28rpx;
		font-weight: 600;
		color: #1A1A1A;
		margin-bottom: 6rpx;
	}

	.mini-card-desc {
		font-size: 22rpx;
		color: #999;
		margin-bottom: 6rpx;
	}

	.mini-card-info {
		font-size: 20rpx;
		color: #B0B0B0;
	}

	/* 热门菜品网格 */
	.dish-grid {
		display: flex;
		flex-wrap: wrap;
		padding: 0 10rpx;
	}

	.dish-mini-card {
		width: calc(50% - 20rpx);
		margin: 0 10rpx 20rpx;
		background: #FFF;
		border-radius: 20rpx;
		overflow: hidden;
		box-shadow: 0 2rpx 10rpx rgba(0, 0, 0, 0.04);

		&:active {
			transform: scale(0.98);
		}
	}

	.dish-mini-img {
		width: 100%;
		height: 180rpx;
		background: linear-gradient(135deg, #FFF5F0, #FFEBE0);
		display: flex;
		align-items: center;
		justify-content: center;
	}

	.dish-mini-emoji {
		font-size: 72rpx;
	}

	.dish-mini-info {
		padding: 16rpx;
	}

	.dish-mini-name {
		font-size: 26rpx;
		color: #333;
		margin-bottom: 8rpx;
		line-height: 1.3;
		min-height: 68rpx;
	}

	.dish-mini-price {
		font-size: 30rpx;
		margin-right: 8rpx;
	}

	.dish-mini-sales {
		font-size: 22rpx;
		color: #B0B0B0;
	}
</style>