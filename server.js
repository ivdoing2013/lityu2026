const express = require('express');
const path = require('path');

const app = express();
const PORT = 80;

// 静态文件服务
app.use(express.static(__dirname));

// 根路径路由
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

// 数字能量应用代理
app.use('/number-energy-app', (req, res, next) => {
    const target = 'http://localhost:8899';
    const http = require('http');
    const proxyReq = http.request({
        hostname: 'localhost',
        port: 8899,
        path: req.url,
        method: req.method,
        headers: req.headers
    }, (proxyRes) => {
        res.writeHead(proxyRes.statusCode, proxyRes.headers);
        proxyRes.pipe(res);
    });
    req.pipe(proxyReq);
    proxyReq.on('error', (err) => {
        console.error('数字能量应用连接失败:', err.message);
        res.status(502).send('服务暂时不可用，请稍后重试');
    });
});

// 马前课应用代理
app.use('/yuji-suce-app', (req, res, next) => {
    const target = 'http://localhost:8790';
    const http = require('http');
    const proxyReq = http.request({
        hostname: 'localhost',
        port: 8790,
        path: req.url,
        method: req.method,
        headers: req.headers
    }, (proxyRes) => {
        res.writeHead(proxyRes.statusCode, proxyRes.headers);
        proxyRes.pipe(res);
    });
    req.pipe(proxyReq);
    proxyReq.on('error', (err) => {
        console.error('马前课应用连接失败:', err.message);
        res.status(502).send('服务暂时不可用，请稍后重试');
    });
});

app.listen(PORT, () => {
    console.log(`🌟 统一入口服务器已启动`);
    console.log(`📱 访问地址: http://localhost:${PORT}`);
    console.log(`🔢 数字能量: http://localhost:${PORT}/number-energy-app/`);
    console.log(`🔮 马前课: http://localhost:${PORT}/yuji-suce-app/`);
});
