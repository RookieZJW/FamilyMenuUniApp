<template>
	<view class="address-edit-page">
		<NavBar :title="isEdit ? '编辑地址' : '添加地址'" :showBack="true" />

		<view class="form-card">
			<view class="form-item">
				<text class="form-label">联系人</text>
				<input class="form-input" v-model="form.name" placeholder="请输入联系人姓名" />
			</view>
			<view class="form-item">
				<text class="form-label">手机号</text>
				<input class="form-input" v-model="form.phone" type="number" maxlength="11" placeholder="请输入手机号" />
			</view>
			<view class="form-item">
				<text class="form-label">省份</text>
				<input class="form-input" v-model="form.province" placeholder="如：广东省" />
			</view>
			<view class="form-item">
				<text class="form-label">城市</text>
				<input class="form-input" v-model="form.city" placeholder="如：广州市" />
			</view>
			<view class="form-item">
				<text class="form-label">区县</text>
				<input class="form-input" v-model="form.district" placeholder="如：天河区" />
			</view>
			<view class="form-item">
				<text class="form-label">详细地址</text>
				<textarea class="form-textarea" v-model="form.detail" placeholder="请输入详细地址，如街道、门牌号等" />
			</view>
			<view class="form-item form-switch">
				<text class="form-label">设为默认地址</text>
				<switch :checked="form.is_default" @change="form.is_default = $event.detail.value" color="#FF6B35" />
			</view>
		</view>

		<view class="save-bar">
			<button class="btn btn-primary btn-block btn-lg" @tap="handleSave" :disabled="saving">
				{{ saving ? '保存中...' : '保存' }}
			</button>
			<button class="btn btn-danger btn-block" v-if="isEdit" @tap="handleDelete" style="margin-top: 16rpx;">
				删除地址
			</button>
		</view>
	</view>
</template>

<script>
	import NavBar from '@/components/NavBar.vue'
import { mapGetters } from 'vuex'
	import addressApi from '@/api/address.js'
	import {
		isValidPhone
	} from '@/utils/index.js'

	export default {
		components: {
			NavBar
		},
  data() {
			return {
				isEdit: false,
				editId: null,
				saving: false,
				form: {
					name: '',
					phone: '',
					province: '',
					city: '',
					district: '',
					detail: '',
					is_default: false
				}
			}
		},
		onLoad(options) {
			if (options.id) {
				this.isEdit = true
				this.editId = options.id
				this.loadAddress(options.id)
			}
		},
		methods: {
			async loadAddress(id) {
				try {
					const res = await addressApi.getAddressList()
					if (res.code === 0) {
						const addr = (res.data || []).find((a) => a._id === id || a.id === id)
						if (addr) {
							this.form = {
								name: addr.name || '',
								phone: addr.phone || '',
								province: addr.province || '',
								city: addr.city || '',
								district: addr.district || '',
								detail: addr.detail || '',
								is_default: addr.is_default || false
							}
						}
					}
				} catch (e) {
					/* ignore */ }
			},
			async handleSave() {
				if (!this.form.name.trim()) return this.$showToast('请输入联系人姓名')
				if (!isValidPhone(this.form.phone)) return this.$showToast('请输入正确的手机号')
				if (!this.form.detail.trim()) return this.$showToast('请输入详细地址')

				this.saving = true
				try {
					let res
					if (this.isEdit) {
						res = await addressApi.updateAddress(this.editId, this.form)
					} else {
						res = await addressApi.createAddress(this.form)
					}
					if (res.code === 0) {
						this.$showToast(this.isEdit ? '地址已更新' : '地址已添加')
						setTimeout(() => this.$goBack(), 800)
					} else {
						this.$showToast(res.message || '保存失败')
					}
				} catch (e) {
					this.$showToast('保存失败')
				}
				this.saving = false
			},
			async handleDelete() {
				const confirm = await this.$showModal('删除地址', '确定删除该地址吗？')
				if (!confirm) return
				try {
					await addressApi.deleteAddress(this.editId)
					this.$showToast('已删除')
					setTimeout(() => this.$goBack(), 800)
				} catch (e) {
					this.$showToast('删除失败')
				}
			}
		}
	}
</script>

<style lang="scss" scoped>
	.address-edit-page {
		min-height: 100vh;
		background: #F5F6FA;
		padding-top: 0;
	}

	.form-card {
		background: #FFF;
		margin: 16rpx 20rpx;
		border-radius: 20rpx;
		overflow: hidden;
	}

	.form-item {
		display: flex;
		align-items: center;
		padding: 24rpx;
		border-bottom: 1rpx solid #F5F5F5;

		&:last-child {
			border-bottom: none;
		}
	}

	.form-label {
		width: 140rpx;
		font-size: 28rpx;
		color: #666;
		flex-shrink: 0;
	}

	.form-input {
		flex: 1;
		height: 60rpx;
		font-size: 28rpx;
		border: none;
		outline: none;
		text-align: right;
	}

	.form-textarea {
		flex: 1;
		height: 120rpx;
		font-size: 28rpx;
		border: none;
		outline: none;
		text-align: right;
		padding: 10rpx 0;
	}

	.form-switch {
		justify-content: space-between;
	}

	.save-bar {
		padding: 30rpx 20rpx;
	}
</style>