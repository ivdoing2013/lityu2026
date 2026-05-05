# 🎯 极速预测 - 启动命令

## 启动Electron应用

请在终端（Terminal）中依次运行以下命令：

### 第1步：进入项目目录
```bash
cd /Users/simon/Desktop/myob/ivdata/myaigame/electron-app
```

### 第2步：安装依赖（如果还没安装）
```bash
npm install
```

### 第3步：启动应用
```bash
npm run dev
```

---

## 📝 一键运行（复制这一整段）

```bash
cd /Users/simon/Desktop/myob/ivdata/myaigame/electron-app && npm install && npm run dev
```

---

## ⚠️ 注意事项

1. **npm install 需要几分钟**（Electron约200MB）
2. **首次运行可能较慢**，因为要下载Electron二进制文件
3. **看到 "App ready, starting..."** 说明启动成功
4. **看到 "Application started successfully!"** 说明应用已打开

---

## 🔧 如果遇到问题

**问题：npm install 很慢**
```bash
# 使用淘宝镜像加速
npm install --registry=https://registry.npmmirror.com
```

**问题：权限不足**
```bash
# 添加执行权限
chmod +x /Users/simon/Desktop/myob/ivdata/myaigame/electron-app/start.sh
./start.sh
```

---

## 🎉 成功标志

启动成功后，您会看到：
- ✅ macOS应用窗口自动打开
- ✅ Dock栏出现应用图标
- ✅ 菜单栏显示"极速预测"
