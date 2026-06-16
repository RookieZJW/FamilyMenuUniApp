<template>
  <view class="family-page">
    <NavBar title="家庭管理" />

    <!-- 无家庭状态 -->
    <view class="no-family" v-if="!hasFamily">
      <Empty icon="👨‍👩‍👧‍👦" text="您还没有加入家庭" subText="创建或加入一个家庭，共享点餐乐趣">
        <button class="btn btn-primary" @tap="showCreate = true">创建家庭</button>
        <button class="btn btn-outline" @tap="showJoin = true" style="margin-top: 16rpx;">加入家庭</button>
      </Empty>
    </view>

    <!-- 有家庭 -->
    <template v-else>
      <!-- 家庭信息卡片 -->
      <view class="family-card">
        <view class="family-header">
          <text class="family-icon">👨‍👩‍👧‍👦</text>
          <view class="family-info">
            <text class="family-name">{{ currentFamily.name }}</text>
            <text class="family-meta">{{ currentFamily.member_count || members.length }}名成员 · 我的角色：{{ myRoleLabel }}</text>
          </view>
          <view class="family-switch" v-if="otherFamilies.length > 0" @tap="showFamilies = true">
            <text>切换 ›</text>
          </view>
        </view>

        <!-- 邀请码区域（仅家长可见） -->
        <view class="invite-section" v-if="isParent">
          <text class="invite-label">🔗 邀请码</text>
          <view class="invite-code-row" v-if="inviteCode">
            <text class="invite-code-text">{{ inviteCode.code }}</text>
            <text class="invite-expire">有效期至 {{ inviteCode.expireTime }}</text>
            <button class="btn btn-sm btn-outline" @tap="copyInviteCode">复制</button>
          </view>
          <button class="btn btn-sm btn-primary" @tap="generateInvite" v-else :disabled="genLoading">
            {{ genLoading ? '生成中...' : '生成邀请码' }}
          </button>
        </view>
      </view>

      <!-- 家庭成员列表 -->
      <view class="members-card">
        <view class="card-title-wrap">
          <text class="card-title">👥 家庭成员</text>
        </view>
        <view class="member-item" v-for="member in members" :key="member._id || member.id">
          <view class="member-avatar">
            <text>{{ member.nickname?.charAt(0) || '👤' }}</text>
          </view>
          <view class="member-info">
            <text class="member-name">{{ member.nickname }}</text>
            <text class="member-role">{{ member.role === 'parent' ? '👑 家长' : '👶 孩子' }}</text>
          </view>
          <text class="member-phone">{{ maskPhoneText(member.phone) }}</text>
          <!-- 家长操作 -->
          <view class="member-actions" v-if="isParent && member.id !== userId">
            <button class="btn btn-sm btn-outline" @tap="changeRole(member)">
              {{ member.role === 'parent' ? '降为成员' : '升为家长' }}
            </button>
            <text class="remove-btn" @tap="removeMember(member)">移除</text>
          </view>
        </view>
      </view>

      <!-- 家庭共享订单 -->
      <view class="section">
        <view class="section-header">
          <text class="section-title">📋 家庭订单动态</text>
          <text class="section-more" @tap="goToFamilyOrders">更多 ›</text>
        </view>
        <view class="family-orders" v-if="familyOrders.length > 0">
          <view class="family-order-item" v-for="order in familyOrders" :key="order._id" @tap="$navigateTo('/pages/order/detail', { id: order._id })">
            <text class="fo-user">{{ order.userNickname }}</text>
            <text class="fo-content">点了 {{ order.merchant_name }} · {{ order.service_name }}</text>
            <text class="fo-status" :style="{ color: getOrderStatusColor(order.status) }">
              {{ getOrderStatusLabel(order.status) }}
            </text>
            <text class="fo-price price">{{ order.pay_amount }}</text>
          </view>
        </view>
        <text class="no-orders" v-else>暂无家庭订单</text>
      </view>
    </template>

    <!-- 创建家庭弹窗 -->
    <view class="modal-mask" v-if="showCreate" @tap="showCreate = false">
      <view class="modal-card" @tap.stop>
        <text class="modal-title">创建家庭</text>
        <input class="modal-input" v-model="createForm.name" placeholder="请输入家庭名称" maxlength="20" />
        <view class="modal-btns">
          <button class="btn btn-outline" @tap="showCreate = false">取消</button>
          <button class="btn btn-primary" @tap="handleCreate" :disabled="createLoading">
            {{ createLoading ? '创建中...' : '确认创建' }}
          </button>
        </view>
      </view>
    </view>

    <!-- 加入家庭弹窗 -->
    <view class="modal-mask" v-if="showJoin" @tap="showJoin = false">
      <view class="modal-card" @tap.stop>
        <text class="modal-title">加入家庭</text>
        <input class="modal-input" v-model="joinForm.code" placeholder="请输入6位邀请码" maxlength="6" style="text-transform: uppercase;" />
        <view class="modal-btns">
          <button class="btn btn-outline" @tap="showJoin = false">取消</button>
          <button class="btn btn-primary" @tap="handleJoin" :disabled="joinLoading">
            {{ joinLoading ? '加入中...' : '确认加入' }}
          </button>
        </view>
      </view>
    </view>

    <!-- 切换家庭弹窗 -->
    <view class="modal-mask" v-if="showFamilies" @tap="showFamilies = false">
      <view class="modal-card" @tap.stop>
        <text class="modal-title">切换家庭</text>
        <view class="family-option" v-for="f in allFamilies" :key="f.familyId" @tap="switchFamily(f)">
          <text>{{ f.familyName }}</text>
          <text class="family-role-tag">{{ f.role === 'parent' ? '👑家长' : '👶孩子' }}</text>
          <text class="check-mark" v-if="f.familyId === currentFamily._id">✓</text>
        </view>
      </view>
    </view>
  </view>
</template>

<script>
import { mapGetters } from 'vuex'
import NavBar from '@/components/NavBar.vue'
import Empty from '@/components/Empty.vue'
import { ORDER_STATUS_MAP, maskPhone } from '@/utils/index.js'
import familyApi from '@/api/family.js'
import orderApi from '@/api/order.js'

export default {
  components: { NavBar, Empty },
  data() {
    return {
      hasFamily: false,
      currentFamily: {},
      members: [],
      allFamilies: [],
      otherFamilies: [],
      familyOrders: [],
      inviteCode: null,
      genLoading: false,
      showCreate: false,
      showJoin: false,
      showFamilies: false,
      createLoading: false,
      joinLoading: false,
      createForm: { name: '' },
      joinForm: { code: '' }
    }
  },
  computed: {
    ...mapGetters(['isParent', 'isChild', 'userId', 'userNickname']),
    myRoleLabel() {
      const me = this.members.find((m) => m.id === this.userId || m._id === this.userId)
      return me?.role === 'parent' ? '👑 家长' : '👶 孩子'
    }
  },
  onShow() {
    this.loadFamilyData()
  },
  methods: {
    maskPhoneText(phone) {
      return maskPhone(phone)
    },
    async loadFamilyData() {
      try {
        // 1. 加载用户的所有家庭
        const familiesRes = await familyApi.getMyFamilies()
        if (familiesRes.code !== 0 || !familiesRes.data?.length) {
          this.hasFamily = false
          return
        }

        const families = familiesRes.data
        this.allFamilies = families
        this.hasFamily = true
        const currentId = this.$store.getters.familyId || families[0].familyId
        this.otherFamilies = families.filter((f) => f.familyId !== currentId)

        // 2. 一次请求获取家庭信息 + 成员 + 订单
        const dashRes = await familyApi.getFamilyDashboard(currentId)
        if (dashRes.code === 0 && dashRes.data) {
          const d = dashRes.data
          this.currentFamily = d.family || {}
          this.members = d.members || []
          this.familyOrders = d.orders || []

          // 确定角色
          const me = this.members.find((m) => m.id === this.userId || m._id === this.userId)
          if (me) {
            this.$store.commit('SET_CURRENT_FAMILY', {
              familyId: currentId,
              role: me.role
            })
          }
        }
      } catch (e) {
        console.error('加载家庭数据失败:', e)
      }
    },
    getOrderStatusLabel(status) {
      return ORDER_STATUS_MAP[status]?.label || '未知'
    },
    getOrderStatusColor(status) {
      return ORDER_STATUS_MAP[status]?.color || '#999'
    },
    async handleCreate() {
      if (!this.createForm.name.trim()) return this.$showToast('请输入家庭名称')
      this.createLoading = true
      try {
        const res = await familyApi.createFamily(this.createForm.name.trim())
        if (res.code === 0) {
          this.showCreate = false
          this.createForm.name = ''
          this.$showToast('家庭创建成功！')
          await this.loadFamilyData()
        } else {
          this.$showToast(res.message || '创建失败')
        }
      } catch (e) {
        this.$showToast('创建失败')
      }
      this.createLoading = false
    },
    async handleJoin() {
      if (!this.joinForm.code.trim()) return this.$showToast('请输入邀请码')
      this.joinLoading = true
      try {
        const res = await familyApi.joinFamily(this.joinForm.code.trim().toUpperCase())
        if (res.code === 0) {
          this.showJoin = false
          this.joinForm.code = ''
          this.$showToast('加入家庭成功！')
          await this.loadFamilyData()
        } else {
          this.$showToast(res.message || '加入失败')
        }
      } catch (e) {
        this.$showToast('加入失败')
      }
      this.joinLoading = false
    },
    async generateInvite() {
      this.genLoading = true
      try {
        const res = await familyApi.generateInviteCode(this.currentFamily._id || this.currentFamily.id)
        if (res.code === 0) {
          this.inviteCode = res.data
        } else {
          this.$showToast(res.message || '生成失败')
        }
      } catch (e) {
        this.$showToast('生成失败')
      }
      this.genLoading = false
    },
    copyInviteCode() {
      if (this.inviteCode) {
        uni.setClipboardData({
          data: this.inviteCode.code,
          success: () => this.$showToast('邀请码已复制')
        })
      }
    },
    async switchFamily(f) {
      try {
        const res = await familyApi.switchFamily(f.familyId)
        if (res.code === 0) {
          this.showFamilies = false
          this.$store.commit('SET_CURRENT_FAMILY', {
            familyId: f.familyId,
            role: f.role
          })
          await this.loadFamilyData()
          this.$showToast('已切换家庭')
        }
      } catch (e) {
        this.$showToast('切换失败')
      }
    },
    async changeRole(member) {
      const newRole = member.role === 'parent' ? 'child' : 'parent'
      const confirm = await this.$showModal('修改角色', `确定将 ${member.nickname} 的角色改为${newRole === 'parent' ? '家长' : '孩子'}？`)
      if (!confirm) return
      try {
        const res = await familyApi.setMemberRole(
          this.currentFamily._id || this.currentFamily.id,
          member.id || member._id,
          newRole
        )
        if (res.code === 0) {
          this.$showToast('角色已更新')
          await this.loadFamilyData()
        }
      } catch (e) {
        this.$showToast('操作失败')
      }
    },
    async removeMember(member) {
      const confirm = await this.$showModal('移除成员', `确定将 ${member.nickname} 移出家庭？`)
      if (!confirm) return
      try {
        const res = await familyApi.removeMember(
          this.currentFamily._id || this.currentFamily.id,
          member.id || member._id
        )
        if (res.code === 0) {
          this.$showToast('已移除成员')
          await this.loadFamilyData()
        }
      } catch (e) {
        this.$showToast('操作失败')
      }
    },
    goToFamilyOrders() {
      uni.navigateTo({ url: '/pages/order/list?family=1' })
    }
  }
}
</script>

<style lang="scss" scoped>
.family-page {
  min-height: 100vh;
  background: #F5F6FA;
  padding-top: 0;
  padding-bottom: calc(100rpx + env(safe-area-inset-bottom, 0px));
}

.no-family {
  padding-top: 100rpx;
}

.family-card {
  background: linear-gradient(135deg, #FFF5F0, #FFF);
  margin: 16rpx 20rpx;
  border-radius: 20rpx;
  padding: 24rpx;
}

.family-header {
  display: flex;
  align-items: center;
}

.family-icon { font-size: 56rpx; margin-right: 16rpx; }

.family-info {
  flex: 1;
}

.family-name { font-size: 34rpx; font-weight: 700; color: #1A1A1A; display: block; margin-bottom: 6rpx; }
.family-meta { font-size: 24rpx; color: #999; }

.family-switch {
  font-size: 26rpx;
  color: #FF6B35;
  padding: 8rpx 16rpx;
}

.invite-section {
  margin-top: 20rpx;
  padding-top: 20rpx;
  border-top: 1rpx solid #F0F0F0;
}

.invite-label { font-size: 26rpx; color: #666; display: block; margin-bottom: 12rpx; }

.invite-code-row {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 10rpx;
}

.invite-code-text {
  font-size: 40rpx;
  font-weight: 700;
  letter-spacing: 4rpx;
  color: #FF6B35;
  background: rgba(255,107,53,0.08);
  padding: 8rpx 20rpx;
  border-radius: 12rpx;
  font-family: 'Courier New', monospace;
}

.invite-expire {
  font-size: 22rpx;
  color: #999;
  margin-right: auto;
}

.members-card {
  background: #FFF;
  margin: 16rpx 20rpx;
  border-radius: 20rpx;
  padding: 24rpx;
}

.card-title-wrap { margin-bottom: 16rpx; }
.card-title { font-size: 30rpx; font-weight: 700; color: #1A1A1A; }

.member-item {
  display: flex;
  align-items: center;
  padding: 16rpx 0;

  & + .member-item { border-top: 1rpx solid #F5F5F5; }
}

.member-avatar {
  width: 72rpx;
  height: 72rpx;
  border-radius: 50%;
  background: linear-gradient(135deg, #FF6B35, #FF8F65);
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 16rpx;
  text { color: #FFF; font-size: 30rpx; font-weight: 600; }
}

.member-info { flex: 1; }
.member-name { font-size: 28rpx; font-weight: 500; color: #333; display: block; margin-bottom: 4rpx; }
.member-role { font-size: 24rpx; color: #999; }

.member-phone { font-size: 24rpx; color: #B0B0B0; margin-right: 16rpx; }

.member-actions {
  display: flex;
  align-items: center;
  gap: 12rpx;
}

.remove-btn {
  font-size: 24rpx;
  color: #FA5151;
}

/* 家庭订单 */
.section { margin: 16rpx 20rpx; }
.section-header { display: flex; align-items: center; justify-content: space-between; margin-bottom: 12rpx; }
.section-title { font-size: 30rpx; font-weight: 700; color: #1A1A1A; }
.section-more { font-size: 26rpx; color: #FF6B35; }

.family-orders {
  background: #FFF;
  border-radius: 20rpx;
  overflow: hidden;
}

.family-order-item {
  display: flex;
  align-items: center;
  padding: 20rpx 24rpx;
  gap: 12rpx;

  & + .family-order-item { border-top: 1rpx solid #F5F5F5; }

  &:active { background: #FAFAFA; }
}

.fo-user { font-size: 24rpx; font-weight: 600; color: #FF6B35; flex-shrink: 0; }
.fo-content { font-size: 24rpx; color: #666; flex: 1; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.fo-status { font-size: 22rpx; flex-shrink: 0; }
.fo-price { font-size: 26rpx; flex-shrink: 0; }

.no-orders {
  text-align: center;
  padding: 40rpx;
  font-size: 26rpx;
  color: #CCC;
  background: #FFF;
  border-radius: 20rpx;
}

/* Modal */
.modal-mask {
  position: fixed;
  inset: 0;
  background: rgba(0,0,0,0.4);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.modal-card {
  width: 600rpx;
  background: #FFF;
  border-radius: 24rpx;
  padding: 40rpx 30rpx;
}

.modal-title {
  font-size: 34rpx;
  font-weight: 700;
  text-align: center;
  display: block;
  margin-bottom: 30rpx;
}

.modal-input {
  width: 100%;
  height: 88rpx;
  border: 2rpx solid #E8E8E8;
  border-radius: 16rpx;
  padding: 0 20rpx;
  font-size: 30rpx;
  text-align: center;
  margin-bottom: 30rpx;
  box-sizing: border-box;
}

.modal-btns {
  display: flex;
  gap: 16rpx;
  button { flex: 1; }
}

.family-option {
  display: flex;
  align-items: center;
  padding: 24rpx;
  border-radius: 12rpx;
  font-size: 28rpx;
  color: #333;

  &:active { background: #F5F5F5; }
  & + & { border-top: 1rpx solid #F5F5F5; }
}

.family-role-tag {
  margin-left: 16rpx;
  font-size: 22rpx;
  background: rgba(255,107,53,0.08);
  padding: 2rpx 12rpx;
  border-radius: 6rpx;
}

.check-mark {
  margin-left: auto;
  color: #FF6B35;
  font-size: 32rpx;
  font-weight: 700;
}
</style>
