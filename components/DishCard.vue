<template>
	<view class="dish-card" @tap="handleClick">
		<!-- 菜品图片 -->
		<view class="dish-image-wrap">
			<image class="dish-image" :src="dish.image || '/static/images/default-dish.png'" mode="aspectFill"
				lazy-load />
			<!-- 库存不足遮罩 -->
			<view class="dish-sold-out" v-if="dish.stock <= 0">
				<text>已售罄</text>
			</view>
			<!-- 销量标签 -->
			<view class="dish-sales-tag" v-if="dish.sales > 100 && dish.stock > 0">
				<text>热销 {{ dish.sales }}+</text>
			</view>
		</view>

		<!-- 菜品信息 -->
		<view class="dish-info">
			<text class="dish-name ellipsis">{{ dish.name }}</text>
			<text class="dish-desc ellipsis" v-if="dish.description">{{ dish.description }}</text>

			<view class="dish-bottom">
				<text class="dish-price price">{{ dish.price }}</text>
				<!-- 加减按钮 -->
				<view class="dish-actions" v-if="showActions && dish.stock > 0">
					<view class="action-btn minus" @tap.stop="handleMinus" v-if="quantity > 0">
						<text>−</text>
					</view>
					<text class="action-num" v-if="quantity > 0">{{ quantity }}</text>
					<view class="action-btn plus" :class="{ disabled: quantity >= dish.stock }" @tap.stop="handlePlus">
						<text>+</text>
					</view>
				</view>
				<!-- 直接加购按钮 -->
				<view class="add-btn" v-else-if="showAddBtn && dish.stock > 0" @tap.stop="handleAdd">
					<text>+</text>
				</view>
			</view>
		</view>
	</view>
</template>

<script>
	export default {
		name: 'DishCard',
		props: {
			dish: {
				type: Object,
				required: true
			},
			quantity: {
				type: Number,
				default: 0
			},
			showActions: {
				type: Boolean,
				default: false
			},
			showAddBtn: {
				type: Boolean,
				default: false
			}
		},
		methods: {
			handleClick() {
				if (this.dish.stock <= 0) return
				this.$emit('click', this.dish)
			},
			handlePlus() {
				if (this.quantity >= this.dish.stock) return
				this.$emit('update', this.dish, this.quantity + 1)
			},
			handleMinus() {
				this.$emit('update', this.dish, Math.max(0, this.quantity - 1))
			},
			handleAdd() {
				this.$emit('add', this.dish)
			}
		}
	}
</script>

<style lang="scss" scoped>
	.dish-card {
		display: flex;
		align-items: flex-start;
		padding: 20rpx 0;
		overflow: hidden;

		&+.dish-card {
			border-top: 1rpx solid #F5F5F5;
		}
	}

	.dish-image-wrap {
		position: relative;
		width: 160rpx;
		height: 160rpx;
		border-radius: 16rpx;
		overflow: hidden;
		flex-shrink: 0;
		background: #F5F5F5;
	}

	.dish-image {
		width: 100%;
		height: 100%;
	}

	.dish-sold-out {
		position: absolute;
		inset: 0;
		background: rgba(0, 0, 0, 0.5);
		display: flex;
		align-items: center;
		justify-content: center;

		text {
			color: #FFF;
			font-size: 26rpx;
			font-weight: 600;
		}
	}

	.dish-sales-tag {
		position: absolute;
		top: 6rpx;
		left: 6rpx;
		background: rgba(250, 81, 81, 0.9);
		color: #FFF;
		font-size: 20rpx;
		padding: 2rpx 10rpx;
		border-radius: 6rpx;
	}

	.dish-info {
		flex: 1;
		min-width: 0;
		margin-left: 20rpx;
		display: flex;
		flex-direction: column;
		min-height: 160rpx;
		overflow: hidden;
	}

	.dish-name {
		font-size: 30rpx;
		font-weight: 600;
		color: #1A1A1A;
		margin-bottom: 8rpx;
	}

	.dish-desc {
		font-size: 24rpx;
		color: #999;
		margin-bottom: auto;
	}

	.dish-bottom {
		display: flex;
		align-items: center;
		justify-content: space-between;
		margin-top: 12rpx;
	}

	.dish-price {
		font-size: 34rpx;

		&::before {
			font-size: 24rpx;
		}
	}

	.dish-actions {
		display: flex;
		align-items: center;
		gap: 6rpx;
	}

	.action-btn {
		width: 48rpx;
		height: 48rpx;
		border-radius: 50%;
		display: flex;
		align-items: center;
		justify-content: center;
		font-size: 34rpx;
		font-weight: 600;
		line-height: 1;

		&.plus {
			background: #FF6B35;
			color: #FFF;

			&.disabled {
				background: #CCC;
			}
		}

		&.minus {
			border: 2rpx solid #FF6B35;
			color: #FF6B35;
		}
	}

	.action-num {
		font-size: 28rpx;
		font-weight: 600;
		min-width: 40rpx;
		text-align: center;
	}

	.add-btn {
		width: 48rpx;
		height: 48rpx;
		border-radius: 50%;
		background: #FF6B35;
		color: #FFF;
		display: flex;
		align-items: center;
		justify-content: center;
		font-size: 36rpx;
		font-weight: 400;
		box-shadow: 0 4rpx 12rpx rgba(255, 107, 53, 0.3);
	}
</style>