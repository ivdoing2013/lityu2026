const API_BASE = "http://127.0.0.1:8899";

async function loadUsers() {
    try {
        const response = await fetch('/api/admin/users', {
            credentials: 'include'
        });
        
        if (!response.ok) {
            window.location.href = '/login.html';
            return;
        }
        
        const users = await response.json();
        displayUsers(users);
    } catch (error) {
        console.error('加载用户失败:', error);
        document.getElementById('usersList').innerHTML = `
            <div class="error-message">加载用户数据失败</div>
        `;
    }
}

function displayUsers(users) {
    const usersList = document.getElementById('usersList');
    const userCount = document.getElementById('userCount');
    
    userCount.textContent = `共 ${users.length} 个用户`;
    
    if (users.length === 0) {
        usersList.innerHTML = '<div class="no-users">暂无用户</div>';
        return;
    }
    
    usersList.innerHTML = users.map(user => `
        <div class="user-item">
            <div class="user-info">
                <div class="user-avatar">👤</div>
                <div class="user-details">
                    <div class="user-name">${escapeHtml(user.username)}</div>
                    <div class="user-meta">注册时间：${formatDate(user.createdAt)}</div>
                </div>
            </div>
            <div class="user-actions">
                <span class="user-badge ${user.isAdmin ? 'admin' : 'normal'}">
                    ${user.isAdmin ? '管理员' : '普通用户'}
                </span>
                ${user.username !== 'admin' ? `
                    <button class="delete-btn" onclick="deleteUser('${escapeHtml(user.username)}')">删除</button>
                ` : ''}
            </div>
        </div>
    `).join('');
}

async function deleteUser(username) {
    if (!confirm(`确定要删除用户 "${username}" 吗？`)) {
        return;
    }
    
    try {
        const response = await fetch('/api/admin/users', {
            method: 'DELETE',
            headers: { 'Content-Type': 'application/json' },
            credentials: 'include',
            body: JSON.stringify({ username })
        });
        
        if (response.ok) {
            loadUsers();
        } else {
            const data = await response.json();
            alert(data.error || '删除失败');
        }
    } catch (error) {
        console.error('删除用户失败:', error);
        alert('删除失败，请稍后重试');
    }
}

async function logout() {
    try {
        await fetch('/auth/logout', {
            method: 'POST',
            credentials: 'include'
        });
        window.location.href = '/login.html';
    } catch (error) {
        console.error('退出登录失败:', error);
        window.location.href = '/login.html';
    }
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleString('zh-CN', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit'
    });
}

document.getElementById('logoutBtn').addEventListener('click', logout);

loadUsers();
