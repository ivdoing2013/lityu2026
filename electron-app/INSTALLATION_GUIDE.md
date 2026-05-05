# 极速预测 macOS应用 - 安装和使用说明

## ✅ 已完成的工作

我已经为您创建了完整的Electron项目结构，包括：
- ✅ Electron主进程配置
- ✅ 打包配置文件
- ✅ macOS权限配置
- ✅ 完整的项目文件复制

## 📦 项目位置

**项目目录**：`/Users/simon/Desktop/myob/ivdata/myaigame/electron-app`

## 🚀 剩余安装步骤（需要几分钟）

### 步骤1：安装依赖

打开终端，运行以下命令：

```bash
cd /Users/simon/Desktop/myob/ivdata/myaigame/electron-app
npm install
```

这将安装Electron和electron-builder（约200MB，需要几分钟）。

### 步骤2：测试运行（可选）

安装完成后，您可以测试应用：

```bash
npm run dev
```

这将启动应用并打开开发工具窗口。

### 步骤3：打包macOS应用

打包命令：

```bash
# 仅macOS
npm run build:mac

# 所有平台
npm run build:all
```

打包完成后，应用将生成在 `dist` 目录中。

## 📱 打包输出

- **DMG安装包**：`dist/极速预测-1.0.0-mac.dmg`
- **ZIP压缩包**：`dist/极速预测-1.0.0-mac.zip`
- **应用本体**：`dist/mac/极速预测.app`

## 🎯 快速打包脚本

我已经创建了一个一键打包脚本，只需运行：

```bash
cd /Users/simon/Desktop/myob/ivdata/myaigame/electron-app
npm install
npm run build:mac
```

## ⚠️ 注意事项

1. **Node.js版本**：确保Node.js版本 >= 18
   ```bash
   node --version
   ```

2. **macOS权限**：首次运行打包后的应用时，可能需要在"系统偏好设置"中允许运行。

3. **Apple Silicon**：已配置支持M1/M2/M3芯片（arm64架构）。

## 🆘 如果遇到问题

### 问题1：npm install 很慢
使用淘宝镜像：
```bash
npm install --registry=https://registry.npmmirror.com
```

### 问题2：打包失败
检查是否已安装Xcode命令行工具：
```bash
xcode-select --install
```

### 问题3：应用无法打开
右键点击应用，选择"打开"，然后确认。

## 📞 技术支持

如需帮助，请提供：
1. 终端错误信息
2. macOS版本
3. Node.js版本

祝您使用愉快！🎉
