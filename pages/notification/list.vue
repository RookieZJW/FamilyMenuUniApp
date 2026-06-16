<template>
  <view class="notification-page">
    <NavBar title="消息通知" :showBack="true" />

    <view class="notification-list" v-if="notifications.length > 0">
      <view
        class="notif-item"
        :class="{ unread: !n.is_read }"
        v-for="n in notifications"
        :key="n._id"
        @tap="handleClick(n)"
      >
        <view class="notif-left">
          <text class="notif-icon">{{ getIcon(n.type) }}</text>
          <view class="notif-info">
            <text class="notif-title">{{ n.title }}</text>
            <text class="notif-content ellipsis-2">{{ n.content }}</text>
          </view>
        </view>
        <view class="notif-right">
          <text class="notif-time">{{ n.create_time }}</text>
          <view class="unread-dot" v-if="!n.is_read"></view>
        </view>
      </view>
    </view>

    <Empty icon="🔔" text="暂无通知" v-else />

    <view class="loading-state" v-if="loading">
      <view class="loading-icon"></view>
    </view>
  </view>
</template>

<script>
import NavBar from '@/components/NavBar.vue'
import { mapGetters } from 'vuex'
import Empty from '@/components/Empty.vue'
import notificationApi from '@/api/notification.js'

export default {
  components: { NavBar, Empty },
  data() {
    return {
      notifications: [],
      loading: false,
      page: 1
    }
  },
  onShow() {
    this.page = 1
    this.notifications = []
    this.loadNotifications()
  },
  methods: {
    getIcon(type) {
      const icons = {
        pay_approval: '💳',
        order_status: '📦',
        system: '📢',
        family: '👨‍👩‍👧‍👦'
      }
      return icons[type] || '📌'
    },
    async loadNotifications() {
      this.loading = true
      try {
        const res = await notificationApi.getNotificationList({
          page: this.page,
          pageSize: 20
        })
        if (res.code === 0) {
          this.notifications = (res.data.list || []).map((n) => {
            n.is_read = n.is_read || false
            return n
          })
        }
      } catch (e) {
        console.error('加载通知失败:', e)
      }
      this.loading = false
    },
    async handleClick(notification) {
      if (!notification.is_read) {
        await notificationApi.readNotification(notification._id)
        notification.is_read = true
        this.$store.dispatch('fetchUnreadCount')
      }
      // 跳转到关联页面
      if (notification.related_id && notification.type === 'order_status') {
        this.$navigateTo('/pages/order/detail', { id: notification.related_id })
      }
    }
  }
}
</script>

<style lang="scss" scoped>
.notification-page {
  min-height: 100vh;
  background: #F5F6FA;
  padding-top: 0;
}

.notification-list {
  padding: 16rpx 20rpx;
}

.notif-item {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  background: #FFF;
  border-radius: 16rpx;
  padding: 20rpx 24rpx;
  margin-bottom: 12rpx;

  &.unread { background: #FFF8F5; }

  &:active { background: #FAFAFA; }
}

.notif-left {
  display: flex;
  flex: 1;
}

.notif-icon { font-size: 40rpx; margin-right: 16rpx; margin-top: 4rpx; flex-shrink: 0; }

.notif-info { flex: 1; }
.notif-title { font-size: 30rpx; font-weight: 600; color: #1A1A1A; display: block; margin-bottom: 8rpx; }
.notif-content { font-size: 26rpx; color: #666; line-height: 1.5; }

.notif-right {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  margin-left: 12rpx;
}

.notif-time { font-size: 22rpx; color: #CCC; white-space: nowrap; margin-bottom: 8rpx; }
.unread-dot {
  width: 14rpx;
  height: 14rpx;
  background: #FA5151;
  border-radius: 50%;
}
</style>
