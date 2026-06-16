<template>
  <view class="address-page">
    <NavBar title="收货地址" :showBack="true" />

    <view class="address-list" v-if="addresses.length > 0">
      <view
        class="address-card"
        v-for="addr in addresses"
        :key="addr._id"
        @tap="selectAddress(addr)"
      >
        <view class="addr-top">
          <text class="addr-name">{{ addr.name }}</text>
          <text class="addr-phone">{{ addr.phone }}</text>
          <text class="addr-default-tag" v-if="addr.is_default">默认</text>
        </view>
        <text class="addr-detail">{{ addr.province }}{{ addr.city }}{{ addr.district }}{{ addr.detail }}</text>
        <view class="addr-actions">
          <text class="addr-action" @tap.stop="editAddress(addr)">编辑</text>
          <text class="addr-action" @tap.stop="setDefault(addr)" v-if="!addr.is_default">设为默认</text>
          <text class="addr-action addr-delete" @tap.stop="deleteAddress(addr)">删除</text>
        </view>
      </view>
    </view>

    <Empty icon="📍" text="还没有收货地址" subText="添加一个地址开始使用" v-else />

    <view class="add-btn-bar">
      <button class="btn btn-primary btn-block" @tap="addAddress">添加新地址</button>
    </view>
  </view>
</template>

<script>
import NavBar from '@/components/NavBar.vue'
import { mapGetters } from 'vuex'
import Empty from '@/components/Empty.vue'
import addressApi from '@/api/address.js'

export default {
  components: { NavBar, Empty },
  data() {
    return {
      addresses: [],
      selectMode: false
    }
  },
  onLoad(options) {
    this.selectMode = options.selectMode == 1
  },
  onShow() {
    this.loadAddresses()
  },
  methods: {
    async loadAddresses() {
      try {
        const res = await addressApi.getAddressList()
        if (res.code === 0) {
          this.addresses = res.data || []
        }
      } catch (e) {
        console.error('加载地址失败:', e)
      }
    },
    selectAddress(addr) {
      if (this.selectMode) {
        uni.setStorageSync('selected_address', addr)
        this.$goBack()
      }
    },
    editAddress(addr) {
      this.$navigateTo('/pages/address/edit', { id: addr._id })
    },
    addAddress() {
      this.$navigateTo('/pages/address/edit')
    },
    async setDefault(addr) {
      try {
        await addressApi.setDefaultAddress(addr._id)
        this.$showToast('已设为默认地址')
        this.loadAddresses()
      } catch (e) {
        this.$showToast('操作失败')
      }
    },
    async deleteAddress(addr) {
      const confirm = await this.$showModal('删除地址', '确定删除该地址吗？')
      if (!confirm) return
      try {
        await addressApi.deleteAddress(addr._id)
        this.$showToast('已删除')
        this.loadAddresses()
      } catch (e) {
        this.$showToast('删除失败')
      }
    }
  }
}
</script>

<style lang="scss" scoped>
.address-page {
  min-height: 100vh;
  background: #F5F6FA;
  padding-top: 0;
}

.address-list { padding: 16rpx 20rpx; }

.address-card {
  background: #FFF;
  border-radius: 20rpx;
  padding: 24rpx;
  margin-bottom: 16rpx;
  box-shadow: 0 2rpx 8rpx rgba(0,0,0,0.03);

  &:active { transform: scale(0.99); }
}

.addr-top {
  display: flex;
  align-items: center;
  margin-bottom: 10rpx;
}

.addr-name { font-size: 32rpx; font-weight: 600; color: #1A1A1A; margin-right: 20rpx; }
.addr-phone { font-size: 28rpx; color: #666; flex: 1; }
.addr-default-tag {
  font-size: 20rpx;
  background: #FF6B35;
  color: #FFF;
  padding: 4rpx 12rpx;
  border-radius: 6rpx;
}

.addr-detail { font-size: 26rpx; color: #666; line-height: 1.5; }

.addr-actions {
  display: flex;
  gap: 24rpx;
  margin-top: 16rpx;
  padding-top: 16rpx;
  border-top: 1rpx solid #F5F5F5;
}

.addr-action {
  font-size: 26rpx;
  color: #666;
  &.addr-delete { color: #FA5151; margin-left: auto; }
}

.add-btn-bar {
  padding: 30rpx 20rpx;
  padding-bottom: calc(30rpx + env(safe-area-inset-bottom, 0px));
}
</style>
