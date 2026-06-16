# 🚀 家庭菜单共享 — 部署指南

> **版本**: v1.0.0 | **更新日期**: 2026-06-16 | **适用平台**: H5 + 微信小程序 + uniCloud (阿里云)

---

## 目录

1. [部署概览](#1-部署概览)
2. [环境准备](#2-环境准备)
3. [uniCloud 云服务配置](#3-unicloud-云服务配置)
4. [数据库初始化与数据导入](#4-数据库初始化与数据导入)
5. [云函数部署](#5-云函数部署)
6. [H5 部署](#6-h5-部署)
7. [微信小程序部署](#7-微信小程序部署)
8. [Nginx 配置参考](#8-nginx-配置参考)
9. [环境变量与配置切换](#9-环境变量与配置切换)
10. [常见问题排查](#10-常见问题排查)
11. [CI/CD 持续部署](#11-cicd-持续部署)
12. [安全检查清单](#12-安全检查清单)

---

## 1. 部署概览

### 1.1 部署架构

```
┌─────────────────────────────────────────────────┐
│                    用户终端                       │
│  ┌──────────────┐      ┌──────────────────────┐ │
│  │   浏览器 H5    │      │   微信小程序客户端       │ │
│  └──────┬───────┘      └──────────┬───────────┘ │
└─────────┼──────────────────────────┼─────────────┘
          │                          │
          ↓                          ↓
┌─────────────────────────────────────────────────┐
│              静态资源托管 / CDN                    │
│  ┌──────────────────────────────────────────┐   │
│  │  Nginx / OSS / 云托管 (dist/build/h5)     │   │
│  └──────────────────────────────────────────┘   │
└─────────────────────┬───────────────────────────┘
                      │ uniCloud.callFunction()
                      ↓
┌─────────────────────────────────────────────────┐
│            uniCloud 阿里云服务空间                 │
│  ┌──────────────────────────────────────────┐   │
│  │          family-menu-api 云函数             │   │
│  │              (统一业务路由)                  │   │
│  └──────────────┬───────────────────────────┘   │
│  ┌──────────────┴───────────────────────────┐   │
│  │         MongoDB (15 个集合)                │   │
│  └──────────────────────────────────────────┘   │
└─────────────────────────────────────────────────┘
```

### 1.2 部署步骤总览

| 步骤 | 说明 | 预计时间 |
|:----:|------|:--------:|
| 1 | 环境准备 | 10 分钟 |
| 2 | uniCloud 服务空间创建 | 5 分钟 |
| 3 | 数据库初始化 | 10 分钟 |
| 4 | 云函数部署 | 5 分钟 |
| 5 | H5 构建与部署 | 10 分钟 |
| 6 | 微信小程序上传 | 15 分钟 |

---

## 2. 环境准备

### 2.1 必需软件

| 软件 | 最低版本 | 用途 | 下载地址 |
|------|:--------:|------|----------|
| **Node.js** | ≥ 16.x | 项目构建 | [nodejs.org](https://nodejs.org/) |
| **npm** | ≥ 8.x | 包管理 | 随 Node.js 安装 |
| **HBuilderX** | 最新版 | uniCloud 管理、小程序编译 | [dcloud.io](https://www.dcloud.io/hbuilderx.html) |
| **微信开发者工具** | 最新稳定版 | 小程序调试与上传 | [developers.weixin.qq.com](https://developers.weixin.qq.com/miniprogram/dev/devtools/download.html) |

### 2.2 账号准备

| 账号 | 说明 | 注册地址 |
|------|------|----------|
| **DCloud 开发者账号** | uniCloud 服务空间管理 | [dev.dcloud.net.cn](https://dev.dcloud.net.cn/) |
| **阿里云账号** | uniCloud 阿里云服务空间 | [aliyun.com](https://www.aliyun.com/) |
| **微信小程序账号** | 小程序发布 | [mp.weixin.qq.com](https://mp.weixin.qq.com/) |

### 2.3 项目依赖安装

```bash
# 进入项目目录
cd E:/family-menu-uni-app

# 安装所有依赖
npm install

# 验证安装
npm run dev:h5
# 浏览器访问 http://localhost:8080 确认能正常打开
```

---

## 3. uniCloud 云服务配置

### 3.1 创建云服务空间

1. 打开 **HBuilderX**
2. 在项目浏览器中右键项目根目录 → **创建 uniCloud 云开发环境**
3. 选择 **阿里云** 作为云服务提供商
4. 填写服务空间名称（如 `family-menu-prod`）
5. 等待创建完成（约 1-2 分钟）

### 3.2 获取服务空间 ID

创建完成后，在项目根目录会自动生成 `uniCloud-aliyun/cloudfunctions/` 目录。

在 HBuilderX 中：
- **工具** → **uniCloud** → **查看服务空间**
- 记录下你的 **Service Space ID**

### 3.3 配置 manifest.json

确认 `manifest.json` 中的 uniCloud 配置：

```json
{
  "uniCloud": {
    "provider": "aliyun"
  }
}
```

> ⚠️ **注意**：如果使用腾讯云，需将 `provider` 改为 `tcb`，但本项目基于阿里云开发，建议保持一致。

---

## 4. 数据库初始化与数据导入

### 4.1 创建数据库集合

#### 方式一：通过云函数初始化（推荐）

1. 在 HBuilderX 中，右键 `uniCloud-aliyun/cloudfunctions/data-import/`
2. 选择 **上传部署**
3. 在 uniCloud Web 控制台 → **云函数** → 找到 `data-import`
4. 点击 **运行**，传入空参数 `{}`
5. 等待执行完成

#### 方式二：uniCloud Web 控制台手动创建

1. 登录 [uniCloud 阿里云控制台](https://unicloud.dcloud.net.cn/)
2. 选择你的服务空间 → **数据库**
3. 逐一创建以下 15 个集合：

| 序号 | 集合名 | 说明 |
|:----:|--------|------|
| 1 | `users` | 用户表 |
| 2 | `families` | 家庭表 |
| 3 | `family_members` | 家庭成员表 |
| 4 | `invite_codes` | 邀请码表 |
| 5 | `merchants` | 商家表 |
| 6 | `dish_categories` | 菜品分类表 |
| 7 | `dishes` | 菜品表 |
| 8 | `banners` | 轮播图表 |
| 9 | `addresses` | 地址表 |
| 10 | `carts` | 购物车表 |
| 11 | `orders` | 订单表 |
| 12 | `order_items` | 订单明细表 |
| 13 | `payments` | 支付记录表 |
| 14 | `reviews` | 评价表 |
| 15 | `notifications` | 通知表 |

### 4.2 导入种子数据

⚠️ **必须严格按照以下顺序导入**（外键依赖关系）：

```
1.  users.json          →  users 集合
2.  merchants.json      →  merchants 集合
3.  dish_categories.json →  dish_categories 集合
4.  dishes.json         →  dishes 集合
5.  dishes_2.json       →  dishes 集合
6.  banners.json        →  banners 集合
7.  families.json       →  families 集合
8.  family_members.json  →  family_members 集合
9.  addresses.json      →  addresses 集合
10. invite_codes.json   →  invite_codes 集合
11. reviews.json        →  reviews 集合
12. notifications.json  →  notifications 集合
```

#### 导入步骤 (uniCloud Web 控制台)

1. 登录 [uniCloud 控制台](https://unicloud.dcloud.net.cn/)
2. 选择服务空间 → **数据库**
3. 点击目标集合名称（如 `users`）
4. 点击 **导入** 按钮
5. 选择 `data/users.json` 文件
6. 选择导入格式为 **JSON**
7. 确认导入
8. 重复以上步骤导入其余集合

> 💡 **提示**：也可以使用 `data-import` 云函数一键导入所有数据。上传云函数后，在 uniCloud Web 控制台直接运行即可。

### 4.3 验证数据导入

在 uniCloud 控制台的数据库页面，确认每个集合的记录数：

| 集合 | 预期记录数 |
|------|:----------:|
| `users` | 5 |
| `merchants` | 12 |
| `dish_categories` | 48+ |
| `dishes` | 100+ |
| `banners` | 4 |
| `families` | 2 |
| `family_members` | 5 |
| `addresses` | 5 |
| `invite_codes` | 3 |
| `reviews` | 8 |
| `notifications` | 5 |

---

## 5. 云函数部署

### 5.1 部署公共模块

公共模块提供 JWT 认证、密码哈希等基础功能，需要**优先部署**：

1. 在 HBuilderX 中，右键 `uniCloud-aliyun/cloudfunctions/common/`
2. 选择 **上传公共模块**
3. 等待上传完成

### 5.2 部署核心 API 云函数

1. 在 HBuilderX 中，右键 `uniCloud-aliyun/cloudfunctions/family-menu-api/`
2. 选择 **上传部署**
3. 部署类型选择 **上传并运行**（推荐）
4. 等待上传完成，"云函数状态"显示为 **正常运行** 即为成功

### 5.3 部署 data-import 云函数（可选）

用于一键导入种子数据：

1. 右键 `uniCloud-aliyun/cloudfunctions/data-import/`
2. 选择 **上传部署**
3. 部署后在 uniCloud 控制台运行

### 5.4 验证云函数

在 uniCloud Web 控制台 → **云函数** → `family-menu-api` → **运行测试**：

```json
{
  "action": "home-data",
  "data": {}
}
```

预期返回：

```json
{
  "code": 0,
  "message": "操作成功",
  "data": {
    "merchants": [ ... ],  // 最多6个商家
    "dishes": [ ... ]      // 最多10个菜品
  }
}
```

### 5.5 云函数超时与内存配置

| 云函数 | 推荐内存 | 推荐超时 |
|--------|:--------:|:--------:|
| `family-menu-api` | 512 MB | 10 秒 |
| `data-import` | 1024 MB | 30 秒 |
| `common` (公共模块) | — | — |

---

## 6. H5 部署

### 6.1 构建生产版本

```bash
# 在项目根目录执行
npm run build:h5

# 构建产物位于: dist/build/h5/
```

构建完成后的目录结构：

```
dist/build/h5/
├── index.html
├── static/
│   ├── js/
│   ├── css/
│   └── img/
└── ...
```

### 6.2 部署方式选择

| 部署方式 | 适用场景 | 成本 | 推荐度 |
|----------|----------|:----:|:------:|
| **Nginx 自建服务器** | 有服务器资源 | 低 | ⭐⭐⭐⭐⭐ |
| **阿里云 OSS + CDN** | 纯静态托管 | 中 | ⭐⭐⭐⭐ |
| **腾讯云 COS + CDN** | 纯静态托管 | 中 | ⭐⭐⭐⭐ |
| **Vercel / Netlify** | 快速部署测试 | 免费额度 | ⭐⭐⭐ |
| **uniCloud 前端网页托管** | uniCloud 一站式 | 低 | ⭐⭐⭐⭐ |

### 6.3 方式一：Nginx 部署（推荐）

```bash
# 1. 将构建产物上传到服务器
scp -r dist/build/h5/* user@your-server:/var/www/family-menu/

# 2. SSH 登录服务器
ssh user@your-server

# 3. 确认 Nginx 已安装
nginx -v

# 4. 配置 Nginx (参见第8节)
sudo vim /etc/nginx/sites-available/family-menu

# 5. 启用站点
sudo ln -s /etc/nginx/sites-available/family-menu /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl reload nginx
```

### 6.4 方式二：阿里云 OSS 部署

1. 登录 [阿里云 OSS 控制台](https://oss.console.aliyun.com/)
2. 创建 Bucket（如 `family-menu-h5`）
3. 开启**静态网站托管**功能
4. 设置默认首页为 `index.html`
5. 上传 `dist/build/h5/` 下的所有文件到 Bucket 根目录
6. （可选）配置 CDN 加速域名 + HTTPS

### 6.5 方式三：uniCloud 前端网页托管

1. 在 HBuilderX 中，右键项目
2. 选择 **发行** → **上传网站到服务器**
3. 选择目标服务空间
4. 等待上传完成
5. 在 uniCloud 控制台获取访问域名

### 6.6 SPA 路由配置

⚠️ **重要**：由于 H5 使用 Hash 路由模式，所有非静态资源请求必须返回 `index.html`。

在 `manifest.json` 中已配置：

```json
{
  "h5": {
    "router": {
      "mode": "hash",
      "base": ""
    }
  }
}
```

若切换为 History 模式，需确保服务器配置 SPA fallback（见第8节 Nginx 配置）。

---

## 7. 微信小程序部署

### 7.1 前置配置

#### 配置真实 AppID

在 `manifest.json` 中修改微信小程序 AppID：

```json
{
  "mp-weixin": {
    "appid": "你的真实小程序AppID"
  }
}
```

> ⚠️ 当前配置的 AppID `wxa94af2343b53017d` 为开发测试用，发布前必须替换。

#### 配置服务器域名

在微信公众平台 → **开发** → **开发管理** → **开发设置** → **服务器域名** 中配置：

| 类型 | 域名 |
|------|------|
| request 合法域名 | `https://api.next.bspapp.com` (uniCloud 阿里云默认) |
| socket 合法域名 | (如需 WebSocket) |
| uploadFile 合法域名 | `https://api.next.bspapp.com` |
| downloadFile 合法域名 | `https://api.next.bspapp.com` |

### 7.2 编译与预览

```bash
# 编译微信小程序
npm run dev:mp-weixin
# 或
npm run build:mp-weixin

# 编译产物位于: dist/build/mp-weixin/ (生产)
# 或: dist/dev/mp-weixin/ (开发)
```

### 7.3 微信开发者工具操作

1. 打开 **微信开发者工具**
2. 选择 **导入项目**
3. 项目目录选择 `dist/dev/mp-weixin/` 或 `dist/build/mp-weixin/`
4. 填入你的小程序 AppID
5. 点击 **确定** 导入
6. 在开发者工具中调试功能
7. 确认无误后，点击 **上传** 按钮
8. 填写版本号和项目备注
9. 上传成功后，登录 [微信公众平台](https://mp.weixin.qq.com/)
10. 进入 **版本管理** → 选择刚上传的版本 → **提交审核**
11. 等待审核通过后，点击 **发布**

### 7.4 小程序发布注意事项

- ✅ 确保所有 HTTPS 域名已配置
- ✅ 确保隐私接口已声明（位置、地址选择）
- ✅ 确保类目符合要求（餐饮服务类目）
- ✅ 测试所有核心流程（登录→点餐→下单→支付）
- ✅ 检查 TabBar 图标是否正常显示

---

## 8. Nginx 配置参考

### 8.1 基本配置

```nginx
server {
    listen 80;
    server_name family-menu.example.com;

    # 日志
    access_log /var/log/nginx/family-menu-access.log;
    error_log  /var/log/nginx/family-menu-error.log;

    # 网站根目录
    root /var/www/family-menu;
    index index.html;

    # Gzip 压缩
    gzip on;
    gzip_vary on;
    gzip_min_length 1024;
    gzip_types text/plain text/css text/javascript application/javascript application/json image/svg+xml;

    # 静态资源缓存
    location /static/ {
        expires 30d;
        add_header Cache-Control "public, immutable";
    }

    # SPA 路由 fallback
    location / {
        try_files $uri $uri/ /index.html;
    }

    # 安全头
    add_header X-Frame-Options "DENY" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header X-XSS-Protection "1; mode=block" always;
}
```

### 8.2 HTTPS 配置（推荐）

```nginx
server {
    listen 443 ssl http2;
    server_name family-menu.example.com;

    # SSL 证书
    ssl_certificate     /etc/nginx/ssl/family-menu.pem;
    ssl_certificate_key /etc/nginx/ssl/family-menu.key;

    # SSL 安全配置
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_ciphers ECDHE-ECDSA-AES128-GCM-SHA256:ECDHE-RSA-AES128-GCM-SHA256;
    ssl_prefer_server_ciphers on;
    ssl_session_cache shared:SSL:10m;
    ssl_session_timeout 10m;

    root /var/www/family-menu;
    index index.html;

    gzip on;
    gzip_vary on;
    gzip_min_length 1024;
    gzip_types text/plain text/css text/javascript application/javascript application/json;

    location /static/ {
        expires 30d;
        add_header Cache-Control "public, immutable";
    }

    location / {
        try_files $uri $uri/ /index.html;
    }

    add_header Strict-Transport-Security "max-age=63072000" always;
    add_header X-Frame-Options "DENY" always;
    add_header X-Content-Type-Options "nosniff" always;
}

# HTTP 强制跳转 HTTPS
server {
    listen 80;
    server_name family-menu.example.com;
    return 301 https://$server_name$request_uri;
}
```

### 8.3 API 反向代理（可选）

如果需要在同域名下代理云函数请求：

```nginx
# 代理云函数请求到 uniCloud
location /cloudfunctions/ {
    proxy_pass https://api.next.bspapp.com/;
    proxy_set_header Host api.next.bspapp.com;
    proxy_set_header X-Real-IP $remote_addr;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    proxy_set_header X-Forwarded-Proto $scheme;
}
```

---

## 9. 环境变量与配置切换

### 9.1 API 请求模式切换

在 `api/index.js` 中，可通过 `USE_CLOUD` 变量控制请求模式：

```javascript
// api/index.js
const USE_CLOUD = true   // true = uniCloud 云函数模式（小程序必须）
                         // false = HTTP 代理模式（H5 开发调试用）
```

| 环境 | USE_CLOUD | 说明 |
|------|:---------:|------|
| H5 开发 | `false` | 请求走 dev-server 代理到本地 |
| H5 生产 | `true` | 直接调用 uniCloud 云函数 |
| 微信小程序 | `true` | 必须使用云函数模式 |

### 9.2 构建配置

在 `vite.config.js` 中可配置不同环境的构建参数：

```javascript
import { defineConfig } from 'vite'
import uni from '@dcloudio/vite-plugin-uni'

export default defineConfig(({ mode }) => ({
  plugins: [uni()],
  server: {
    port: 8080,
    host: '0.0.0.0'
  },
  // 生产环境优化
  build: {
    minify: mode === 'production' ? 'terser' : false,
    terserOptions: {
      compress: {
        drop_console: mode === 'production',  // 生产环境移除 console
        drop_debugger: true
      }
    }
  }
}))
```

### 9.3 多环境管理建议

```
项目根目录/
├── .env.development     # 开发环境
├── .env.staging         # 预发布环境
├── .env.production      # 生产环境
```

示例 `.env.production`：

```bash
VITE_APP_TITLE=家庭菜单共享
VITE_API_BASE_URL=https://api.next.bspapp.com
VITE_CLOUD_ENV=prod
```

---

## 10. 常见问题排查

### 10.1 H5 部署

| 问题 | 可能原因 | 解决方案 |
|------|----------|----------|
| 页面空白 / 加载失败 | SPA fallback 未配置 | 确保 Nginx `try_files` 指向 `index.html` |
| API 请求失败 | `USE_CLOUD` 设置错误 | 生产环境设为 `true` |
| 静态资源 404 | 资源路径问题 | 确认 `manifest.json` 中 `h5.router.base` 配置正确 |
| 页面刷新 404 | Hash 路由配置错误 | 确认使用 `mode: "hash"` 或配置 SPA fallback |
| 跨域 (CORS) 错误 | 云函数未配置 CORS | 检查云函数 Response Header |

### 10.2 微信小程序

| 问题 | 可能原因 | 解决方案 |
|------|----------|----------|
| 云函数调用失败 | 未关联服务空间 | HBuilderX 中关联 uniCloud 服务空间 |
| 域名不在白名单 | 未配置合法域名 | 微信公众平台添加 request 合法域名 |
| TabBar 图标不显示 | 图标路径问题 | 确认图标文件存在于编译产物中 |
| 位置获取失败 | 未声明隐私接口 | manifest.json 中配置 `requiredPrivateInfos` |
| 上传审核被拒 | 类目不符 | 确认小程序类目包含餐饮服务 |

### 10.3 uniCloud

| 问题 | 可能原因 | 解决方案 |
|------|----------|----------|
| 云函数超时 | 执行时间过长 | 增加云函数超时时间配置 |
| 数据库连接失败 | 集合不存在 | 确认已创建全部 15 个集合 |
| JWT 验证失败 | Token 过期或密钥不一致 | 检查 `common/index.js` 密钥一致性 |
| 数据导入失败 | 导入顺序错误 | 严格按外键依赖顺序导入 |
| 云函数调用量超额 | 套餐限制 | 升级 uniCloud 套餐或优化调用频率 |

### 10.4 通用

| 问题 | 可能原因 | 解决方案 |
|------|----------|----------|
| 登录失败 | 种子数据未导入 | 确认 `users` 集合有数据 |
| 商家列表为空 | 商家数据缺失 | 确认 `merchants` 集合有数据 |
| 购物车报错 | 未登录 / Token 过期 | 重新登录获取新 Token |
| 家长收不到代付通知 | 家庭角色配置错误 | 检查 `family_members` 角色字段 |
| `npm install` 失败 | Node 版本过低 | 升级到 Node 16+ |

---

## 11. CI/CD 持续部署

### 11.1 GitHub Actions 示例 (H5)

```yaml
# .github/workflows/deploy-h5.yml
name: Deploy H5

on:
  push:
    branches: [main]
    paths:
      - 'pages/**'
      - 'components/**'
      - 'api/**'
      - 'store/**'
      - 'utils/**'

jobs:
  build-and-deploy:
    runs-on: ubuntu-latest

    steps:
      - name: Checkout
        uses: actions/checkout@v4

      - name: Setup Node.js
        uses: actions/setup-node@v4
        with:
          node-version: 18
          cache: 'npm'

      - name: Install dependencies
        run: npm ci

      - name: Build
        run: npm run build:h5

      - name: Deploy to Server (rsync)
        uses: easingthemes/ssh-deploy@v4
        with:
          SSH_PRIVATE_KEY: ${{ secrets.SSH_PRIVATE_KEY }}
          ARGS: "-rltgoDzvO"
          SOURCE: "dist/build/h5/"
          REMOTE_HOST: ${{ secrets.REMOTE_HOST }}
          REMOTE_USER: ${{ secrets.REMOTE_USER }}
          TARGET: "/var/www/family-menu/"

      # 或部署到 OSS
      # - name: Deploy to OSS
      #   uses: manyuanrong/setup-ossutil@v2
      #   with:
      #     endpoint: "oss-cn-hangzhou.aliyuncs.com"
      #     access-key-id: ${{ secrets.OSS_ACCESS_KEY_ID }}
      #     access-key-secret: ${{ secrets.OSS_ACCESS_KEY_SECRET }}
      # - run: ossutil cp -rf dist/build/h5/ oss://family-menu-h5/
```

### 11.2 云函数更新流程

云函数更新建议使用 HBuilderX 手动操作，原因：
- uniCloud 云函数依赖 HBuilderX 的编译环境
- 手动部署可即时查看运行日志
- 避免 CI 环境差异导致的问题

---

## 12. 安全检查清单

部署到生产环境前，请逐项确认：

### 应用安全

- [ ] `manifest.json` 中微信小程序 AppID 已替换为真实 AppID
- [ ] JWT 密钥已更换为随机生成的安全密钥（`common/index.js`）
- [ ] 密码 Hash 盐值已更换
- [ ] 生产环境已启用 HTTPS
- [ ] H5 页面已添加安全头（X-Frame-Options、CSP 等）

### 数据安全

- [ ] 演示用户数据已清理或密码已修改
- [ ] 数据库权限规则已配置（仅登录用户可读写自己的数据）
- [ ] 敏感字段（password_hash）不对外暴露

### 小程序合规

- [ ] 隐私协议页面已添加
- [ ] 用户信息收集已声明
- [ ] 位置权限使用已声明
- [ ] 小程序类目与内容一致

### 性能优化

- [ ] H5 静态资源已开启 Gzip 压缩
- [ ] 静态资源已配置 CDN 缓存策略
- [ ] 图片资源已压缩优化
- [ ] 云函数已配置合理的内存和超时时间

---

## 附录 A：uniCloud 控制台快捷入口

| 功能 | 地址 |
|------|------|
| uniCloud 控制台 | [unicloud.dcloud.net.cn](https://unicloud.dcloud.net.cn/) |
| 数据库管理 | 服务空间 → 数据库 |
| 云函数管理 | 服务空间 → 云函数 |
| 前端网页托管 | 服务空间 → 前端网页托管 |
| 日志查看 | 服务空间 → 日志 |

## 附录 B：微信小程序相关入口

| 功能 | 地址 |
|------|------|
| 微信公众平台 | [mp.weixin.qq.com](https://mp.weixin.qq.com/) |
| 开发者工具下载 | [developers.weixin.qq.com](https://developers.weixin.qq.com/miniprogram/dev/devtools/download.html) |
| 小程序文档 | [developers.weixin.qq.com/miniprogram/dev/](https://developers.weixin.qq.com/miniprogram/dev/) |

---

<div align="center">

**🚀 部署完成后，即可通过 H5 链接或微信小程序码开始使用！**

如有部署问题，请查阅 [DEVELOPER_GUIDE.md](./DEVELOPER_GUIDE.md) 或联系开发团队。

</div>
