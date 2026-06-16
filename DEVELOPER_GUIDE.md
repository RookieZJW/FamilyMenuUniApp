# 家庭菜单 UniApp 小程序 - 开发者文档

> **版本**: v1.0.0 | **更新日期**: 2026-06-10 | **目标平台**: H5 + 微信小程序

---

## 目录

1. [项目概述](#1-项目概述)
2. [技术架构](#2-技术架构)
3. [项目结构](#3-项目结构)
4. [数据库设计](#4-数据库设计)
5. [API 接口文档](#5-api接口文档)
6. [核心功能详解](#6-核心功能详解)
7. [环境搭建与运行](#7-环境搭建与运行)
8. [数据导入指南](#8-数据导入指南)
9. [打包与发布](#9-打包与发布)
10. [UI设计规范](#10-ui设计规范)

---

## 1. 项目概述

### 1.1 项目定位

**家庭菜单**是一款面向家庭用户的一站式餐饮服务小程序，提供三大核心服务：

| 服务 | 说明 |
|------|------|
| 🥬 **食材配送** | 新鲜食材直送到家，用户自行烹饪 |
| 🍱 **成品菜配送** | 商家做好菜品直接配送，即热即食 |
| 👨‍🍳 **上门做菜** | 专业厨师携带食材上门，在家享受大厨手艺 |

### 1.2 核心特色

- **家庭共享**：家庭成员可互相查看订单动态
- **家长代付**：孩子点餐自动通知家长付款
- **多商家选择**：12家不同类型商家，川菜/粤菜/湘菜/日料/海鲜等
- **100+菜品**：丰富菜品库，覆盖各种口味需求

### 1.3 运行平台

- **H5**（主要）：浏览器运行，适合移动端网页访问
- **微信小程序**（兼容）：支持微信开发者工具运行
- **数据库**：阿里云 uniCloud 云数据库（MongoDB）

---

## 2. 技术架构

### 2.1 技术栈

| 层级 | 技术 | 版本 |
|------|------|------|
| 前端框架 | UniApp (Vue 3) | ^3.0.0 |
| 状态管理 | Vuex | ^4.0.0 |
| 构建工具 | Vite | ^4.0.0 |
| UI 组件库 | uni-ui | ^1.4.0 |
| CSS 预处理 | SCSS | - |
| 云服务 | uniCloud (阿里云) | - |
| 数据库 | MongoDB (via uniCloud) | - |
| 认证 | JWT (自实现) | - |

### 2.2 架构图

```
┌─────────────────────────────────────────┐
│              前端 (UniApp)               │
│  ┌─────────┐ ┌─────────┐ ┌───────────┐ │
│  │  Pages   │ │Components│ │   Store   │ │
│  │ (15+页)  │ │  (6个)  │ │  (Vuex)   │ │
│  └────┬─────┘ └─────────┘ └─────┬─────┘ │
│       │         ┌─────────┐     │       │
│       └────────→│ API层    │←────┘       │
│                 └────┬─────┘             │
├──────────────────────┼───────────────────┤
│              uniCloud 云函数              │
│  ┌──────────────────┐┌──────────────────┐│
│  │ family-menu-api  ││   JWT 认证中间件  ││
│  │  统一路由云函数   ││                  ││
│  └────────┬─────────┘└──────────────────┘│
├───────────┼──────────────────────────────┤
│     MongoDB (阿里云数据库)                │
│  15个集合   ·   100+种子数据              │
└─────────────────────────────────────────┘
```

---

## 3. 项目结构

```
family-menu-uni-app/
├── pages/                         # 页面目录
│   ├── index/index.vue           # 🏠 首页
│   ├── login/login.vue           # 🔐 登录/注册
│   ├── merchant/
│   │   ├── list.vue              # 🏪 商家列表
│   │   └── detail.vue           # 🏪 商家详情+点餐
│   ├── search/index.vue          # 🔍 搜索
│   ├── cart/index.vue            # 🛒 购物车
│   ├── order/
│   │   ├── confirm.vue           # 📋 确认订单
│   │   ├── list.vue              # 📋 订单列表
│   │   └── detail.vue           # 📄 订单详情
│   ├── family/index.vue          # 👨‍👩‍👧‍👦 家庭管理
│   ├── mine/index.vue            # 👤 个人中心
│   ├── address/
│   │   ├── list.vue              # 📍 地址列表
│   │   └── edit.vue             # ✏️ 编辑地址
│   ├── notification/list.vue     # 🔔 通知列表
│   └── review/edit.vue          # ⭐ 评价订单
├── components/                    # 公共组件
│   ├── NavBar.vue                # 自定义导航栏
│   ├── MerchantCard.vue          # 商家卡片
│   ├── DishCard.vue              # 菜品卡片（含加减按钮）
│   ├── OrderCard.vue             # 订单卡片
│   └── Empty.vue                 # 空状态
├── api/                           # API 接口层
│   ├── index.js                  # 请求封装（云函数/HTTP双模式）
│   ├── user.js                   # 用户接口
│   ├── merchant.js               # 商家/菜品接口
│   ├── cart.js                   # 购物车接口
│   ├── order.js                  # 订单接口
│   ├── family.js                 # 家庭管理接口
│   ├── address.js                # 地址接口
│   ├── review.js                 # 评价接口
│   └── notification.js           # 通知接口
├── store/index.js                 # Vuex 全局状态
├── utils/                         # 工具函数
│   ├── index.js                  # 通用工具（格式化/验证/常量）
│   ├── auth.js                   # 认证工具
│   └── validator.js              # 表单验证
├── uniCloud-aliyun/               # uniCloud 云服务
│   ├── cloudfunctions/
│   │   ├── family-menu-api/      # 统一API云函数（核心）
│   │   │   ├── index.js          # 路由+所有业务逻辑
│   │   │   └── package.json
│   │   └── common/               # 公共工具模块
│   │       └── index.js
│   └── database/
│       └── db_init_config.json   # 数据库初始化配置
├── data/                          # 🔴 JSON种子数据文件
│   ├── users.json                # 用户数据（5个演示用户）
│   ├── merchants.json            # 商家数据（12家）
│   ├── dish_categories.json      # 分类数据（48个分类）
│   ├── dishes.json + dishes_2.json # 菜品数据（70+道菜）
│   ├── banners.json              # 轮播图数据
│   ├── families.json             # 家庭数据
│   ├── family_members.json       # 家庭成员数据
│   ├── addresses.json            # 地址数据
│   ├── invite_codes.json         # 邀请码数据
│   ├── reviews.json              # 评价数据
│   └── notifications.json        # 通知数据
├── static/images/                 # 静态资源
├── manifest.json                  # UniApp 配置
├── pages.json                     # 页面路由配置
├── App.vue                        # 根组件+全局样式
├── main.js                        # 入口文件
├── uni.scss                       # 全局SCSS变量
├── package.json                   # Node依赖
├── DEVELOPER_GUIDE.md             # 📖 本文档
└── README.md                      # 项目说明
```

---

## 4. 数据库设计

### 4.1 集合（表）总览

| 集合名 | 说明 | 数据量 |
|--------|------|--------|
| `users` | 用户账号 | 5条种子 |
| `families` | 家庭组 | 2条种子 |
| `family_members` | 家庭成员关系 | 5条种子 |
| `invite_codes` | 家庭邀请码 | 3条种子 |
| `merchants` | 商家信息 | 12条种子 |
| `dish_categories` | 菜品分类 | 48条种子 |
| `dishes` | 菜品信息 | 70+条种子 |
| `addresses` | 收货地址 | 5条种子 |
| `carts` | 购物车 | 运行时动态 |
| `orders` | 订单 | 运行时动态 |
| `order_items` | 订单项 | 运行时动态 |
| `payments` | 支付记录 | 运行时动态 |
| `reviews` | 商品评价 | 8条种子 |
| `notifications` | 系统通知 | 5条种子 |
| `banners` | 首页轮播 | 4条种子 |

### 4.2 核心表结构

#### users（用户表）

```json
{
  "_id": "user_demo_001",
  "phone": "13800138000",
  "password_hash": "sha256(password + secret)",
  "nickname": "小明爸爸",
  "avatar": "",
  "role": "normal",
  "current_family_id": "family_001",
  "last_login_time": "2026-06-10T10:00:00.000Z",
  "create_time": "2026-01-01T08:00:00.000Z",
  "update_time": "2026-06-10T10:00:00.000Z"
}
```

> **演示账号密码**: 所有演示用户的密码都是 `123456`

#### merchants（商家表）

```json
{
  "_id": "merchant_001",
  "name": "川味轩",
  "logo": "🏠",
  "cuisine_type": "川菜",
  "services": "食材配送,成品菜配送,上门做菜",
  "rating": 4.8,
  "delivery_fee": 5,
  "min_order_amount": 20,
  "delivery_range": 3000,
  "total_sales": 12580,
  "status": 1,
  "description": "正宗川菜，麻辣鲜香",
  "phone": "13800138101",
  "address": "美食街1号",
  "business_hours": "09:00-22:00"
}
```

**商家列表**:

| ID | 名称 | 菜系 | 服务 | 评分 |
|----|------|------|------|------|
| merchant_001 | 川味轩 | 川菜 | 食材/成品/上门 | ⭐4.8 |
| merchant_002 | 粤味坊 | 粤菜 | 食材/成品 | ⭐4.6 |
| merchant_003 | 湘味馆 | 湘菜 | 成品/上门 | ⭐4.5 |
| merchant_004 | 鲜蔬食材站 | 生鲜 | 食材 | ⭐4.7 |
| merchant_005 | 私厨到家 | 上门私厨 | 上门 | ⭐4.9 |
| merchant_006 | 日料一番 | 日料 | 食材/成品 | ⭐4.7 |
| merchant_007 | 鲁味居 | 鲁菜 | 食材/成品/上门 | ⭐4.4 |
| merchant_008 | 甜心烘焙坊 | 烘焙甜点 | 成品 | ⭐4.9 |
| merchant_009 | 苏味馆 | 苏菜 | 食材/成品 | ⭐4.5 |
| merchant_010 | 烤肉工坊 | 烧烤 | 食材/成品 | ⭐4.3 |
| merchant_011 | 面点王 | 面食 | 成品 | ⭐4.6 |
| merchant_012 | 海鲜大咖 | 海鲜 | 食材/成品/上门 | ⭐4.8 |

#### orders（订单表）

```json
{
  "_id": "order_demo_001",
  "order_no": "20260610123000456",
  "user_id": "user_demo_003",
  "family_id": "family_001",
  "merchant_id": "merchant_001",
  "merchant_name": "川味轩",
  "service_type": 1,
  "service_name": "食材配送",
  "total_amount": 48.00,
  "delivery_fee": 5.00,
  "discount_amount": 0,
  "pay_amount": 53.00,
  "address_id": "addr_001",
  "address_info": "广东省广州市天河区体育西路123号",
  "contact_name": "张先生",
  "contact_phone": "13800138000",
  "appointment_time": "2026-06-10T12:00:00.000Z",
  "remark": "少放辣椒",
  "status": 1,
  "pay_status": 0,
  "is_need_pay_approval": true,
  "payer_id": "",
  "create_time": "2026-06-10T12:30:00.000Z",
  "update_time": "2026-06-10T12:30:00.000Z"
}
```

#### 订单状态枚举

| status | 含义 | 可执行操作 |
|--------|------|-----------|
| 1 | 待支付 | 支付 / 取消 |
| 2 | 待商家接单 | 取消 |
| 3 | 商家已接单 | — |
| 4 | 配送中 | 确认收货 |
| 5 | 待上门 | — |
| 6 | 服务中 | 确认收货 |
| 7 | 已完成 | 评价 |
| 8 | 已取消 | — |

---

## 5. API接口文档

### 5.1 统一调用方式

所有业务接口通过 `family-menu-api` 云函数统一路由：

```javascript
// 前端调用
const result = await uniCloud.callFunction({
  name: 'family-menu-api',
  data: {
    action: 'user-login',  // 操作名
    data: { phone, password }, // 业务数据
    token: uni.getStorageSync('token') // JWT Token
  }
})
```

### 5.2 接口列表

#### 用户认证

| Action | 说明 | 参数 | 认证 |
|--------|------|------|------|
| `user-login` | 手机号+密码登录 | `{phone, password}` | 否 |
| `user-register` | 注册新用户 | `{phone, password, nickname}` | 否 |
| `user-info` | 获取当前用户信息 | `{}` | 是 |
| `user-update` | 更新用户信息 | `{nickname?, avatar?}` | 是 |

#### 商家菜品

| Action | 说明 | 参数 | 
|--------|------|------|
| `merchant-list` | 商家列表 | `{page, pageSize, serviceType?, keyword?, sortBy?}` |
| `merchant-detail` | 商家详情+菜品 | `{merchantId}` |
| `dish-list` | 菜品列表 | `{merchantId?, categoryId?, keyword?, page}` |
| `home-data` | 首页数据 | `{}` |
| `search` | 全局搜索 | `{keyword}` |

#### 购物车

| Action | 说明 | 认证 |
|--------|------|------|
| `cart-list` | 获取购物车 | 是 |
| `cart-add` | 添加到购物车 | 是 |
| `cart-update` | 更新数量 | 是 |
| `cart-remove` | 删除商品 | 是 |
| `cart-clear` | 清空购物车 | 是 |

#### 订单

| Action | 说明 | 认证 |
|--------|------|------|
| `order-create` | 创建订单 | 是 |
| `order-list` | 我的订单 | 是 |
| `order-detail` | 订单详情 | 是 |
| `order-update-status` | 更新订单状态 | 是 |
| `family-orders` | 家庭共享订单 | 是 |

#### 支付

| Action | 说明 | 认证 |
|--------|------|------|
| `order-pay` | 支付订单 | 是 |
| `order-request-approval` | 申请家长代付 | 是 |

### 5.3 响应格式

```json
{
  "code": 0,        // 0=成功, 1xxx=参数错误, 2xxx=业务错误, 5xxx=服务器错误
  "message": "操作成功",
  "data": {}        // 具体数据
}
```

**错误码列表**:

| Code | 含义 |
|------|------|
| 0 | 成功 |
| 1001 | 参数错误 |
| 1002 | 认证失败 / 未登录 |
| 1003 | 权限不足 |
| 1004 | 资源不存在 |
| 1005 | 资源已过期 |
| 1006 | 资源已存在 / 重复操作 |
| 2002 | 订单状态不允许该操作 |
| 2003 | 库存不足 |
| 5001 | 服务器内部错误 |

---

## 6. 核心功能详解

### 6.1 用户登录注册

- 手机号 + 密码登录
- 手机号唯一，注册时校验
- JWT Token 72小时有效期
- 密码 SHA256 哈希存储

### 6.2 三种服务类型

| 服务 | serviceType | 配送费 | 说明 |
|------|-------------|--------|------|
| 食材配送 | 1 | 取决于商家 | 配送食材，用户自行烹饪 |
| 成品菜配送 | 2 | 取决于商家 | 配送做好的菜品，即热即食 |
| 上门做菜 | 3 | 较高 | 厨师上门服务，含人工费 |

### 6.3 家庭管理

**角色权限**:
- **家长 (parent)**: 可生成邀请码、管理成员角色、代付订单
- **孩子 (child)**: 可点餐、查看家庭订单

**流程**:
1. 用户创建家庭 → 自动成为家长
2. 家长生成6位邀请码（7天有效）
3. 其他用户凭邀请码加入 → 默认角色为"孩子"
4. 家长可提升孩子为家长，也可移除成员

### 6.4 孩子点餐 → 家长代付

```
┌─────────┐     ┌──────────┐     ┌─────────┐
│ 孩子下单  │ ──→ │ 创建订单   │ ──→ │ 通知家长  │
│ (选择商品)│     │ is_need_  │     │ (推送通知) │
└─────────┘     │ approval  │     └────┬────┘
                │ = true    │          │
                └──────────┘          ↓
                              ┌─────────────┐
                              │ 家长收到通知   │
                              │ 确认代付      │
                              │ → 订单状态变更 │
                              └─────────────┘
```

### 6.5 订单状态流转

```
待支付(1) ──支付──→ 待接单(2) ──商家接单──→ 已接单(3)
   │                    │                       │
   └──取消──→ 已取消(8)  └──取消──→ 已取消(8)    ├──配送──→ 配送中(4) ──确认──→ 已完成(7)
                                                │
                                                └──上门──→ 待上门(5) ──开始──→ 服务中(6) ──确认──→ 已完成(7)
```

### 6.6 评价系统

- 仅已完成订单可评价
- 5星评分 + 文字评价（最多500字）
- 支持匿名评价
- 评价后自动更新商家综合评分

---

## 7. 环境搭建与运行

### 7.1 前置要求

- **Node.js** >= 16.x
- **HBuilderX** (推荐) 或 VS Code
- **微信开发者工具** (如需运行小程序)
- 阿里云 uniCloud 账号

### 7.2 安装步骤

```bash
# 1. 克隆/进入项目
cd E:/family-menu-uni-app

# 2. 安装依赖
npm install

# 3. 启动 H5 开发服务器
npm run dev:h5

# 4. 浏览器访问
# http://localhost:8080
```

### 7.3 HBuilderX 运行

1. 打开 HBuilderX
2. 文件 → 导入 → 从本地目录导入 → 选择 `family-menu-uni-app`
3. 运行 → 运行到浏览器 → Chrome
4. 或：运行 → 运行到小程序模拟器 → 微信开发者工具

### 7.4 微信小程序运行

```bash
# 编译到微信小程序
npm run dev:mp-weixin

# 然后在微信开发者工具中打开 dist/dev/mp-weixin 目录
```

### 7.5 uniCloud 配置

1. 在 HBuilderX 中右键项目 → 创建 uniCloud 云开发环境
2. 选择阿里云服务空间
3. 右键 `cloudfunctions/family-menu-api` → 上传云函数
4. 在 uniCloud Web 控制台创建数据库集合
5. 导入 `/data/` 目录下的 JSON 种子数据

---

## 8. 数据导入指南

### 8.1 导入步骤

#### 方式一：uniCloud Web 控制台导入

1. 登录 [uniCloud 阿里云控制台](https://unicloud.dcloud.net.cn/)
2. 选择你的服务空间 → 数据库
3. 创建集合（如 `users`, `merchants`, `dishes` 等）
4. 点击每个集合 → 导入 → 选择对应的 JSON 文件

#### 方式二：API 批量导入

```javascript
// 在云函数中运行数据导入脚本
exports.main = async () => {
  const db = uniCloud.database()
  const data = require('./data/dishes.json')

  for (const item of data) {
    await db.collection('dishes').add(item)
  }
  return { success: true, count: data.length }
}
```

### 8.2 导入顺序

⚠️ **必须按以下顺序导入**（遵循外键依赖）:

1. `users.json`
2. `merchants.json`
3. `dish_categories.json`
4. `dishes.json` + `dishes_2.json`
5. `banners.json`
6. `families.json`
7. `family_members.json`
8. `addresses.json`
9. `invite_codes.json`
10. `reviews.json`
11. `notifications.json`

### 8.3 演示账号

| 角色 | 手机号 | 密码 | 家庭 |
|------|--------|------|------|
| 小明爸爸 | 13800138000 | 123456 | 小明一家人（家长） |
| 小明妈妈 | 13800138001 | 123456 | 小明一家人（家长） |
| 小明 | 13800138002 | 123456 | 小明一家人（孩子） |
| 美食达人小王 | 13900139000 | 123456 | 美食之家（家长） |
| 烹饪爱好者 | 13900139001 | 123456 | 美食之家（孩子） |

---

## 9. 打包与发布

### 9.1 H5 打包

```bash
# 生产构建
npm run build:h5

# 输出目录: dist/build/h5
# 部署到任意静态服务器（Nginx/Apache/OSS）
```

### 9.2 微信小程序发布

```bash
npm run build:mp-weixin
# 输出: dist/build/mp-weixin
# 用微信开发者工具打开后上传审核
```

### 9.3 环境变量

在 `manifest.json` 中配置:
- H5: 修改 `h5.devServer.port` 更改端口
- 微信小程序: 修改 `mp-weixin.appid` 为真实 AppID

---

## 10. UI设计规范

### 10.1 色彩系统

| 用途 | 颜色 | Hex |
|------|------|-----|
| 主题色 | 暖橙 | `#FF6B35` |
| 主题浅色 | 浅橙 | `#FF8F65` |
| 成功 | 绿 | `#07C160` |
| 警告 | 黄 | `#FFC300` |
| 危险 | 红 | `#FA5151` |
| 信息 | 蓝 | `#10AEFF` |
| 背景 | 浅灰 | `#F5F6FA` |
| 文字主色 | 深黑 | `#1A1A1A` |
| 文字辅色 | 灰色 | `#666666` |

### 10.2 圆角规范

| 元素 | 圆角 |
|------|------|
| 小按钮/标签 | 8rpx |
| 标准卡片 | 20rpx |
| 大卡片/弹窗 | 24rpx |
| 按钮 | 40rpx (胶囊形) |

### 10.3 间距规范

| 级别 | 值 |
|------|-----|
| xs | 8rpx |
| sm | 16rpx |
| md | 24rpx |
| lg | 32rpx |
| xl | 40rpx |

### 10.4 字体大小

| 级别 | 值 | 用途 |
|------|-----|------|
| xs | 20rpx | 角标 |
| sm | 24rpx | 辅助说明 |
| md | 28rpx | 正文（默认） |
| lg | 32rpx | 小标题 |
| xl | 36rpx | 大标题 |
| xxl | 40rpx+ | 价格/特别强调 |

---

## 附录

### A. 文件清单

- **配置文件**: 8个（package.json, manifest.json, pages.json, uni.scss, App.vue, main.js, vite.config.js, index.html）
- **页面文件**: 15个
- **组件文件**: 5个
- **API模块**: 8个
- **状态管理**: 1个
- **工具函数**: 3个
- **云函数**: 2个（核心API + 公共模块）
- **JSON数据**: 12个文件，100+条种子数据
- **开发者文档**: 1个（本文档）

### B. 常见问题

**Q: H5环境API不通？**
A: 修改 `api/index.js` 中 `USE_CLOUD = false`，并确保本地Flask后端运行在5000端口

**Q: 小程序无法调用云函数？**
A: 确保已在 HBuilderX 中关联 uniCloud 服务空间并上传云函数

**Q: 购物车添加商品失败？**
A: 检查是否已登录，token是否过期

**Q: 家长收不到代付通知？**
A: 确保孩子和家长的 `current_family_id` 一致，且角色正确

---

> 📝 **文档维护**: 本文档随项目迭代持续更新。
> 如有疑问，请查阅项目源码或联系开发团队。
