<template>
  <view class="review-page">
    <NavBar title="评价订单" :showBack="true" />

    <view class="form-card">
      <!-- 评分 -->
      <view class="form-item">
        <text class="form-label">评分</text>
        <view class="star-row">
          <text
            class="star"
            :class="{ active: rating >= s }"
            v-for="s in 5"
            :key="s"
            @tap="rating = s"
          >{{ rating >= s ? '⭐' : '☆' }}</text>
        </view>
      </view>

      <!-- 评价内容 -->
      <view class="form-item form-item-col">
        <text class="form-label">评价内容</text>
        <textarea
          class="form-textarea"
          v-model="content"
          placeholder="分享您的用餐体验...（最多500字）"
          maxlength="500"
        />
        <text class="char-count">{{ content.length }}/500</text>
      </view>

      <!-- 匿名 -->
      <view class="form-item form-switch">
        <text class="form-label">匿名评价</text>
        <switch :checked="isAnonymous" @change="isAnonymous = $event.detail.value" color="#FF6B35" />
      </view>
    </view>

    <view class="save-bar">
      <button class="btn btn-primary btn-block btn-lg" @tap="submitReview" :disabled="submitting">
        {{ submitting ? '提交中...' : '提交评价' }}
      </button>
    </view>
  </view>
</template>

<script>
import NavBar from '@/components/NavBar.vue'
import { mapGetters } from 'vuex'
import reviewApi from '@/api/review.js'

export default {
  components: { NavBar },
  data() {
    return {
      orderId: null,
      merchantId: null,
      rating: 5,
      content: '',
      isAnonymous: false,
      submitting: false
    }
  },
  onLoad(options) {
    this.orderId = options.orderId
    this.merchantId = options.merchantId
  },
  methods: {
    async submitReview() {
      if (this.rating < 1) return this.$showToast('请选择评分')
      if (!this.content.trim()) return this.$showToast('请输入评价内容')

      this.submitting = true
      try {
        const res = await reviewApi.createReview({
          orderId: this.orderId,
          merchantId: this.merchantId,
          rating: this.rating,
          content: this.content.trim(),
          isAnonymous: this.isAnonymous
        })
        if (res.code === 0) {
          this.$showToast('评价成功！')
          setTimeout(() => this.$goBack(), 800)
        } else {
          this.$showToast(res.message || '评价失败')
        }
      } catch (e) {
        this.$showToast('评价失败')
      }
      this.submitting = false
    }
  }
}
</script>

<style lang="scss" scoped>
.review-page {
  min-height: 100vh;
  background: #F5F6FA;
  padding-top: 0;
}

.form-card {
  background: #FFF;
  margin: 16rpx 20rpx;
  border-radius: 20rpx;
  padding: 24rpx;
}

.form-item {
  display: flex;
  align-items: center;
  padding: 16rpx 0;
}

.form-item-col {
  flex-direction: column;
  align-items: flex-start;
}

.form-label {
  font-size: 28rpx;
  color: #666;
  margin-bottom: 12rpx;
  display: block;
}

.star-row {
  display: flex;
  gap: 12rpx;
  font-size: 48rpx;

  .star { opacity: 0.3; transition: opacity 0.2s; }
  .star.active { opacity: 1; }
}

.form-textarea {
  width: 100%;
  height: 200rpx;
  background: #F8F9FB;
  border-radius: 16rpx;
  padding: 20rpx;
  font-size: 28rpx;
  border: 2rpx solid transparent;
  box-sizing: border-box;

  &:focus { border-color: #FF6B35; }
}

.char-count {
  align-self: flex-end;
  font-size: 22rpx;
  color: #CCC;
  margin-top: 8rpx;
}

.form-switch {
  justify-content: space-between;
}

.save-bar {
  padding: 30rpx 20rpx;
}
</style>
