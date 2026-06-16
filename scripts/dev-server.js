/**
 * 家庭菜单 - H5 开发服务器
 * 启动后访问 http://localhost:8080
 *
 * 特点：
 * 1. 提供前端静态文件服务
 * 2. 代理 /cloudfunctions 请求到 HBuilderX 本地调试器 (:7000)
 * 3. 代理 /api 请求到 Flask 后端 (localhost:5000)
 * 4. SPA 路由支持（所有非文件路由返回 index.html）
 */
const http = require('http')
const fs = require('fs')
const path = require('path')

const PORT = 8080
const ROOT_DIR = path.resolve(__dirname, '..')

// MIME 类型
const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.vue': 'text/plain; charset=utf-8'
}

function isStaticFile(url) {
  const ext = path.extname(url)
  return ext && MIME[ext]
}

function serveFile(res, filePath) {
  const ext = path.extname(filePath)
  const contentType = MIME[ext] || 'application/octet-stream'
  fs.readFile(filePath, (err, data) => {
    if (err) {
      fs.readFile(path.join(ROOT_DIR, 'index.html'), (err2, html) => {
        if (err2) { res.writeHead(500); res.end('Internal Server Error'); return }
        res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' })
        res.end(html)
      })
      return
    }
    res.writeHead(200, { 'Content-Type': contentType })
    res.end(data)
  })
}

// 通用代理函数
function proxyTo(targetHost, targetPort, req, res, body) {
  const opts = {
    hostname: targetHost,
    port: targetPort,
    path: req.url,
    method: req.method,
    headers: { 'Content-Type': 'application/json' }
  }
  const pr = http.request(opts, (pres) => {
    let data = ''
    pres.on('data', (c) => (data += c))
    pres.on('end', () => {
      res.writeHead(pres.statusCode, {
        'Content-Type': 'application/json; charset=utf-8',
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Headers': '*',
        'Access-Control-Allow-Methods': '*'
      })
      res.end(data)
    })
  })
  pr.on('error', () => { res.writeHead(502); res.end(JSON.stringify({ code: 5001, message: '代理目标不可达: ' + targetHost + ':' + targetPort })) })
  if (body) pr.write(body)
  pr.end()
}

const server = http.createServer((req, res) => {
  if (req.method === 'OPTIONS') {
    res.writeHead(200, { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': '*', 'Access-Control-Allow-Methods': '*' })
    res.end()
    return
  }

  const url = req.url.split('?')[0]

  // ★ 云函数代理 → HBuilderX 本地调试器 :7000（支持 ngrok 远程访问）
  if (url.startsWith('/cloudfunctions/')) {
    let body = ''
    req.on('data', (chunk) => (body += chunk))
    req.on('end', () => proxyTo('127.0.0.1', 7000, req, res, body))
    return
  }

  // API 代理 → Flask 后端
  if (url.startsWith('/api/')) {
    let body = ''
    req.on('data', (chunk) => (body += chunk))
    req.on('end', () => proxyTo('localhost', 5000, req, res, body))
    return
  }

  if (isStaticFile(url)) {
    serveFile(res, path.join(ROOT_DIR, url))
    return
  }

  serveFile(res, path.join(ROOT_DIR, 'index.html'))
})

server.listen(PORT, () => {
  console.log('  🍽️  家庭菜单 http://localhost:' + PORT)
  console.log('  ☁️  云函数代理 → 127.0.0.1:7000')
  console.log('  按 Ctrl+C 停止')
})
