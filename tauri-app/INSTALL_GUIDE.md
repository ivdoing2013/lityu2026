# 🚀 极速预测 - Tauri macOS应用打包指南

## ⚠️ 重要前提

Tauri需要Rust工具链，安装过程约需**30-60分钟**。

---

## 📋 第一步：安装Rust（约15-30分钟）

### 在终端运行以下命令：

```bash
curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh
```

### 安装过程：
1. 输入 **1** 继续安装（默认完整安装）
2. 等待下载和安装完成（约1GB+）
3. 安装完成后，运行：
   ```bash
   source $HOME/.cargo/env
   ```

### 验证安装：
```bash
rustc --version
cargo --version
```

应该看到类似输出：
```
rustc 1.70.0
cargo 1.70.0
```

---

## 📦 第二步：安装Tauri依赖（约5分钟）

### macOS需要安装Xcode命令行工具：

```bash
xcode-select --install
```

如果已安装，会提示已安装。

---

## 🔧 第三步：安装Tauri CLI（约2-3分钟）

```bash
npm install -g @tauri-apps/cli@latest
```

或者使用yarn：
```bash
yarn global add @tauri-apps/cli@latest
```

---

## 📁 第四步：进入项目目录

```bash
cd /Users/simon/Desktop/myob/ivdata/myaigame/tauri-app
```

---

## 📦 第五步：安装项目依赖（约5分钟）

```bash
npm install
```

---

## 🚀 第六步：开发模式运行（测试用）

```bash
npm run tauri dev
```

这将：
- 编译Rust代码（约5-10分钟）
- 打开应用窗口
- 启动开发服务器

---

## 🎯 第七步：构建生产版本（约10-20分钟）

```bash
npm run tauri build
```

完成后，应用将生成在：
- `src-tauri/target/release/bundle/macos/极速预测.app`
- `src-tauri/target/release/bundle/dmg/极速预测-1.0.0.dmg`
- `src-tauri/target/release/bundle/macos/极速预测.app.tar.gz`

---

## ⚡ 一键构建脚本

创建并运行一键构建脚本：

```bash
#!/bin/bash

echo "=========================================="
echo "  极速预测 - Tauri打包脚本"
echo "=========================================="
echo ""

# 检查Rust
if ! command -v rustc &> /dev/null; then
    echo "❌ Rust未安装，正在安装..."
    curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh
    source $HOME/.cargo/env
else
    echo "✅ Rust已安装: $(rustc --version)"
fi

echo ""

# 进入目录
cd /Users/simon/Desktop/myob/ivdata/myaigame/tauri-app

# 安装npm依赖
echo "📦 安装npm依赖..."
npm install

# 构建
echo "🔨 开始构建Tauri应用..."
npm run tauri build

echo ""
echo "=========================================="
echo "  ✅ 构建完成！"
echo "=========================================="
echo ""
echo "应用位置："
find src-tauri/target/release/bundle -name "*.app" -o -name "*.dmg" 2>/dev/null | head -5
```

---

## 🆘 常见问题

### 问题1：Rust安装失败
**解决方法**：使用国内镜像
```bash
export RUSTUP_DIST_SERVER=https://mirrors.ustc.edu.cn/rust-static
export RUSTUP_UPDATE_ROOT=https://mirrors.ustc.edu.cn/rust-static/rustup
curl --proto '=https' --tlsv1.2 -sSf https://mirrors.ustc.edu.cn/rust-static/rustup-init.sh | sh
```

### 问题2：编译太慢
**解决方法**：使用国内Cargo镜像
在 `~/.cargo/config.toml` 创建文件：
```toml
[source.crates-io]
replace-with = 'ustc'

[source.ustc]
registry = "sparse+https://mirrors.ustc.edu.cn/crates.io-index/"
```

### 问题3：网络超时
**解决方法**：设置代理或使用镜像

---

## 📊 时间预估

| 步骤 | 操作 | 时间 |
|------|------|------|
| 1 | 安装Rust | 15-30分钟 |
| 2 | 安装Tauri CLI | 2-3分钟 |
| 3 | npm install | 2-5分钟 |
| 4 | 编译Rust | 5-10分钟 |
| 5 | 打包应用 | 10-20分钟 |
| **总计** | | **35-70分钟** |

---

## ✅ 成功标志

看到以下信息说明构建成功：
```
[tauri] Application ready
[tauri] Bundling macOS application
```

---

## 🎉 完成后

构建完成后，应用将生成在：
- **DMG安装包**：`src-tauri/target/release/bundle/dmg/`
- **ZIP压缩包**：`src-tauri/target/release/bundle/macos/`
- **应用本体**：`src-tauri/target/release/bundle/macos/极速预测.app`

---

## 💡 提示

由于编译需要较长时间，建议：
1. 确保网络连接稳定
2. 关闭其他占用资源较多的程序
3. 使用国内镜像加速

祝您构建成功！🎊
