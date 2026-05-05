# 部署指南 - 数字能量预测系统

将项目部署到公网，供其他人访问。

---

## 方案一：ngrok 临时公网访问（最快）

### 安装 ngrok

```bash
# macOS 安装
brew install ngrok

# 或下载安装包访问：https://ngrok.com/download
```

### 启动 ngrok

```bash
# 暴露 8899 端口
ngrok http 8899
```

### 获取公网地址

ngrok 会显示类似：
```
Forwarding  https://abc-123-456-789.ngrok-free.app -> http://localhost:8899
```

**你的公网地址就是：https://abc-123-456-789.ngrok-free.app**

---

## 方案二：Vercel / Railway 部署（免费）

### 方式 A：Vercel（推荐）

1. 访问 https://vercel.com
2. 用 GitHub 账号登录
3. 导入仓库：`ivdoing2013/lityu2026`
4. 点击 Deploy
5. 配置环境变量（如果需要）

### 方式 B：Railway

1. 访问 https://railway.app
2. 导入仓库
3. 配置部署
4. 获取公网地址

---

## 方案三：云服务器部署（稳定）

### 步骤

1. **购买云服务器**：阿里云、腾讯云、AWS 等
2. **安装 Node.js**
   ```bash
   # 安装 Node.js
   curl -fsSL https://deb.nodesource.com/setup_lts.x | sudo -E bash -
   sudo apt install -y nodejs
   ```

3. **克隆代码**
   ```bash
   git clone https://github.com/ivdoing2013/lityu2026.git
   cd lityu2026
   npm install
   ```

4. **启动服务**
   ```bash
   node server.js
   ```

5. **使用 PM2 持久化**
   ```bash
   npm install -g pm2
   pm2 start server.js --name "number-energy"
   pm2 save
   pm2 startup
   ```

6. **配置 Nginx 反向代理（可选）**
   ```nginx
   server {
       listen 80;
       server_name your-domain.com;
       
       location / {
           proxy_pass http://127.0.0.1:8899;
           proxy_set_header Host $host;
       }
   }
   ```

---

## 方案四：GitHub Pages（仅静态页面）

注意：GitHub Pages 不支持后端 Node.js，只能部署静态文件。

---

## 环境变量配置

在 `server.js` 中配置 DeepSeek API Key：

```javascript
const API_KEY = "your-deepseek-api-key-here";
```

---

## 快速部署（推荐新手）

### 最简单方式：用 GitHub + Vercel

1. 访问 https://vercel.com/new
2. 选择你的仓库 `ivdoing2013/lityu2026`
3. 点击 Deploy
4. 1分钟后获取公网地址！

---

## 当前状态

- ✅ GitHub 仓库：https://github.com/ivdoing2013/lityu2026
- ✅ 本地服务运行中：http://127.0.0.1:8899
- ⏳ 公网访问：需要部署

---

## 默认账号

- 管理员：`admin` / `admin`

---

**祝部署顺利！**
