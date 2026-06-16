<template>
	<view class="merchant-card" @tap="handleClick">
		<!-- 商家头部 -->
		<view class="merchant-header">
			<view class="merchant-logo-wrap">
				<text class="merchant-logo-emoji">{{ merchant.logo || '🏪' }}</text>
			</view>
			<view class="merchant-info">
				<text class="merchant-name ellipsis">{{ merchant.name }}</text>
				<view class="merchant-tags">
					<text class="tag tag-primary" v-if="merchant.cuisine_type">{{ merchant.cuisine_type }}</text>
					<text class="tag tag-warning" v-if="merchant.rating >= 4.5">高评分</text>
				</view>
			</view>
			<view class="merchant-rating">
				<text class="rating-star">⭐</text>
				<text class="rating-num">{{ merchant.rating || '5.0' }}</text>
			</view>
		</view>

		<!-- 服务标签 -->
		<view class="merchant-services" v-if="serviceList.length > 0">
			<view class="service-tag" v-for="svc in serviceList" :key="svc.value">
				<text>{{ svc.icon }} {{ svc.label }}</text>
			</view>
		</view>

		<!-- 底部信息 -->
		<view class="merchant-footer">
			<text class="footer-item" v-if="merchant.delivery_fee !== undefined">
				{{ merchant.delivery_fee === 0 ? '🆓 免配送费' : '🚀 配送费¥' + merchant.delivery_fee }}
			</text>
			<text class="footer-item" v-if="merchant.min_order_amount">
				📋 起送¥{{ merchant.min_order_amount }}
			</text>
			<text class="footer-item" v-if="merchant.total_sales">
				📈 已售{{ merchant.total_sales }}+
			</text>
		</view>

		<!-- 描述 -->
		<text class="merchant-desc ellipsis" v-if="merchant.description">{{ merchant.description }}</text>
	</view>
</template>

<script>
	import {
		SERVICE_TYPE_MAP
	} from '@/utils/index.js'

	export default {
		name: 'MerchantCard',
		props: {
			merchant: {
				type: Object,
				required: true
			}
		},
		computed: {
			serviceList() {
				if (!this.merchant.services) return []
				const services = this.merchant.services.split(',').map((s) => s.trim())
				return services
					.map((s) => {
						const found = Object.values(SERVICE_TYPE_MAP).find((t) => t.label === s)
						return found ?
							{
								label: found.label,
								icon: found.icon,
								value: s
							} :
							{
								label: s,
								icon: '📦',
								value: s
							}
					})
					.filter(Boolean)
			}
		},
		methods: {
			handleClick() {
				this.$emit('click', this.merchant)
			}
		}
	}
</script>

<style lang="scss" scoped>
	.merchant-card {
		background: #FFFFFF;
		border-radius: 20rpx;
		padding: 24rpx;
		margin-bottom: 20rpx;
		box-shadow: 0 2rpx 12rpx rgba(0, 0, 0, 0.04);
		transition: transform 0.2s;

		&:active {
			transform: scale(0.98);
		}
	}

	.merchant-header {
		display: flex;
		align-items: center;
	}

	.merchant-logo-wrap {
		width: 80rpx;
		height: 80rpx;
		border-radius: 16rpx;
		background: linear-gradient(135deg, #FFF3EF, #FFE8DE);
		display: flex;
		align-items: center;
		justify-content: center;
		flex-shrink: 0;
	}

	.merchant-logo-emoji {
		font-size: 44rpx;
	}

	.merchant-info {
		flex: 1;
		margin-left: 16rpx;
	}

	.merchant-name {
		font-size: 32rpx;
		font-weight: 600;
		color: #1A1A1A;
		display: block;
		margin-bottom: 8rpx;
	}

	.merchant-tags {
		display: flex;
		gap: 8rpx;
	}

	.merchant-rating {
		display: flex;
		align-items: center;
		flex-shrink: 0;

		.rating-star {
			font-size: 24rpx;
			margin-right: 4rpx;
		}

		.rating-num {
			font-size: 28rpx;
			font-weight: 600;
			color: #FF6B35;
		}
	}

	.merchant-services {
		display: flex;
		flex-wrap: wrap;
		gap: 10rpx;
		margin-top: 16rpx;
	}

	.service-tag {
		background: rgba(255, 107, 53, 0.06);
		border: 1rpx solid rgba(255, 107, 53, 0.2);
		border-radius: 20rpx;
		padding: 6rpx 16rpx;
		font-size: 22rpx;
		color: #FF6B35;
	}

	.merchant-footer {
		display: flex;
		flex-wrap: wrap;
		gap: 20rpx;
		margin-top: 16rpx;
		padding-top: 12rpx;
		border-top: 1rpx solid #F5F5F5;
	}

	.footer-item {
		font-size: 22rpx;
		color: #999;
	}

	.merchant-desc {
		margin-top: 12rpx;
		font-size: 24rpx;
		color: #B0B0B0;
		line-height: 1.4;
	}
</style>