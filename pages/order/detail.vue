<template>
	<view class="order-detail-page">
		<NavBar title="订单详情" :showBack="true" />

		<!-- 订单状态卡片 -->
		<view class="status-card">
			<text class="status-icon">{{ orderInfo.statusInfo?.icon || '📝' }}</text>
			<text class="status-label" :style="{ color: orderInfo.statusInfo?.color }">
				{{ orderInfo.statusInfo?.label || '加载中...' }}
			</text>
			<text class="status-desc">{{ statusDesc }}</text>
		</view>

		<!-- 地址信息 -->
		<view class="info-card" v-if="orderInfo.contact_name">
			<view class="info-row">
				<text class="info-icon">📍</text>
				<view class="info-content">
					<text class="info-title">{{ orderInfo.contact_name }} {{ orderInfo.contact_phone }}</text>
					<text class="info-sub">{{ orderInfo.address_info }}</text>
				</view>
			</view>
		</view>

		<!-- 商家信息 -->
		<view class="info-card">
			<view class="info-row">
				<text class="info-icon">🏪</text>
				<view class="info-content">
					<text class="info-title">{{ orderInfo.merchant_name }}</text>
					<text class="info-sub">{{ orderInfo.service_name }}</text>
				</view>
			</view>
		</view>

		<!-- 商品列表 -->
		<view class="items-card">
			<text class="card-title">📋 订单商品</text>
			<view class="item-row" v-for="item in (orderInfo.items || [])" :key="item._id">
				<image class="item-img" :src="item.dish_image || '/static/images/default-dish.png'" mode="aspectFill" />
				<view class="item-info">
					<text class="item-name ellipsis">{{ item.dish_name }}</text>
				</view>
				<text class="item-price price">{{ item.price }}</text>
				<text class="item-qty">x{{ item.quantity }}</text>
				<text class="item-amount price">{{ item.amount }}</text>
			</view>
		</view>

		<!-- 费用明细 -->
		<view class="info-card">
			<text class="card-title">💰 费用明细</text>
			<view class="fee-row">
				<text>商品小计</text>
				<text class="price">{{ (orderInfo.total_amount || 0).toFixed(2) }}</text>
			</view>
			<view class="fee-row">
				<text>配送费</text>
				<text>{{ (orderInfo.delivery_fee || 0) === 0 ? '免费' : '¥' + orderInfo.delivery_fee }}</text>
			</view>
			<view class="fee-row">
				<text>优惠</text>
				<text>-¥{{ (orderInfo.discount_amount || 0).toFixed(2) }}</text>
			</view>
			<view class="fee-row fee-total">
				<text>实付金额</text>
				<text class="price" style="font-size: 34rpx;">{{ (orderInfo.pay_amount || 0).toFixed(2) }}</text>
			</view>
			<!-- 代付信息 -->
			<view class="pay-info" v-if="orderInfo.payment">
				<text>支付方式：{{ orderInfo.is_need_pay_approval ? '家长代付' : '在线支付' }}</text>
				<text>支付时间：{{ orderInfo.pay_time || '' }}</text>
			</view>
		</view>

		<!-- 订单信息 -->
		<view class="info-card">
			<text class="card-title">📄 订单信息</text>
			<view class="info-row-plain">
				<text class="plain-label">订单编号</text>
				<text class="plain-value">{{ orderInfo.order_no }}</text>
			</view>
			<view class="info-row-plain">
				<text class="plain-label">创建时间</text>
				<text class="plain-value">{{ orderInfo.create_time }}</text>
			</view>
			<view class="info-row-plain" v-if="orderInfo.appointment_time">
				<text class="plain-label">预约时间</text>
				<text class="plain-value">{{ orderInfo.appointment_time }}</text>
			</view>
			<view class="info-row-plain" v-if="orderInfo.remark">
				<text class="plain-label">备注</text>
				<text class="plain-value">{{ orderInfo.remark }}</text>
			</view>
		</view>

		<!-- 底部操作按钮 -->
		<view class="action-bar" v-if="showActions">
			<button class="btn btn-primary btn-block" v-if="orderInfo.status === 1" @tap="handlePay">去支付
				¥{{ orderInfo.pay_amount }}</button>
			<button class="btn btn-danger btn-block" v-if="orderInfo.status === 1 || orderInfo.status === 2"
				@tap="handleCancel">取消订单</button>
			<button class="btn btn-primary btn-block"
				v-if="orderInfo.status === 4 || orderInfo.status === 5 || orderInfo.status === 6"
				@tap="handleConfirm">确认收货</button>
			<button class="btn btn-primary btn-block" v-if="orderInfo.status === 7 && !orderInfo.review"
				@tap="$navigateTo('/pages/review/edit', { orderId: orderInfo._id, merchantId: orderInfo.merchant_id })">评价订单</button>
		</view>

		<view style="height: 120rpx;"></view>
	</view>
</template>

<script>
	import NavBar from '@/components/NavBar.vue'
import { mapGetters } from 'vuex'
	import {
		ORDER_STATUS_MAP
	} from '@/utils/index.js'
	import orderApi from '@/api/order.js'

	export default {
		components: {
			NavBar
		},
		data() {
			return {
				orderInfo: {
					statusInfo: {
						label: '加载中...',
						color: '#999',
						icon: '📝'
					}
				}
			}
		},
		computed: {
			statusDesc() {
				const descs = {
					1: '请尽快完成支付',
					2: '等待商家接单中',
					3: '商家已接单，正在准备',
					4: '商品正在配送中',
					5: '等待厨师上门服务',
					6: '厨师正在为您服务',
					7: '订单已完成',
					8: '订单已取消'
				}
				return descs[this.orderInfo.status] || ''
			},
			showActions() {
				return [1, 2, 4, 5, 6, 7].includes(this.orderInfo.status)
			}
		},
		onLoad(options) {
			const orderId = options.id
			if (!orderId) {
				this.$showToast('订单ID无效')
				setTimeout(() => this.$goBack(), 1500)
				return
			}
			this.loadDetail(orderId)
		},
		methods: {
			async loadDetail(orderId) {
				try {
					const res = await orderApi.getOrderDetail(orderId)
					if (res.code === 0) {
						this.orderInfo = {
							...res.data,
							statusInfo: ORDER_STATUS_MAP[res.data.status] || ORDER_STATUS_MAP[1]
						}
					} else {
						this.$showToast(res.message || '加载失败')
					}
				} catch (e) {
					console.error('加载订单详情失败:', e)
				}
			},
			async handlePay() {
				const confirm = await this.$showModal('确认支付', `确认支付 ¥${this.orderInfo.pay_amount}？`)
				if (!confirm) return
				try {
					const res = await orderApi.payOrder(this.orderInfo._id)
					if (res.code === 0) {
						this.$showToast('支付成功！')
						this.loadDetail(this.orderInfo._id)
					}
				} catch (e) {
					this.$showToast('支付失败')
				}
			},
			async handleCancel() {
				const confirm = await this.$showModal('取消订单', '确定要取消该订单吗？')
				if (!confirm) return
				try {
					const res = await orderApi.cancelOrder(this.orderInfo._id)
					if (res.code === 0) {
						this.$showToast('订单已取消')
						this.loadDetail(this.orderInfo._id)
					}
				} catch (e) {
					this.$showToast('取消失败')
				}
			},
			async handleConfirm() {
				const confirm = await this.$showModal('确认收货', '确认已收到商品？')
				if (!confirm) return
				try {
					const res = await orderApi.confirmOrder(this.orderInfo._id)
					if (res.code === 0) {
						this.$showToast('已确认收货')
						this.loadDetail(this.orderInfo._id)
					}
				} catch (e) {
					this.$showToast('操作失败')
				}
			}
		}
	}
</script>

<style lang="scss" scoped>
	.order-detail-page {
		min-height: 100vh;
		width: 100%;
		overflow-x: hidden;
		background: #F5F6FA;
		padding-top: 0;
	}

	.status-card {
		background: linear-gradient(135deg, #FF6B35, #FF8F65);
		margin: 16rpx 20rpx;
		padding: 40rpx;
		border-radius: 20rpx;
		display: flex;
		flex-direction: column;
		align-items: center;
		color: #FFF;
	}

	.status-icon {
		font-size: 64rpx;
		margin-bottom: 12rpx;
	}

	.status-label {
		font-size: 36rpx;
		font-weight: 700;
		margin-bottom: 8rpx;
	}

	.status-desc {
		font-size: 26rpx;
		opacity: 0.9;
	}

	.info-card {
		background: #FFF;
		margin: 16rpx 20rpx;
		padding: 24rpx;
		border-radius: 20rpx;
		box-shadow: 0 2rpx 8rpx rgba(0, 0, 0, 0.03);
	}

	.info-row {
		display: flex;
		align-items: flex-start;
	}

	.info-icon {
		font-size: 32rpx;
		margin-right: 16rpx;
		margin-top: 4rpx;
	}

	.info-content {
		flex: 1;
		display: flex;
		flex-direction: column;
	}

	.info-title {
		font-size: 30rpx;
		font-weight: 600;
		color: #1A1A1A;
		margin-bottom: 6rpx;
	}

	.info-sub {
		font-size: 26rpx;
		color: #999;
	}

	.card-title {
		font-size: 30rpx;
		font-weight: 700;
		color: #1A1A1A;
		margin-bottom: 16rpx;
	}

	.items-card {
		background: #FFF;
		margin: 16rpx 20rpx;
		padding: 24rpx;
		border-radius: 20rpx;
	}

	.item-row {
		display: flex;
		align-items: center;
		padding: 16rpx 0;

		&+.item-row {
			border-top: 1rpx solid #F5F5F5;
		}
	}

	.item-img {
		width: 72rpx;
		height: 72rpx;
		border-radius: 10rpx;
		flex-shrink: 0;
	}

	.item-info {
		flex: 1;
		margin: 0 12rpx;
	}

	.item-name {
		font-size: 26rpx;
		color: #333;
	}

	.item-price {
		font-size: 26rpx;
		margin-right: 8rpx;
	}

	.item-qty {
		font-size: 24rpx;
		color: #999;
		margin-right: 12rpx;
	}

	.item-amount {
		font-size: 28rpx;
	}

	.fee-row {
		display: flex;
		align-items: center;
		justify-content: space-between;
		padding: 10rpx 0;
		font-size: 26rpx;
		color: #666;
	}

	.fee-total {
		border-top: 1rpx solid #F0F0F0;
		padding-top: 16rpx;
		margin-top: 8rpx;
		font-weight: 700;
		color: #1A1A1A;
	}

	.pay-info {
		margin-top: 16rpx;
		padding-top: 16rpx;
		border-top: 1rpx solid #F0F0F0;
		display: flex;
		justify-content: space-between;
		font-size: 24rpx;
		color: #999;
	}

	.info-row-plain {
		display: flex;
		align-items: center;
		justify-content: space-between;
		padding: 12rpx 0;

		&+.info-row-plain {
			border-top: 1rpx solid #F5F5F5;
		}
	}

	.plain-label {
		font-size: 26rpx;
		color: #999;
	}

	.plain-value {
		font-size: 26rpx;
		color: #333;
	}

	.action-bar {
		position: fixed;
		bottom: 0;
		left: 0;
		right: 0;
		max-width: 450px;
		margin: 0 auto;
		padding: 16rpx 20rpx;
		background: #FFF;
		box-shadow: 0 -4rpx 20rpx rgba(0, 0, 0, 0.06);
		display: flex;
		gap: 16rpx;
		z-index: 100;
		padding-bottom: calc(16rpx + env(safe-area-inset-bottom, 0px));
		box-sizing: border-box;
	}
</style>