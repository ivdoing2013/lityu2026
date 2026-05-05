# 极速预测（马前刻） - macOS原生应用

本项目使用Electron将极速预测Web应用打包为macOS原生应用程序。

## 📋 系统要求

- macOS 10.15 (Catalina) 或更高版本
- Apple Silicon (M1/M2/M3) 或 Intel处理器
- 至少 4GB 内存

## 🚀 安装步骤

### 方式一：使用预编译版本（推荐）

1. 下载最新版本的 `极速预测-1.0.0-mac.zip`
2. 解压文件
3. 将 `极速预测.app` 拖入应用程序文件夹
4. 首次运行时，右键点击应用选择"打开"，允许运行

### 方式二：从源码构建

#### 1. 准备工作

确保已安装 Node.js（推荐 v18 或更高版本）：

```bash
# 检查Node.js版本
node --version

# 如果未安装，使用Homebrew安装
brew install node
```

#### 2. 克隆项目

```bash
git clone <repository-url>
cd electron-app
```

#### 3. 安装依赖

```bash
npm install
```

#### 4. 测试运行

```bash
npm run dev
```

这将启动应用并打开开发工具。

#### 5. 打包应用

```bash
# 仅打包macOS版本
npm run build:mac

# 打包所有平台（macOS, Windows, Linux）
npm run build:all
```

打包完成后的文件将在 `dist` 目录中。

## 📦 打包输出

- **macOS DMG安装包**：`dist/极速预测-1.0.0-mac.dmg`
- **macOS ZIP压缩包**：`dist/极速预测-1.0.0-mac.zip`
- **macOS应用**：`dist/mac/极速预测.app`

## 🎯 应用功能

- ✅ 马前刻预测（结合DeepSeek-v4-pro）
- ✅ 用户注册/登录系统
- ✅ 紧急测试（每日1次免登录）
- ✅ 充值套餐管理
- ✅ 历史记录查看
- ✅ 管理员面板
- ✅ 流式输出（实时显示预测结果）
- ✅ macOS原生窗口体验

## ⚙️ 配置说明

### 修改API配置

1. 以管理员身份登录
2. 进入"配置"标签页
3. 填写DeepSeek API信息
4. 保存配置

### 数据存储位置

应用数据存储在用户目录：
- **配置文件**：`~/Library/Application Support/极速预测/`
- **用户数据**：`~/Library/Application Support/极速预测/data/`

## 🔧 故障排除

### 应用无法打开

1. 检查系统偏好设置 → 安全性与隐私 → 允许从以下位置下载的应用
2. 确保选择"任何来源"或添加应用例外

### 网络请求失败

1. 检查网络连接
2. 确认防火墙未阻止应用
3. 重启应用

### 卸载应用

```bash
# 删除应用
rm -rf /Applications/极速预测.app

# 删除用户数据（可选）
rm -rf ~/Library/Application Support/极速预测
rm -rf ~/Library/Preferences/com.yujiface.app.plist
```

## 📞 技术支持

如遇问题，请联系：
- 邮箱：support@example.com
- 微信：your_wechat_id

## 📄 许可证

本项目仅供个人学习交流使用，请勿用于商业用途。

## 🙏 免责声明

本系统采用DeepSeek-v4-pro支持，仅用于决策参考。请结合现实条件与专业意见综合判断，本系统不对预测结果承担任何责任。
