#!/bin/bash
# 极速预测 - Electron应用一键启动脚本

echo "=========================================="
echo "  极速预测 macOS应用启动脚本"
echo "=========================================="
echo ""

# 切换到应用目录
cd /Users/simon/Desktop/myob/ivdata/myaigame/electron-app

echo "📦 检查依赖安装状态..."
if [ ! -d "node_modules/electron" ]; then
    echo "⚠️  Electron未安装，正在安装..."
    npm install
    if [ $? -ne 0 ]; then
        echo "❌ 安装失败，请检查网络连接"
        exit 1
    fi
    echo "✅ 依赖安装完成"
else
    echo "✅ 依赖已安装"
fi

echo ""
echo "🚀 正在启动应用..."
echo ""

# 启动应用
npm run dev

echo ""
echo "应用已关闭"
