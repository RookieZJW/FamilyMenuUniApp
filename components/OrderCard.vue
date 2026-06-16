<template>
	<view class="order-card" @tap="handleClick">
		<!-- 订单头部 -->
		<view class="order-header">
			<view class="order-merchant">
				<text class="merchant-icon">🏪</text>
				<text class="merchant-name ellipsis">{{ order.merchant_name || '商家' }}</text>
			</view>
			<view class="order-status" :style="{ color: statusInfo.color }">
				<text>{{ statusInfo.icon }} {{ statusInfo.label }}</text>
			</view>
		</view>

		<!-- 订单商品预览 -->
		<view class="order-items-preview" v-if="order.items && order.items.length">
			<view class="preview-item" v-for="(item, idx) in order.items.slice(0, 3)" :key="idx">
				<image class="preview-img" :src="item.dish_image || '/static/images/default-dish.png'"
					mode="aspectFill" />
				<text class="preview-name ellipsis">{{ item.dish_name }}</text>
				<text class="preview-num">x{{ item.quantity }}</text>
			</view>
			<text class="preview-more" v-if="order.items.length > 3">
				等{{ order.items.length }}件商品
			</text>
		</view>
		<view class="order-items-preview" v-else>
			<text class="preview-placeholder">暂无商品信息</text>
		</view>

		<!-- 服务类型 & 时间 -->
		<view class="order-meta">
			<text class="meta-service">{{ order.service_name || '配送' }}</text>
			<text class="meta-time" v-if="order.create_time">{{ order.create_time }}</text>
		</view>

		<!-- 订单底部 -->
		<view class="order-footer">
			<text class="order-total">
				共{{ order.items ? order.items.reduce((s, i) => s + i.quantity, 0) : 0 }}件
				合计：<text class="price">{{ order.pay_amount || order.total_amount }}</text>
			</text>
			<!-- 操作按钮 -->
			<view class="order-actions" v-if="showActions">
				<button class="btn btn-sm btn-outline" v-if="order.status === 1" @tap.stop="handlePay">去支付</button>
				<button class="btn btn-sm btn-outline" v-if="order.status === 1 || order.status === 2"
					@tap.stop="handleCancel">取消订单</button>
				<button class="btn btn-sm btn-primary"
					v-if="order.status === 4 || order.status === 5 || order.status === 6"
					@tap.stop="handleConfirm">确认收货</button>
				<button class="btn btn-sm btn-outline" v-if="order.status === 7 && !order.review"
					@tap.stop="handleReview">评价</button>
				<button class="btn btn-sm btn-primary" v-if="order.is_need_pay_approval && isParent"
					@tap.stop="handlePayForChild">代付</button>
			</view>
		</view>

		<!-- 代付标志 -->
		<view class="approval-tag" v-if="order.is_need_pay_approval">
			<text>👶 待家长代付</text>
		</view>
	</view>
</template>

<script>
	import {
		ORDER_STATUS_MAP
	} from '@/utils/index.js'

	export default {
		name: 'OrderCard',
		props: {
			order: {
				type: Object,
				required: true
			},
			showActions: {
				type: Boolean,
				default: true
			},
			isParent: {
				type: Boolean,
				default: false
			}
		},
		computed: {
			statusInfo() {
				return ORDER_STATUS_MAP[this.order.status] || {
					label: '未知',
					color: '#999',
					icon: '❓'
				}
			}
		},
		methods: {
			handleClick() {
				this.$emit('click', this.order)
			},
			handlePay() {
				this.$emit('pay', this.order)
			},
			handleCancel() {
				this.$emit('cancel', this.order)
			},
			handleConfirm() {
				this.$emit('confirm', this.order)
			},
			handleReview() {
				this.$emit('review', this.order)
			},
			handlePayForChild() {
				this.$emit('pay-for-child', this.order)
			}
		}
	}
</script>

<style lang="scss" scoped>
	.order-card {
		background: #FFFFFF;
		border-radius: 20rpx;
		padding: 24rpx;
		margin: 16rpx 20rpx;
		box-shadow: 0 2rpx 12rpx rgba(0, 0, 0, 0.04);

		&:active {
			transform: scale(0.99);
		}
	}

	.order-header {
		display: flex;
		align-items: center;
		justify-content: space-between;
		padding-bottom: 16rpx;
		border-bottom: 1rpx solid #F5F5F5;
	}

	.order-merchant {
		display: flex;
		align-items: center;
		flex: 1;

		.merchant-icon {
			font-size: 32rpx;
			margin-right: 8rpx;
		}

		.merchant-name {
			font-size: 30rpx;
			font-weight: 600;
			color: #1A1A1A;
		}
	}

	.order-status {
		font-size: 26rpx;
		font-weight: 500;
		flex-shrink: 0;
	}

	.order-items-preview {
		padding: 16rpx 0;
		display: flex;
		flex-wrap: wrap;
		gap: 12rpx;
	}

	.preview-item {
		display: flex;
		align-items: center;
		background: #F8F9FB;
		border-radius: 10rpx;
		padding: 8rpx 12rpx;
		gap: 8rpx;
	}

	.preview-img {
		width: 48rpx;
		height: 48rpx;
		border-radius: 8rpx;
		flex-shrink: 0;
	}

	.preview-name {
		font-size: 24rpx;
		color: #666;
		max-width: 140rpx;
	}

	.preview-num {
		font-size: 22rpx;
		color: #999;
	}

	.preview-more {
		font-size: 24rpx;
		color: #999;
		align-self: center;
	}

	.preview-placeholder {
		font-size: 24rpx;
		color: #CCC;
	}

	.order-meta {
		display: flex;
		gap: 20rpx;
		padding: 12rpx 0;
	}

	.meta-service {
		font-size: 24rpx;
		color: #FF6B35;
		background: rgba(255, 107, 53, 0.08);
		padding: 4rpx 14rpx;
		border-radius: 6rpx;
	}

	.meta-time {
		font-size: 24rpx;
		color: #B0B0B0;
	}

	.order-footer {
		display: flex;
		align-items: center;
		justify-content: space-between;
		padding-top: 12rpx;
		border-top: 1rpx solid #F5F5F5;
	}

	.order-total {
		font-size: 26rpx;
		color: #666;

		.price {
			font-size: 30rpx;
		}
	}

	.order-actions {
		display: flex;
		gap: 12rpx;

		.btn-sm {
			height: 56rpx;
			padding: 0 22rpx;
			font-size: 24rpx;
			border-radius: 28rpx;
		}
	}

	.approval-tag {
		display: inline-flex;
		align-items: center;
		margin-top: 12rpx;
		background: rgba(250, 81, 81, 0.08);
		border-radius: 8rpx;
		padding: 6rpx 14rpx;

		text {
			font-size: 22rpx;
			color: #FA5151;
		}
	}
</style>