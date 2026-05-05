# 数字能量 - 前世今生分析系统

基于手机号码的数字能量分析系统，包含前世分析功能。

## 功能特性

- 手机号码能量分析（评分、星能量序列、吉祥结构）
- 前世查询（通过号码转换前世号码，提供详细解读）
- 吉祥号码生成
- 用户注册登录系统
- 管理员后台
- 分析报告下载（Markdown格式）

## 技术栈

- 后端：Node.js
- 前端：HTML5 + CSS3 + JavaScript
- API：DeepSeek大模型
- UI：敦煌风格设计

## 本地运行

1. 安装依赖：
```bash
npm install
```

2. 配置 DeepSeek API Key（在 server.js 中）：
```javascript
const API_KEY = "your-deepseek-api-key";
```

3. 运行服务器：
```bash
node server.js
```

4. 访问地址：
- 主页：http://127.0.0.1:8899
- 登录：http://127.0.0.1:8899/login.html
- 管理员后台：http://127.0.0.1:8899/admin.html

## 默认账号

- 管理员：`admin` / `admin`

## 如何上传到 GitHub

### 方法一：命令行推送（推荐）

在仓库已经初始化的情况下：

```bash
cd /Users/simon/Desktop/myob/ivdata/myaigame/number-energy-app

# 如果还没创建仓库，先在网页上创建
# 访问：https://github.com/ivdoing2013
# 创建新仓库，名称：lityu2026，不勾选 Initialize

# 添加远程地址（如果需要）
git remote add origin https://github.com/ivdoing2013/lityu2026.git

# 推送代码
git push -u origin main
```

### 方法二：使用 GitHub Desktop（推荐新手）

1. 下载 GitHub Desktop
2. File -> Add Local Repository
3. 选择 number-energy-app 文件夹
4. 点击 Publish repository

### 方法三：直接上传文件夹

1. 在 GitHub 网页上创建新仓库
2. 下载并解压项目
3. 直接拖拽文件夹到仓库页面上传

## 许可证

© 2026 数字能量预测系统
