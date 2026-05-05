#!/bin/bash

# 数字能量预测应用 - 一键部署脚本
# 适用于腾讯云/阿里云轻量服务器

echo "✨ 开始部署数字能量预测应用..."

# 1. 更新系统
echo "📦 更新系统..."
apt update

# 2. 安装 Node.js
echo "📦 安装 Node.js..."
if ! command -v node &> /dev/null; then
    curl -fsSL https://deb.nodesource.com/setup_lts.x | bash -
    apt install -y nodejs
fi

# 3. 安装 Git
echo "📦 安装 Git..."
if ! command -v git &> /dev/null; then
    apt install -y git
fi

# 4. 克隆代码
echo "📦 克隆代码..."
cd /root
if [ -d "lityu2026" ]; then
    echo "目录已存在，跳过克隆"
    cd lityu2026
    git pull
else
    git clone https://github.com/ivdoing2013/lityu2026.git
    cd lityu2026
fi

# 5. 安装依赖
echo "📦 安装依赖..."
npm install

# 6. 检查环境变量
if [ ! -f ".env" ]; then
    echo "⚠️  请创建 .env 文件并配置 API Key"
    echo "DEEPSEEK_API_KEY=your-api-key-here" > .env
fi

# 7. 安装 PM2
echo "📦 安装 PM2..."
if ! command -v pm2 &> /dev/null; then
    npm install -g pm2
fi

# 8. 启动服务
echo "🚀 启动服务..."
pm2 delete number-energy 2>/dev/null
pm2 start server.js --name "number-energy"

# 9. 设置开机自启
echo "⚙️  设置开机自启..."
pm2 save
pm2 startup -u root --hp /root

# 10. 完成
echo ""
echo "🎉 部署完成！"
echo "📱 访问地址：http://$(curl -s ifconfig.me):8899"
echo "👤 默认管理员：admin / admin"
echo ""
echo "📋 常用命令："
echo "  查看状态：pm2 status"
echo "  查看日志：pm2 logs number-energy"
echo "  重启服务：pm2 restart number-energy"
echo "  停止服务：pm2 stop number-energy"
echo ""
