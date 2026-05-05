# 发布准备清单

正式发布前需要完成的准备工作。

---

## ✅ 1. 安全性配置（必须）

### 环境变量配置

**本地开发：**
```bash
# 创建 .env 文件
cp .env.example .env

# 编辑 .env 文件，填入你的 API Key
DEEPSEEK_API_KEY=your-api-key-here
```

**Vercel 部署：**
1. 打开 Vercel Dashboard
2. 进入项目 → Settings → Environment Variables
3. 添加变量：
   - Name: `DEEPSEEK_API_KEY`
   - Value: `your-api-key-here`
4. 重新部署项目

---

## ✅ 2. 数据持久化（推荐）

### 当前问题
- 用户数据存储在本地文件中
- Vercel/Railway 重启后数据会丢失

### 解决方案

#### 方案 A：使用 Vercel KV（免费）
```bash
# 安装 Vercel KV
npm install @vercel/kv
```

#### 方案 B：使用 MongoDB（推荐）
1. 注册 MongoDB Atlas（免费）
2. 获取连接字符串
3. 添加环境变量 `MONGODB_URI`
4. 修改代码使用 MongoDB

#### 方案 C：使用 PlanetScale（MySQL，免费）
1. 注册 PlanetScale
2. 创建数据库
3. 获取连接字符串

---

## ✅ 3. 域名配置（可选）

### 使用自定义域名

**步骤：**
1. 购买域名（阿里云、腾讯云、GoDaddy 等）
2. 在 Vercel 中添加域名：
   - Settings → Domains
   - 输入你的域名
3. 按提示配置 DNS 解析

**示例：**
- 你的域名：`number-energy.com`
- 访问地址：`https://number-energy.com`

---

## ✅ 4. 性能优化（推荐）

### 添加缓存
```javascript
// 在 server.js 中添加缓存中间件
const cache = new Map();
```

### 添加压缩
```bash
npm install compression
```

### 添加日志
```bash
npm install morgan
```

---

## ✅ 5. 监控和日志（推荐）

### Vercel Analytics（免费）
1. 在 Vercel Dashboard 中启用 Analytics
2. 查看访问统计

### Sentry 错误监控（免费）
```bash
npm install @sentry/node
```

---

## ✅ 6. 法律合规（必须）

### 隐私政策
- 添加隐私政策页面
- 说明数据收集和使用

### 用户协议
- 添加用户协议页面
- 免责声明

### ICP 备案（中国大陆）
- 如果使用国内服务器，需要 ICP 备案
- Vercel/Railway 在海外，不需要备案

---

## ✅ 7. SEO 优化（推荐）

### 添加 meta 标签
```html
<meta name="description" content="数字能量预测 - 探索手机号码的奥秘">
<meta name="keywords" content="数字能量,手机号码,预测">
```

### 添加 sitemap.xml
```xml
<?xml version="1.0" encoding="UTF-8"?>
<urlset>
  <url>
    <loc>https://your-domain.com/</loc>
  </url>
</urlset>
```

---

## ✅ 8. 测试（必须）

### 功能测试
- [ ] 手机号码分析
- [ ] 前世查询
- [ ] 用户注册/登录
- [ ] 管理员功能
- [ ] 报告下载

### 兼容性测试
- [ ] Chrome 浏览器
- [ ] Safari 浏览器
- [ ] Firefox 浏览器
- [ ] 移动端访问

---

## ✅ 9. 备份（必须）

### 代码备份
- GitHub 已备份 ✅

### 数据备份
- 定期导出用户数据
- 使用云数据库自动备份

---

## ✅ 10. 发布前检查清单

- [ ] API Key 已配置到环境变量
- [ ] 数据持久化方案已实施
- [ ] 自定义域名已配置（可选）
- [ ] 隐私政策和用户协议已添加
- [ ] 所有功能测试通过
- [ ] 移动端兼容性测试通过
- [ ] 监控和日志已配置
- [ ] 备份方案已实施

---

## 🚀 发布步骤

### 1. 提交代码
```bash
git add .
git commit -m "Prepare for production release"
git push origin main
```

### 2. 配置环境变量
在 Vercel Dashboard 中添加 `DEEPSEEK_API_KEY`

### 3. 重新部署
Vercel 会自动部署最新代码

### 4. 测试
访问你的公网地址，测试所有功能

### 5. 发布
分享你的网址给用户！

---

## 📞 支持

如有问题，请查看：
- [README.md](README.md)
- [DEPLOY.md](DEPLOY.md)
- GitHub Issues: https://github.com/ivdoing2013/lityu2026/issues

---

**祝发布顺利！🎉**
