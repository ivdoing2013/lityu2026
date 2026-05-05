# 🚀 启动说明

## 当前状态
npm正在后台安装Electron依赖（约200MB，需要3-5分钟）。

## 自动启动

安装完成后，运行以下命令启动应用：

```bash
cd /Users/simon/Desktop/myob/ivdata/myaigame/electron-app
npm run dev
```

这将：
1. 启动本地Web服务器（端口3000）
2. 打开Electron窗口
3. 加载极速预测应用

## 手动启动（如果npm已完成）

如果npm安装已完成，可以直接运行：

```bash
cd /Users/simon/Desktop/myob/ivdata/myaigame/electron-app
npm start
```

或者使用开发模式（带调试工具）：

```bash
cd /Users/simon/Desktop/myob/ivdata/myaigame/electron-app
npm run dev
```

## 检查npm安装状态

在终端中查看是否还在下载：

```bash
ps aux | grep npm
```

如果看到npm进程，说明还在安装中。

## 打包应用

安装完成后，创建macOS应用：

```bash
cd /Users/simon/Desktop/myob/ivdata/myaigame/electron-app
npm run build:mac
```

这将在 `dist` 目录生成：
- 极速预测.app
- 极速预测-1.0.0-mac.dmg
- 极速预测-1.0.0-mac.zip
