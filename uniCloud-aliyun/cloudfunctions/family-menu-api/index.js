/**
 * 家庭菜单 - 统一 API 云函数
 * 处理所有业务逻辑（路由模式）
 */
'use strict'

const { db, dbCmd, getCurrentUser, generateToken, hashPassword, verifyPassword, generateOrderNo, generateInviteCode, success, fail } = require('../common')

exports.main = async (event, context) => {
  const { action, data, token } = event

  // 获取当前用户（需要认证的路由）
  let currentUser = null
  if (token) {
    currentUser = await getCurrentUser(token)
  }

  // 路由分发
  try {
    switch (action) {
      // ========== 用户认证 ==========
      case 'user-login':
        return await handleLogin(data)
      case 'user-register':
        return await handleRegister(data)
      case 'user-info':
        return await handleUserInfo(currentUser)
      case 'user-update':
        return await handleUserUpdate(currentUser, data)

      // ========== 商家/菜品 ==========
      case 'merchant-list':
        return await handleMerchantList(data)
      case 'merchant-detail':
        return await handleMerchantDetail(data)
      case 'dish-list':
        return await handleDishList(data)
      case 'home-data':
        return await handleHomeData()
      case 'search':
        return await handleSearch(data)

      // ========== 购物车 ==========
      case 'cart-list':
        return await handleCartList(currentUser, data)
      case 'cart-add':
        return await handleCartAdd(currentUser, data)
      case 'cart-update':
        return await handleCartUpdate(currentUser, data)
      case 'cart-remove':
        return await handleCartRemove(currentUser, data)
      case 'cart-clear':
        return await handleCartClear(currentUser)

      // ========== 订单 ==========
      case 'order-create':
        return await handleOrderCreate(currentUser, data)
      case 'order-list':
        return await handleOrderList(currentUser, data)
      case 'order-detail':
        return await handleOrderDetail(currentUser, data)
      case 'order-update-status':
        return await handleOrderUpdateStatus(currentUser, data)
      case 'family-orders':
        return await handleFamilyOrders(currentUser, data)

      // ========== 支付 ==========
      case 'order-pay':
        return await handleOrderPay(currentUser, data)
      case 'order-request-approval':
        return await handleRequestApproval(currentUser, data)

      // ========== 家庭 ==========
      case 'family-create':
        return await handleFamilyCreate(currentUser, data)
      case 'family-join':
        return await handleFamilyJoin(currentUser, data)
      case 'family-info':
        return await handleFamilyInfo(currentUser, data)
      case 'family-members':
        return await handleFamilyMembers(currentUser, data)
      case 'family-my':
        return await handleMyFamilies(currentUser)
      case 'family-switch':
        return await handleFamilySwitch(currentUser, data)
      case 'family-generate-invite':
        return await handleGenerateInvite(currentUser, data)
      case 'family-set-role':
        return await handleSetMemberRole(currentUser, data)
      case 'family-remove-member':
        return await handleRemoveMember(currentUser, data)
      case 'family-dashboard':
        return await handleFamilyDashboard(currentUser, data)

      // ========== 地址 ==========
      case 'address-list':
        return await handleAddressList(currentUser)
      case 'address-create':
        return await handleAddressCreate(currentUser, data)
      case 'address-update':
        return await handleAddressUpdate(currentUser, data)
      case 'address-delete':
        return await handleAddressDelete(currentUser, data)
      case 'address-set-default':
        return await handleAddressSetDefault(currentUser, data)

      // ========== 评价 ==========
      case 'review-create':
        return await handleReviewCreate(currentUser, data)
      case 'review-merchant-list':
      case 'review-merchant':
        return await handleMerchantReviews(data)
      case 'review-order':
        return await handleOrderReview(currentUser, data)

      // ========== 通知 ==========
      case 'notification-list':
        return await handleNotificationList(currentUser, data)
      case 'notification-read':
        return await handleNotificationRead(currentUser, data)
      case 'notification-unread-count':
        return await handleUnreadCount(currentUser)

      default:
        return fail(1001, `未知操作: ${action}`)
    }
  } catch (e) {
    console.error(`[${action}] Error:`, e)
    return fail(5001, `服务器错误: ${e.message}`)
  }
}

// ==================== 用户认证实现 ====================

async function handleLogin(data) {
  const { phone, password } = data || {}
  if (!phone || !password) return fail(1001, '请输入手机号和密码')

  const col = db.collection('users')
  const { data: users } = await col.where({ phone }).get()

  if (users.length === 0) return fail(1002, '用户不存在')
  const user = users[0]
  if (!verifyPassword(password, user.password_hash)) return fail(1002, '密码错误')

  // 更新最后登录时间
  await col.doc(user._id).update({ last_login_time: new Date().toISOString() })

  const token = generateToken(user._id)
  const { password_hash, ...userInfo } = user
  return success({ token, userInfo })
}

async function handleRegister(data) {
  const { phone, password, nickname } = data || {}
  if (!phone || phone.length !== 11) return fail(1001, '请输入正确的手机号')
  if (!password || password.length < 6) return fail(1001, '密码至少6位')

  const col = db.collection('users')
  const { data: existing } = await col.where({ phone }).get()
  if (existing.length > 0) return fail(1006, '该手机号已注册')

  const now = new Date().toISOString()
  const user = {
    phone,
    password_hash: hashPassword(password),
    nickname: nickname || '新用户',
    avatar: '',
    role: 'normal',
    current_family_id: '',
    create_time: now,
    update_time: now
  }

  const { id } = await col.add(user)
  const token = generateToken(id)
  const userInfo = { _id: id, ...user }
  delete userInfo.password_hash
  return success({ token, userInfo, isNewUser: true }, '注册成功')
}

async function handleUserInfo(user) {
  if (!user) return fail(1002, '请先登录')
  const { password_hash, ...info } = user
  return success(info)
}

async function handleUserUpdate(user, data) {
  if (!user) return fail(1002, '请先登录')
  const updates = {}
  if (data.nickname) updates.nickname = data.nickname
  if (data.avatar !== undefined) updates.avatar = data.avatar
  updates.update_time = new Date().toISOString()

  await db.collection('users').doc(user._id).update(updates)
  return success(null, '更新成功')
}

// ==================== 商家/菜品实现 ====================

async function handleMerchantList(data = {}) {
  const { page = 1, pageSize = 10, serviceType, keyword, sortBy = 'rating', category } = data
  const col = db.collection('merchants')

  // Build conditions array for dbCmd.and
  const conditions = [{ status: 1 }]
  if (category) {
    conditions.push({ cuisine_type: category })
  }

  let query
  if (keyword) {
    query = col.where(dbCmd.and([
      ...conditions,
      dbCmd.or([{ name: new RegExp(keyword, 'i') }, { cuisine_type: new RegExp(keyword, 'i') }])
    ]))
  } else {
    query = col.where(dbCmd.and(conditions))
  }

  // 排序
  const orderField = sortBy === 'sales' ? 'total_sales' : 'rating'
  const { data: all } = await query.orderBy(orderField, 'desc').skip((page - 1) * pageSize).limit(pageSize).get()
  const { total } = await query.count()

  // 服务类型筛选（在内存中过滤，因为services是逗号分隔字符串）
  let list = all
  if (serviceType) {
    const serviceNames = { 1: '食材配送', 2: '成品菜配送', 3: '上门做菜' }
    const name = serviceNames[serviceType]
    if (name) {
      list = all.filter(m => (m.services || '').includes(name))
    }
  }

  return success({ total, list })
}

async function handleMerchantDetail(data = {}) {
  const { merchantId } = data
  if (!merchantId) return fail(1001, '参数错误')

  const col = db.collection('merchants')
  const { data: merchants } = await col.doc(merchantId).get()
  if (!merchants.length) return fail(1004, '商家不存在')

  const merchant = merchants[0]

  // 获取分类
  const { data: categories } = await db.collection('dish_categories').where({ merchant_id: merchantId }).orderBy('sort_order', 'asc').get()

  // 获取菜品
  const { data: dishes } = await db.collection('dishes').where({ merchant_id: merchantId, status: 1 }).orderBy('sales', 'desc').get()

  // 获取评价
  const { data: reviews } = await db.collection('reviews').where({ merchant_id: merchantId }).orderBy('create_time', 'desc').limit(20).get()

  return success({ merchant, categories, dishes, reviews })
}

async function handleDishList(data = {}) {
  const { merchantId, categoryId, keyword, page = 1, pageSize = 20 } = data
  const col = db.collection('dishes')

  // Build conditions array for dbCmd.and
  const conditions = [{ status: 1 }]
  if (merchantId) conditions.push({ merchant_id: String(merchantId) })
  if (categoryId) conditions.push({ category_id: String(categoryId) })

  let query
  if (keyword) {
    query = col.where(dbCmd.and([
      ...conditions,
      dbCmd.or([{ name: new RegExp(keyword, 'i') }, { description: new RegExp(keyword, 'i') }])
    ]))
  } else {
    query = col.where(dbCmd.and(conditions))
  }

  const { data: list } = await query.orderBy('sales', 'desc').skip((page - 1) * pageSize).limit(pageSize).get()
  const { total } = await query.count()

  return success({ total, list })
}

async function handleHomeData() {
  const [merchants, dishes] = await Promise.all([
    db.collection('merchants').where({ status: 1 }).orderBy('rating', 'desc').limit(6).get(),
    db.collection('dishes').where({ status: 1 }).orderBy('sales', 'desc').limit(10).get()
  ])

  return success({
    merchants: merchants.data,
    hotDishes: dishes.data
  })
}

async function handleSearch(data = {}) {
  const { keyword } = data
  if (!keyword) return fail(1001, '请输入搜索关键词')

  const [merchants, dishes] = await Promise.all([
    db.collection('merchants').where(dbCmd.or([
      { name: new RegExp(keyword, 'i') },
      { cuisine_type: new RegExp(keyword, 'i') }
    ])).limit(10).get(),
    db.collection('dishes').where(dbCmd.or([
      { name: new RegExp(keyword, 'i') },
      { description: new RegExp(keyword, 'i') }
    ])).limit(20).get()
  ])

  return success({
    merchants: merchants.data,
    dishes: dishes.data
  })
}

// ==================== 购物车实现 ====================

async function handleCartList(user, data = {}) {
  if (!user) return fail(1002, '请先登录')
  const { merchantId } = data || {}
  let query = db.collection('carts').where({ user_id: user._id })
  if (merchantId) query = db.collection('carts').where({ user_id: user._id, merchant_id: merchantId })

  const { data: items } = await query.get()

  // 补充菜品信息
  const list = []
  for (const item of items) {
    const { data: dishes } = await db.collection('dishes').doc(item.dish_id).get()
    const dish = dishes[0]
    list.push({
      ...item,
      dishName: dish?.name || '',
      dishImage: dish?.image || '',
      dishPrice: dish?.price || 0,
      stock: dish?.stock || 0,
      services: dish?.services || ''
    })
  }

  return success(list)
}

async function handleCartAdd(user, data = {}) {
  if (!user) return fail(1002, '请先登录')
  const { dishId, quantity = 1 } = data
  if (!dishId) return fail(1001, '请选择菜品')

  const { data: dishes } = await db.collection('dishes').doc(String(dishId)).get()
  if (!dishes.length || dishes[0].status !== 1) return fail(1004, '菜品不存在或已下架')
  const dish = dishes[0]

  if (dish.stock < quantity) return fail(2003, `库存不足`)

  const cartCol = db.collection('carts')
  const { data: existing } = await cartCol.where({ user_id: user._id, dish_id: String(dishId) }).get()

  const now = new Date().toISOString()
  if (existing.length > 0) {
    await cartCol.doc(existing[0]._id).update({
      quantity: existing[0].quantity + quantity,
      update_time: now
    })
  } else {
    // 检查购物车商家一致性
    const { data: cartItems } = await cartCol.where({ user_id: user._id }).get()
    if (cartItems.length > 0 && cartItems[0].merchant_id !== dish.merchant_id) {
      // 清空旧购物车
      for (const ci of cartItems) {
        await cartCol.doc(ci._id).remove()
      }
    }
    await cartCol.add({
      user_id: user._id,
      merchant_id: dish.merchant_id,
      dish_id: String(dishId),
      quantity,
      create_time: now,
      update_time: now
    })
  }

  return success(null, '已加入购物车')
}

async function handleCartUpdate(user, data = {}) {
  if (!user) return fail(1002, '请先登录')
  const { dishId, quantity } = data
  const { data: items } = await db.collection('carts').where({ user_id: user._id, dish_id: String(dishId) }).get()
  if (!items.length) return fail(1004, '购物车无该菜品')

  if (quantity <= 0) {
    await db.collection('carts').doc(items[0]._id).remove()
  } else {
    await db.collection('carts').doc(items[0]._id).update({ quantity, update_time: new Date().toISOString() })
  }
  return success(null, '更新成功')
}

async function handleCartRemove(user, data = {}) {
  if (!user) return fail(1002, '请先登录')
  const { dishId } = data
  const { data: items } = await db.collection('carts').where({ user_id: user._id, dish_id: String(dishId) }).get()
  if (items.length) {
    await db.collection('carts').doc(items[0]._id).remove()
  }
  return success(null, '已移除')
}

async function handleCartClear(user) {
  if (!user) return fail(1002, '请先登录')
  const { data: items } = await db.collection('carts').where({ user_id: user._id }).get()
  for (const item of items) {
    await db.collection('carts').doc(item._id).remove()
  }
  return success(null, '已清空')
}

// ==================== 订单实现 ====================

async function handleOrderCreate(user, data = {}) {
  if (!user) return fail(1002, '请先登录')
  const { merchantId, serviceType, items, addressId, appointmentTime, remark } = data

  if (!merchantId || !serviceType || !items?.length || !addressId) return fail(1001, '参数不完整')

  // 获取商家
  const { data: merchants } = await db.collection('merchants').doc(String(merchantId)).get()
  if (!merchants.length) return fail(1004, '商家不存在')
  const merchant = merchants[0]

  const serviceNames = { 1: '食材配送', 2: '成品菜配送', 3: '上门做菜' }
  const serviceName = serviceNames[serviceType] || '未知服务'

  // 计算金额
  let totalAmount = 0
  const orderItems = []

  for (const item of items) {
    const { data: dishes } = await db.collection('dishes').doc(String(item.dishId)).get()
    if (!dishes.length) return fail(1004, `菜品${item.dishId}不存在`)
    const dish = dishes[0]
    if (dish.stock < item.quantity) return fail(2003, `"${dish.name}"库存不足`)

    const amount = dish.price * item.quantity
    totalAmount += amount
    orderItems.push({
      dish_id: dish._id,
      dish_name: dish.name,
      dish_image: dish.image || '',
      price: dish.price,
      quantity: item.quantity,
      amount
    })
  }

  // 获取地址
  const { data: addresses } = await db.collection('addresses').doc(String(addressId)).get()
  if (!addresses.length) return fail(1004, '地址不存在')
  const addr = addresses[0]

  const deliveryFee = merchant.delivery_fee || 0
  const payAmount = Math.round((totalAmount + deliveryFee) * 100) / 100
  const orderNo = generateOrderNo()
  const now = new Date().toISOString()

  // 判断是否需要家长代付
  let isNeedPayApproval = false
  const familyId = user.current_family_id
  if (familyId) {
    const { data: members } = await db.collection('family_members').where({ family_id: familyId, user_id: user._id }).get()
    if (members.length && members[0].role === 'child') {
      isNeedPayApproval = true
    }
  }

  const order = {
    order_no: orderNo,
    user_id: user._id,
    family_id: familyId || '',
    merchant_id: String(merchantId),
    merchant_name: merchant.name,
    service_type: serviceType,
    service_name: serviceName,
    total_amount: Math.round(totalAmount * 100) / 100,
    delivery_fee: deliveryFee,
    discount_amount: 0,
    pay_amount: payAmount,
    address_id: String(addressId),
    address_info: `${addr.province}${addr.city}${addr.district}${addr.detail}`,
    contact_name: addr.name,
    contact_phone: addr.phone,
    appointment_time: appointmentTime || now,
    remark: remark || '',
    status: 1,
    pay_status: 0,
    is_need_pay_approval: isNeedPayApproval,
    payer_id: '',
    pay_time: '',
    create_time: now,
    update_time: now
  }

  const { id: orderId } = await db.collection('orders').add(order)

  // 添加订单项
  for (const oi of orderItems) {
    await db.collection('order_items').add({ ...oi, order_id: orderId, create_time: now })
  }

  // 扣减库存
  for (const item of items) {
    const { data: dishes } = await db.collection('dishes').doc(String(item.dishId)).get()
    if (dishes.length) {
      const dish = dishes[0]
      await db.collection('dishes').doc(dish._id).update({
        stock: dish.stock - item.quantity,
        sales: (dish.sales || 0) + item.quantity
      })
    }
  }

  // 清空购物车中该商家的商品
  const { data: cartItems } = await db.collection('carts').where({ user_id: user._id, merchant_id: String(merchantId) }).get()
  for (const ci of cartItems) {
    await db.collection('carts').doc(ci._id).remove()
  }

  // 孩子下单通知家长
  if (isNeedPayApproval && familyId) {
    const { data: parents } = await db.collection('family_members').where({ family_id: familyId, role: 'parent' }).get()
    for (const p of parents) {
      await db.collection('notifications').add({
        user_id: p.user_id,
        type: 'pay_approval',
        title: '代付请求',
        content: `家庭成员${user.nickname}请求您为订单${orderNo}代付¥${payAmount}`,
        related_id: orderId,
        is_read: false,
        create_time: now
      })
    }
  }

  return success({ orderId, orderNo, payAmount, isNeedPayApproval }, '创建订单成功')
}

async function handleOrderList(user, data = {}) {
  if (!user) return fail(1002, '请先登录')
  const { status, page = 1, pageSize = 20 } = data

  let query = db.collection('orders').where({ user_id: user._id })
  if (status) query = db.collection('orders').where({ user_id: user._id, status: Number(status) })

  const { data: list } = await query.orderBy('create_time', 'desc').skip((page - 1) * pageSize).limit(pageSize).get()
  const { total } = await query.count()

  return success({ total, list })
}

async function handleOrderDetail(user, data = {}) {
  if (!user) return fail(1002, '请先登录')
  const { orderId } = data

  const { data: orders } = await db.collection('orders').doc(String(orderId)).get()
  if (!orders.length) return fail(1004, '订单不存在')

  const order = orders[0]
  const { data: items } = await db.collection('order_items').where({ order_id: order._id }).get()
  order.items = items

  return success(order)
}

async function handleOrderUpdateStatus(user, data = {}) {
  if (!user) return fail(1002, '请先登录')
  const { orderId, status: newStatus } = data

  const { data: orders } = await db.collection('orders').doc(String(orderId)).get()
  if (!orders.length) return fail(1004, '订单不存在')
  const order = orders[0]

  // 恢复库存（取消订单）
  if (newStatus === 8 && order.status <= 3) {
    const { data: items } = await db.collection('order_items').where({ order_id: order._id }).get()
    for (const item of items) {
      const { data: dishes } = await db.collection('dishes').doc(item.dish_id).get()
      if (dishes.length) {
        await db.collection('dishes').doc(dishes[0]._id).update({
          stock: dishes[0].stock + item.quantity,
          sales: Math.max(0, (dishes[0].sales || 0) - item.quantity)
        })
      }
    }
  }

  await db.collection('orders').doc(order._id).update({
    status: newStatus,
    pay_status: newStatus === 7 ? 2 : order.pay_status,
    update_time: new Date().toISOString()
  })

  return success(null, '状态更新成功')
}

async function handleFamilyOrders(user, data = {}) {
  if (!user) return fail(1002, '请先登录')
  const { familyId, page = 1, pageSize = 20 } = data
  if (!familyId) return fail(1001, '请先加入家庭')

  const { data: list } = await db.collection('orders').where({ family_id: String(familyId) }).orderBy('create_time', 'desc').skip((page - 1) * pageSize).limit(pageSize).get()

  return success({ list })
}

// ==================== 支付实现 ====================

async function handleOrderPay(user, data = {}) {
  if (!user) return fail(1002, '请先登录')
  const { orderId } = data

  const { data: orders } = await db.collection('orders').doc(String(orderId)).get()
  if (!orders.length) return fail(1004, '订单不存在')
  const order = orders[0]

  if (order.status !== 1) return fail(2002, '订单状态不支持支付')

  const now = new Date().toISOString()
  const paymentNo = 'PAY' + Date.now() + Math.floor(Math.random() * 10000)
  const transactionId = 'TXN' + Date.now()

  // 记录支付
  await db.collection('payments').add({
    order_id: order._id,
    payment_no: paymentNo,
    payer_id: user._id,
    amount: order.pay_amount,
    pay_type: order.is_need_pay_approval ? 2 : 1,
    transaction_id: transactionId,
    status: 1,
    pay_time: now,
    create_time: now
  })

  // 更新订单状态
  await db.collection('orders').doc(order._id).update({
    status: 2,
    pay_status: 1,
    payer_id: user._id,
    pay_time: now,
    is_need_pay_approval: false,
    update_time: now
  })

  return success({ orderId: order._id, paymentNo })
}

async function handleRequestApproval(user, data = {}) {
  if (!user) return fail(1002, '请先登录')
  const { orderId } = data

  const { data: orders } = await db.collection('orders').doc(String(orderId)).get()
  if (!orders.length) return fail(1004, '订单不存在')
  const order = orders[0]

  const familyId = user.current_family_id
  if (!familyId) return fail(1001, '未加入家庭')

  const { data: parents } = await db.collection('family_members').where({ family_id: familyId, role: 'parent' }).get()
  const now = new Date().toISOString()
  for (const p of parents) {
    await db.collection('notifications').add({
      user_id: p.user_id,
      type: 'pay_approval',
      title: '代付请求',
      content: `${user.nickname}请求为订单${order.order_no}代付¥${order.pay_amount}`,
      related_id: order._id,
      is_read: false,
      create_time: now
    })
  }

  await db.collection('orders').doc(order._id).update({ is_need_pay_approval: true, update_time: now })
  return success(null, '代付请求已发送')
}

// ==================== 家庭实现 ====================

async function handleFamilyCreate(user, data = {}) {
  if (!user) return fail(1002, '请先登录')
  const { name } = data
  if (!name?.trim()) return fail(1001, '请输入家庭名称')

  const now = new Date().toISOString()
  const { id: familyId } = await db.collection('families').add({
    name: name.trim(),
    creator_id: user._id,
    member_count: 1,
    create_time: now,
    update_time: now
  })

  await db.collection('family_members').add({
    family_id: familyId,
    user_id: user._id,
    role: 'parent',
    join_time: now
  })

  await db.collection('users').doc(user._id).update({ current_family_id: familyId })
  return success({ familyId, familyName: name.trim() }, '创建家庭成功')
}

async function handleFamilyJoin(user, data = {}) {
  if (!user) return fail(1002, '请先登录')
  const { inviteCode } = data
  if (!inviteCode?.trim()) return fail(1001, '请输入邀请码')

  const { data: invites } = await db.collection('invite_codes').where({ code: inviteCode.trim().toUpperCase(), is_used: false }).get()
  if (!invites.length) return fail(1004, '邀请码无效')
  const invite = invites[0]

  if (new Date(invite.expire_time) < new Date()) return fail(1005, '邀请码已过期')

  // 检查是否已加入
  const { data: existing } = await db.collection('family_members').where({ family_id: invite.family_id, user_id: user._id }).get()
  if (existing.length) return fail(1006, '已经是该家庭成员')

  const now = new Date().toISOString()
  await db.collection('family_members').add({
    family_id: invite.family_id,
    user_id: user._id,
    role: 'child',
    join_time: now
  })

  // 更新家庭人数
  const { data: families } = await db.collection('families').doc(invite.family_id).get()
  if (families.length) {
    await db.collection('families').doc(invite.family_id).update({ member_count: (families[0].member_count || 1) + 1 })
  }

  await db.collection('invite_codes').doc(invite._id).update({ is_used: true })
  await db.collection('users').doc(user._id).update({ current_family_id: invite.family_id })

  const family = families[0]
  return success({ familyId: invite.family_id, familyName: family?.name || '' }, '加入家庭成功')
}

async function handleFamilyInfo(user, data = {}) {
  if (!user) return fail(1002, '请先登录')
  const familyId = data.familyId || user.current_family_id
  if (!familyId) return fail(1001, '请先创建或加入家庭')

  const { data: families } = await db.collection('families').doc(String(familyId)).get()
  if (!families.length) return fail(1004, '家庭不存在')
  return success(families[0])
}

async function handleFamilyMembers(user, data = {}) {
  if (!user) return fail(1002, '请先登录')
  const familyId = data.familyId || user.current_family_id
  if (!familyId) return fail(1001, '请先加入家庭')

  const { data: members } = await db.collection('family_members').where({ family_id: String(familyId) }).get()
  const list = []
  for (const m of members) {
    const { data: users } = await db.collection('users').doc(m.user_id).get()
    if (users.length) {
      const u = users[0]
      list.push({
        id: u._id,
        nickname: u.nickname,
        phone: u.phone,
        avatar: u.avatar,
        role: m.role,
        join_time: m.join_time
      })
    }
  }
  return success(list)
}

async function handleMyFamilies(user) {
  if (!user) return fail(1002, '请先登录')
  const { data: members } = await db.collection('family_members').where({ user_id: user._id }).get()
  const families = []
  for (const m of members) {
    const { data: fams } = await db.collection('families').doc(m.family_id).get()
    if (fams.length) {
      families.push({
        familyId: fams[0]._id,
        familyName: fams[0].name,
        role: m.role,
        memberCount: fams[0].member_count
      })
    }
  }
  return success(families)
}

async function handleGenerateInvite(user, data = {}) {
  if (!user) return fail(1002, '请先登录')
  const { familyId } = data
  const { data: members } = await db.collection('family_members').where({ family_id: String(familyId), user_id: user._id, role: 'parent' }).get()
  if (!members.length) return fail(1003, '仅家长可生成邀请码')

  const code = generateInviteCode()
  const expireTime = new Date()
  expireTime.setDate(expireTime.getDate() + 7)

  await db.collection('invite_codes').add({
    code,
    family_id: String(familyId),
    created_by: user._id,
    expire_time: expireTime.toISOString(),
    is_used: false,
    create_time: new Date().toISOString()
  })

  return success({ inviteCode: code, expireTime: expireTime.toISOString() })
}

async function handleFamilySwitch(user, data = {}) {
  if (!user) return fail(1002, '请先登录')
  const { familyId } = data
  await db.collection('users').doc(user._id).update({ current_family_id: String(familyId) })
  return success(null, '切换成功')
}

async function handleSetMemberRole(user, data = {}) {
  if (!user) return fail(1002, '请先登录')
  const { familyId, memberUserId, role } = data
  if (!['parent', 'child'].includes(role)) return fail(1001, '无效角色')

  await db.collection('family_members').where({ family_id: String(familyId), user_id: String(memberUserId) }).update({ role })
  return success(null, '角色修改成功')
}

async function handleRemoveMember(user, data = {}) {
  if (!user) return fail(1002, '请先登录')
  const { familyId, memberUserId } = data

  const { data: members } = await db.collection('family_members').where({ family_id: String(familyId), user_id: String(memberUserId) }).get()
  if (members.length) {
    await db.collection('family_members').doc(members[0]._id).remove()
    const { data: fams } = await db.collection('families').doc(String(familyId)).get()
    if (fams.length) {
      await db.collection('families').doc(String(familyId)).update({ member_count: Math.max(1, (fams[0].member_count || 2) - 1) })
    }
  }
  return success(null, '移除成功')
}

// 家庭仪表盘：一次请求返回所有家庭数据（info + members + orders）
async function handleFamilyDashboard(user, data = {}) {
  if (!user) return fail(1002, '请先登录')

  const familyId = data.familyId || user.current_family_id
  if (!familyId) return success({ hasFamily: false })

  try {
    const [familyRes, membersRes, ordersRes] = await Promise.all([
      db.collection('families').doc(String(familyId)).get(),
      db.collection('family_members').where({ family_id: String(familyId) }).get(),
      db.collection('orders').where({ family_id: String(familyId) }).orderBy('create_time', 'desc').limit(10).get()
    ])

    const family = familyRes.data[0] || null
    const rawMembers = membersRes.data || []

    // 补全成员用户信息
    const members = []
    for (const m of rawMembers) {
      const { data: users } = await db.collection('users').doc(m.user_id).get()
      if (users.length) {
        const u = users[0]
        members.push({
          id: u._id,
          nickname: u.nickname,
          phone: u.phone,
          avatar: u.avatar,
          role: m.role,
          join_time: m.join_time
        })
      }
    }

    // 补全订单用户名
    const orders = (ordersRes.data || []).map(o => ({
      _id: o._id,
      merchant_name: o.merchant_name,
      service_name: o.service_name,
      pay_amount: o.pay_amount,
      status: o.status,
      create_time: o.create_time,
      user_id: o.user_id
    }))

    return success({
      hasFamily: true,
      family,
      members,
      orders
    })
  } catch (e) {
    return success({
      hasFamily: false,
      members: [],
      orders: []
    })
  }
}

// ==================== 地址实现 ====================

async function handleAddressList(user) {
  if (!user) return fail(1002, '请先登录')
  const { data: list } = await db.collection('addresses').where({ user_id: user._id }).orderBy('is_default', 'desc').orderBy('create_time', 'desc').get()
  return success(list)
}

async function handleAddressCreate(user, data = {}) {
  if (!user) return fail(1002, '请先登录')
  if (!data.name || !data.phone || !data.detail) return fail(1001, '请完善信息')

  if (data.is_default) {
    const { data: addrs } = await db.collection('addresses').where({ user_id: user._id, is_default: true }).get()
    for (const a of addrs) {
      await db.collection('addresses').doc(a._id).update({ is_default: false })
    }
  }

  const now = new Date().toISOString()
  const address = {
    user_id: user._id,
    name: data.name,
    phone: data.phone,
    province: data.province || '',
    city: data.city || '',
    district: data.district || '',
    detail: data.detail,
    latitude: data.latitude || 0,
    longitude: data.longitude || 0,
    is_default: data.is_default || false,
    create_time: now,
    update_time: now
  }

  const { id } = await db.collection('addresses').add(address)
  return success({ ...address, _id: id }, '添加成功')
}

async function handleAddressUpdate(user, data = {}) {
  if (!user) return fail(1002, '请先登录')
  const { addressId, ...updates } = data
  updates.update_time = new Date().toISOString()
  await db.collection('addresses').doc(String(addressId)).update(updates)
  return success(null, '更新成功')
}

async function handleAddressDelete(user, data = {}) {
  if (!user) return fail(1002, '请先登录')
  const { addressId } = data
  await db.collection('addresses').doc(String(addressId)).remove()
  return success(null, '删除成功')
}

async function handleAddressSetDefault(user, data = {}) {
  if (!user) return fail(1002, '请先登录')
  const { addressId } = data
  const { data: addrs } = await db.collection('addresses').where({ user_id: user._id, is_default: true }).get()
  for (const a of addrs) {
    await db.collection('addresses').doc(a._id).update({ is_default: false })
  }
  await db.collection('addresses').doc(String(addressId)).update({ is_default: true, update_time: new Date().toISOString() })
  return success(null, '已设为默认')
}

// ==================== 评价实现 ====================

async function handleReviewCreate(user, data = {}) {
  if (!user) return fail(1002, '请先登录')
  const { orderId, merchantId, rating, content, isAnonymous } = data
  if (!rating || !content) return fail(1001, '请完善评价')

  const now = new Date().toISOString()
  const { id } = await db.collection('reviews').add({
    order_id: String(orderId),
    merchant_id: String(merchantId),
    user_id: user._id,
    rating,
    content,
    images: '',
    merchant_reply: '',
    is_anonymous: isAnonymous || false,
    create_time: now
  })

  // 更新商家评分
  const { data: reviews } = await db.collection('reviews').where({ merchant_id: String(merchantId) }).get()
  const avgRating = reviews.length > 0 ? Math.round((reviews.reduce((s, r) => s + r.rating, 0) / reviews.length) * 10) / 10 : rating
  await db.collection('merchants').doc(String(merchantId)).update({ rating: avgRating })

  return success({ _id: id }, '评价成功')
}

async function handleOrderReview(user, data = {}) {
  if (!user) return fail(1002, '请先登录')
  const { orderId } = data
  const { data: reviews } = await db.collection('reviews').where({ order_id: String(orderId), user_id: user._id }).get()
  return success(reviews[0] || null)
}

async function handleMerchantReviews(data = {}) {
  const { merchantId, page = 1, pageSize = 10 } = data
  const { data: list } = await db.collection('reviews').where({ merchant_id: String(merchantId) }).orderBy('create_time', 'desc').skip((page - 1) * pageSize).limit(pageSize).get()
  const { total } = await db.collection('reviews').where({ merchant_id: String(merchantId) }).count()

  return success({ total, list })
}

// ==================== 通知实现 ====================

async function handleNotificationList(user, data = {}) {
  if (!user) return fail(1002, '请先登录')
  const { page = 1, pageSize = 20 } = data
  const { data: list } = await db.collection('notifications').where({ user_id: user._id }).orderBy('create_time', 'desc').skip((page - 1) * pageSize).limit(pageSize).get()
  const { total } = await db.collection('notifications').where({ user_id: user._id }).count()
  return success({ total, list })
}

async function handleNotificationRead(user, data = {}) {
  if (!user) return fail(1002, '请先登录')
  const { notificationId } = data
  await db.collection('notifications').doc(String(notificationId)).update({ is_read: true })
  return success(null, '已读')
}

async function handleUnreadCount(user) {
  if (!user) return fail(1002, '请先登录')
  const { total } = await db.collection('notifications').where({ user_id: user._id, is_read: false }).count()
  return success({ count: total })
}
