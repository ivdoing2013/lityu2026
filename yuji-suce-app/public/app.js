function goHome() {
    // 直接跳转到统一入口（数字能量 8899 端口）
    window.location.href = "http://" + window.location.hostname + ":8899/";
}

function goToShuzi() {
    // 直接跳转到数字能量页面
    window.location.href = "http://" + window.location.hostname + ":8899/index.html";
}

const authCard = document.getElementById("auth-card");
const appCard = document.getElementById("app-card");
const adminCard = document.getElementById("admin-card");
const historyCard = document.getElementById("history-card");
const emergencyCard = document.getElementById("emergency-card");
const rechargeCard = document.getElementById("recharge-card");

const funcTabs = document.querySelectorAll(".func-tab");
const emergencyForm = document.getElementById("emergency-form");
const emergencyQuestion = document.getElementById("emergency-question");
const emergencyBtn = document.getElementById("emergency-btn");
const emergencyResultBox = document.getElementById("emergency-result-box");
const emergencyTermsDisplay = document.getElementById("emergency-terms-display");
const emergencyResultText = document.getElementById("emergency-result-text");
const emergencyResultMeta = document.getElementById("emergency-result-meta");
const emergencyCopyBtn = document.getElementById("emergency-copy-btn");
const goLoginLink = document.getElementById("go-login-link");
const rechargeEntryBtn = document.getElementById("recharge-entry-btn");
const closeRechargeBtn = document.getElementById("close-recharge-btn");
const packageList = document.getElementById("package-list");

const authTabs = document.querySelectorAll(".auth-tab");
const loginForm = document.getElementById("login-form");
const registerForm = document.getElementById("register-form");
const loginBtn = document.getElementById("login-btn");
const registerBtn = document.getElementById("register-btn");
const logoutBtn = document.getElementById("logout-btn");

const whoami = document.getElementById("whoami");
const usageLine = document.getElementById("usage-line");
const timeDisplay = document.getElementById("time-display");

const predictForm = document.getElementById("predict-form");
const questionInput = document.getElementById("question");
const submitBtn = document.getElementById("submit-btn");
const resultBox = document.getElementById("result-box");
const termsDisplay = document.getElementById("terms-display");
const resultText = document.getElementById("result-text");
const resultMeta = document.getElementById("result-meta");
const copyBtn = document.getElementById("copy-btn");

const historyList = document.getElementById("history-list");
const refreshHistoryBtn = document.getElementById("refresh-history-btn");

const adminTabs = document.querySelectorAll(".admin-tab");
const adminPanels = document.querySelectorAll(".admin-panel");
const configForm = document.getElementById("config-form");
const saveConfigBtn = document.getElementById("save-config-btn");
const rechargeForm = document.getElementById("recharge-form");
const rechargeBtn = document.getElementById("recharge-btn");
const refreshUsersBtn = document.getElementById("refresh-users-btn");
const usersList = document.getElementById("users-list");
const targetUserSelect = document.getElementById("target-user-select");
const statsDisplay = document.getElementById("stats-display");
const logsList = document.getElementById("logs-list");
const backupBtn = document.getElementById("backup-btn");
const restoreFile = document.getElementById("restore-file");
const restorePreview = document.getElementById("restore-preview");
const restoreBtn = document.getElementById("restore-btn");

let currentUser = null;
let pendingBackupData = null;

function toast(msg, type = "info") {
  const container = document.getElementById("toast-container");
  const toastEl = document.createElement("div");
  toastEl.className = `toast ${type}`;
  toastEl.textContent = msg;
  container.appendChild(toastEl);

  setTimeout(() => {
    toastEl.style.opacity = "0";
    toastEl.style.transform = "translateX(20px)";
    toastEl.style.transition = "all 0.3s";
    setTimeout(() => toastEl.remove(), 300);
  }, 3000);
}

function updateUsage(usage) {
  if (!usage) {
    usageLine.textContent = "";
    return;
  }
  usageLine.textContent = `免费次数：${usage.freeUsed}/${usage.freeLimit} | 剩余免费：${usage.remainingFree} | 付费次数：${usage.paidCredits} | 总预测：${usage.totalPredictions}`;
}

function renderLoginState() {
  const loggedIn = Boolean(currentUser);
  authCard.hidden = loggedIn;
  appCard.hidden = !loggedIn;
  historyCard.hidden = !loggedIn;
  adminCard.hidden = !(loggedIn && currentUser.isAdmin);
  emergencyCard.hidden = loggedIn;
  rechargeCard.hidden = true;

  if (!loggedIn) return;
  whoami.textContent = `当前用户：${currentUser.username}${currentUser.phone ? ` (${currentUser.phone})` : ""}${currentUser.isAdmin ? " 【管理员】" : ""}`;
  updateUsage(currentUser.usage);
}

async function api(path, options = {}) {
  const resp = await fetch(path, {
    credentials: "include",
    headers: { "Content-Type": "application/json", ...(options.headers || {}) },
    ...options
  });
  let data = {};
  try {
    data = await resp.json();
  } catch {
    data = {};
  }
  if (!resp.ok) {
    const err = new Error(data.error || `请求失败(${resp.status})`);
    err.status = resp.status;
    err.data = data;
    throw err;
  }
  return data;
}

async function updateCurrentTime() {
  try {
    const data = await api("/api/current-time", { method: "GET" });
    timeDisplay.textContent = `公历：${data.gregorian} | 农历：${data.lunar} | ${data.shiChen}`;
  } catch {
    timeDisplay.textContent = new Date().toLocaleString("zh-CN");
  }
}


funcTabs.forEach(tab => {
  tab.addEventListener("click", () => {
    const func = tab.dataset.func;
    if (func === "maqianke") {
      funcTabs.forEach(t => t.classList.remove("active"));
      tab.classList.add("active");
      toast("马前刻功能已启用", "success");
    } else if (func === "shuzi") {
      goToShuzi();
    }
  });
});

let emergencyFingerprint = null;
async function getFingerprint() {
  if (emergencyFingerprint) return emergencyFingerprint;
  const components = [
    navigator.userAgent,
    navigator.language,
    screen.width + "x" + screen.height,
    new Date().getTimezoneOffset(),
    navigator.hardwareConcurrency || ""
  ];
  const raw = components.join("|");
  const encoder = new TextEncoder();
  const data = encoder.encode(raw);
  const hashBuffer = await crypto.subtle.digest("SHA-256", data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  emergencyFingerprint = hashArray.map(b => b.toString(16).padStart(2, "0")).join("").slice(0, 16);
  return emergencyFingerprint;
}

emergencyForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  const question = emergencyQuestion.value.trim();
  if (!question) return;

  emergencyBtn.disabled = true;
  emergencyBtn.textContent = "判断中...";
  emergencyResultBox.hidden = false;
  emergencyTermsDisplay.innerHTML = "";
  emergencyResultText.classList.remove("error");
  emergencyResultText.textContent = "";
  emergencyResultMeta.textContent = "";

  try {
    const fingerprint = await getFingerprint();
    const response = await fetch("/api/emergency-predict", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-client-fingerprint": fingerprint
      },
      body: JSON.stringify({ question })
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw Object.assign(new Error(errorData.error || `请求失败(${response.status})`), {
        status: response.status,
        data: errorData
      });
    }

    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let buffer = "";
    let fullText = "";
    let metaData = null;

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split("\n");
      buffer = lines.pop() || "";

      for (const line of lines) {
        if (line.startsWith("data: ")) {
          try {
            const data = JSON.parse(line.slice(6));
            if (data.type === "chunk") {
              fullText += data.content;
              emergencyResultText.textContent = fullText;
            } else if (data.type === "done") {
              metaData = data;
            } else if (data.type === "error") {
              throw new Error(data.error);
            }
          } catch (parseError) {
            console.error("Parse error:", parseError);
          }
        }
      }
    }

    if (metaData) {
      const terms = metaData.terms || [];
      const termMetas = metaData.termMetas || [];
      emergencyTermsDisplay.innerHTML = [
        { label: "前期", name: terms[0], meta: termMetas[0] },
        { label: "中期", name: terms[1], meta: termMetas[1] },
        { label: "后期", name: terms[2], meta: termMetas[2] }
      ].map(t => `
        <div class="term-item">
          <div class="term-label">${t.label}</div>
          <div class="term-name">${t.name || "-"}</div>
          ${t.meta ? `<div class="term-meta">${t.meta}</div>` : ""}
        </div>
      `).join("");

      emergencyResultMeta.textContent = `模型：${metaData.model || "未知"} | 公历：${metaData.gregorianTime || "-"} | 农历：${metaData.lunar || "-"} | ${metaData.shiChen || ""}`;
      toast("紧急测试完成", "success");
    } else {
      throw new Error("未收到完整响应");
    }
  } catch (err) {
    emergencyResultText.classList.add("error");
    emergencyResultText.textContent = `出错：${err.message || "未知错误"}`;
    if (err.status === 429) {
      toast("今日紧急测试次数已用完", "error");
    } else {
      toast(err.message || "预测失败", "error");
    }
  } finally {
    emergencyBtn.disabled = false;
    emergencyBtn.textContent = "紧急测试";
  }
});

emergencyCopyBtn.addEventListener("click", async () => {
  const text = emergencyResultText.textContent || "";
  if (!text || text.startsWith("正在")) return;
  try {
    await navigator.clipboard.writeText(text);
    toast("已复制结果", "success");
  } catch {
    toast("复制失败", "error");
  }
});

goLoginLink.addEventListener("click", (e) => {
  e.preventDefault();
  document.querySelector('.auth-tab[data-tab="login"]').click();
  authCard.scrollIntoView({ behavior: "smooth" });
});

rechargeEntryBtn.addEventListener("click", async () => {
  rechargeCard.hidden = false;
  appCard.hidden = true;
  historyCard.hidden = true;
  await loadPackages();
});

closeRechargeBtn.addEventListener("click", () => {
  rechargeCard.hidden = true;
  appCard.hidden = false;
  historyCard.hidden = false;
});

async function loadPackages() {
  try {
    const data = await api("/api/packages", { method: "GET" });
    const packages = data.packages || [];
    packageList.innerHTML = packages.map(pkg => `
      <div class="package-item">
        <div class="package-name">${pkg.name}</div>
        <div class="package-credits">${pkg.credits}次</div>
        <div class="package-price">¥${pkg.price}</div>
      </div>
    `).join("");
  } catch (err) {
    packageList.innerHTML = `<p class="meta error">${err.message || "加载套餐失败"}</p>`;
  }
}


async function initSession() {
  try {
    const data = await api("/api/me", { method: "GET" });
    currentUser = data.user;
    renderLoginState();
    await refreshHistory();
    if (currentUser.isAdmin) {
      await refreshAdminConfig();
      await refreshUsers();
      await refreshStats();
      await refreshLogs();
    }
  } catch {
    currentUser = null;
    renderLoginState();
  }
}

authTabs.forEach(tab => {
  tab.addEventListener("click", () => {
    authTabs.forEach(t => t.classList.remove("active"));
    tab.classList.add("active");
    const targetTab = tab.dataset.tab;
    loginForm.classList.toggle("hidden", targetTab !== "login");
    registerForm.classList.toggle("hidden", targetTab !== "register");
  });
});

loginForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  const fd = new FormData(loginForm);
  const loginId = String(fd.get("loginId") || "").trim();
  const password = String(fd.get("password") || "");
  if (!loginId || !password) return;

  loginBtn.disabled = true;
  loginBtn.textContent = "登录中...";
  try {
    const data = await api("/api/login", {
      method: "POST",
      body: JSON.stringify({ loginId, password })
    });
    currentUser = data.user;
    renderLoginState();
    await refreshHistory();
    if (currentUser.isAdmin) {
      await refreshAdminConfig();
      await refreshUsers();
      await refreshStats();
      await refreshLogs();
    }
    toast("登录成功", "success");
  } catch (err) {
    toast(err.message || "登录失败", "error");
  } finally {
    loginBtn.disabled = false;
    loginBtn.textContent = "登录";
  }
});

registerForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  const fd = new FormData(registerForm);
  const username = String(fd.get("username") || "").trim();
  const phone = String(fd.get("phone") || "").trim();
  const password = String(fd.get("password") || "");
  const confirmPassword = String(fd.get("confirmPassword") || "");

  if (!username || !phone || !password || !confirmPassword) {
    toast("请填写所有字段", "error");
    return;
  }
  if (password !== confirmPassword) {
    toast("两次密码输入不一致", "error");
    return;
  }

  registerBtn.disabled = true;
  registerBtn.textContent = "注册中...";
  try {
    const data = await api("/api/register", {
      method: "POST",
      body: JSON.stringify({ username, phone, password })
    });
    currentUser = data.user;
    renderLoginState();
    await refreshHistory();
    toast("注册成功", "success");
  } catch (err) {
    toast(err.message || "注册失败", "error");
  } finally {
    registerBtn.disabled = false;
    registerBtn.textContent = "注册";
  }
});

logoutBtn.addEventListener("click", async () => {
  await api("/api/logout", { method: "POST" }).catch(() => null);
  currentUser = null;
  renderLoginState();
  historyList.innerHTML = "";
  toast("已退出", "success");
});

predictForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  const question = questionInput.value.trim();
  if (!question) return;

  submitBtn.disabled = true;
  submitBtn.textContent = "判断中...";
  resultBox.hidden = false;
  termsDisplay.innerHTML = "";
  resultText.classList.remove("error");
  resultText.textContent = "";
  resultMeta.textContent = "";

  try {
    const response = await fetch("/api/predict/stream", {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ question })
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw Object.assign(new Error(errorData.error || `请求失败(${response.status})`), {
        status: response.status,
        data: errorData
      });
    }

    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let buffer = "";
    let fullText = "";
    let metaData = null;

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split("\n");
      buffer = lines.pop() || "";

      for (const line of lines) {
        if (line.startsWith("data: ")) {
          try {
            const data = JSON.parse(line.slice(6));
            if (data.type === "chunk") {
              fullText += data.content;
              resultText.textContent = fullText;
            } else if (data.type === "done") {
              metaData = data;
            } else if (data.type === "error") {
              throw new Error(data.error);
            }
          } catch (parseError) {
            console.error("Parse error:", parseError);
          }
        }
      }
    }

    if (metaData) {
      const terms = metaData.terms || [];
      const termMetas = metaData.termMetas || [];
      termsDisplay.innerHTML = [
        { label: "前期", name: terms[0], meta: termMetas[0] },
        { label: "中期", name: terms[1], meta: termMetas[1] },
        { label: "后期", name: terms[2], meta: termMetas[2] }
      ].map(t => `
        <div class="term-item">
          <div class="term-label">${t.label}</div>
          <div class="term-name">${t.name || "-"}</div>
          ${t.meta ? `<div class="term-meta">${t.meta}</div>` : ""}
        </div>
      `).join("");

      resultMeta.textContent = `模型：${metaData.model || "未知"} | 公历：${metaData.gregorianTime || "-"} | 农历：${metaData.lunar || "-"} | ${metaData.shiChen || ""}`;

      if (currentUser) {
        const usageResp = await api("/api/me", { method: "GET" });
        currentUser = usageResp.user;
        updateUsage(currentUser.usage);
      }
      await refreshHistory();
      toast("预测完成", "success");
    } else {
      throw new Error("未收到完整响应");
    }
  } catch (err) {
    resultText.classList.add("error");
    resultText.textContent = `出错：${err.message || "未知错误"}`;
    if (err.status === 402) {
      const u = err.data?.usage;
      if (u) updateUsage(u);
      toast("免费次数已用完，请联系管理员充值", "error");
    } else {
      toast(err.message || "预测失败", "error");
    }
  } finally {
    submitBtn.disabled = false;
    submitBtn.textContent = "开始判断";
  }
});

copyBtn.addEventListener("click", async () => {
  const text = resultText.textContent || "";
  if (!text || text.startsWith("正在为你推演")) return;
  try {
    await navigator.clipboard.writeText(text);
    toast("已复制结果", "success");
  } catch {
    toast("复制失败，请手动复制", "error");
  }
});

function renderHistory(items) {
  if (!items || items.length === 0) {
    historyList.innerHTML = '<p class="meta">暂无历史记录</p>';
    return;
  }
  historyList.innerHTML = items.map(item => {
    const safeQuestion = escapeHtml(item.question || "");
    const safeResult = escapeHtml(item.result || "");
    const terms = item.terms || [];
    return `
      <article class="history-item">
        <p class="h-head">${new Date(item.time).toLocaleString("zh-CN")} | ${escapeHtml(item.model || "-")} | ${escapeHtml(item.lunar || "")} ${escapeHtml(item.shiChen || "")}</p>
        ${terms.length > 0 ? `<p class="h-head">判词：${terms.join(" - ")}</p>` : ""}
        <p class="h-question">问：${safeQuestion}</p>
        <pre>${safeResult}</pre>
        <button class="btn-lite copy-history" data-id="${item.id}">复制这一条</button>
      </article>
    `;
  }).join("");

  for (const btn of historyList.querySelectorAll(".copy-history")) {
    btn.addEventListener("click", async () => {
      const id = btn.getAttribute("data-id");
      const item = items.find(x => x.id === id);
      if (!item) return;
      try {
        await navigator.clipboard.writeText(`问题：${item.question}\n\n${item.result}`);
        toast("已复制历史记录", "success");
      } catch {
        toast("复制失败", "error");
      }
    });
  }
}

async function refreshHistory() {
  try {
    const data = await api("/api/history", { method: "GET" });
    renderHistory(data.history || []);
  } catch {
    historyList.innerHTML = '<p class="meta">请登录后查看历史</p>';
  }
}

refreshHistoryBtn.addEventListener("click", refreshHistory);

adminTabs.forEach(tab => {
  tab.addEventListener("click", () => {
    adminTabs.forEach(t => t.classList.remove("active"));
    tab.classList.add("active");
    const targetPanel = tab.dataset.panel;
    adminPanels.forEach(panel => {
      panel.classList.toggle("hidden", panel.id !== `admin-${targetPanel}`);
    });
    if (targetPanel === "stats") refreshStats();
    if (targetPanel === "logs") refreshLogs();
  });
});

async function refreshAdminConfig() {
  try {
    const data = await api("/api/admin/config", { method: "GET" });
    document.getElementById("baseUrl").value = data.config.baseUrl || "";
    document.getElementById("model").value = data.config.model || "";
    document.getElementById("apiKey").value = data.config.apiKey || "";
  } catch (err) {
    toast(err.message || "读取配置失败", "error");
  }
}

configForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  const payload = {
    baseUrl: document.getElementById("baseUrl").value.trim(),
    model: document.getElementById("model").value.trim(),
    apiKey: document.getElementById("apiKey").value.trim()
  };
  saveConfigBtn.disabled = true;
  saveConfigBtn.textContent = "保存中...";
  try {
    await api("/api/admin/config", {
      method: "POST",
      body: JSON.stringify(payload)
    });
    toast("模型配置已保存", "success");
  } catch (err) {
    toast(err.message || "保存失败", "error");
  } finally {
    saveConfigBtn.disabled = false;
    saveConfigBtn.textContent = "保存模型配置";
  }
});

function renderUsers(users) {
  if (!users || users.length === 0) {
    usersList.innerHTML = '<p class="meta">暂无用户</p>';
    targetUserSelect.innerHTML = '<option value="">选择用户</option>';
    return;
  }

  targetUserSelect.innerHTML = '<option value="">选择用户</option>' +
    users.filter(u => !u.isAdmin).map(u => `<option value="${u.id}">${u.username}${u.phone ? ` (${u.phone})` : ""}</option>`).join("");

  usersList.innerHTML = users.map(u => `
    <article class="history-item">
      <p class="h-head">${escapeHtml(u.username)}${u.phone ? ` | ${escapeHtml(u.phone)}` : ""} ${u.isAdmin ? "【管理员】" : ""}</p>
      <p class="meta">注册时间：${u.createdAt ? new Date(u.createdAt).toLocaleString("zh-CN") : "-"}</p>
      <p class="meta">最后登录：${u.lastLogin ? new Date(u.lastLogin).toLocaleString("zh-CN") : "-"}</p>
      <p class="meta">免费已用：${u.freeUsed} | 付费次数：${u.paidCredits} | 总预测：${u.totalPredictions} | 历史条数：${u.historyCount}</p>
    </article>
  `).join("");
}

async function refreshUsers() {
  try {
    const data = await api("/api/admin/users", { method: "GET" });
    renderUsers(data.users || []);
  } catch (err) {
    usersList.innerHTML = `<p class="meta error">${escapeHtml(err.message || "读取用户失败")}</p>`;
  }
}

refreshUsersBtn.addEventListener("click", refreshUsers);

rechargeForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  const userId = targetUserSelect.value;
  const credits = Number(document.getElementById("credits").value);
  const remark = document.getElementById("recharge-remark").value;

  if (!userId) {
    toast("请选择用户", "error");
    return;
  }
  if (!credits || credits <= 0) {
    toast("请输入有效的充值次数", "error");
    return;
  }

  rechargeBtn.disabled = true;
  rechargeBtn.textContent = "充值中...";
  try {
    const data = await api("/api/admin/recharge", {
      method: "POST",
      body: JSON.stringify({ userId, credits, remark })
    });
    toast("充值成功", "success");
    await refreshUsers();
  } catch (err) {
    toast(err.message || "充值失败", "error");
  } finally {
    rechargeBtn.disabled = false;
    rechargeBtn.textContent = "执行充值";
  }
});

function renderStats(stats) {
  if (!stats) {
    statsDisplay.innerHTML = '<p class="meta">暂无统计</p>';
    return;
  }
  const items = [
    { label: "总用户数", value: stats.totalUsers || 0 },
    { label: "总预测次数", value: stats.totalPredictions || 0 },
    { label: "今日预测", value: stats.todayPredictions || 0 },
    { label: "剩余付费次数", value: stats.totalPaidCredits || 0 },
    { label: "总日志条数", value: stats.totalLogs || 0 }
  ];
  statsDisplay.innerHTML = items.map(item => `
    <div class="stat-item">
      <div class="stat-value">${item.value.toLocaleString()}</div>
      <div class="stat-label">${item.label}</div>
    </div>
  `).join("");
}

async function refreshStats() {
  try {
    const data = await api("/api/admin/stats", { method: "GET" });
    renderStats(data.stats || {});
  } catch (err) {
    statsDisplay.innerHTML = `<p class="meta error">${escapeHtml(err.message || "读取统计失败")}</p>`;
  }
}

function renderLogs(logs) {
  if (!logs || logs.length === 0) {
    logsList.innerHTML = '<p class="meta">暂无日志</p>';
    return;
  }
  logsList.innerHTML = logs.map(log => `
    <article class="history-item">
      <p class="h-head">${new Date(log.timestamp).toLocaleString("zh-CN")} | ${escapeHtml(log.type || "-")} | ${escapeHtml(log.username || "-")} | ${escapeHtml(log.ip || "-")}</p>
    </article>
  `).join("");
}

async function refreshLogs() {
  try {
    const data = await api("/api/admin/logs", { method: "GET" });
    renderLogs(data.logs || []);
  } catch (err) {
    logsList.innerHTML = `<p class="meta error">${escapeHtml(err.message || "读取日志失败")}</p>`;
  }
}

backupBtn.addEventListener("click", async () => {
  try {
    const resp = await fetch("/api/admin/backup", {
      credentials: "include"
    });
    if (!resp.ok) {
      throw new Error("下载失败");
    }
    const blob = await resp.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `backup-${new Date().toISOString().replace(/[:.]/g, "-")}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    toast("备份文件已下载", "success");
    logAccess("backup", currentUser?.username, {});
  } catch (err) {
    toast(err.message || "下载备份失败", "error");
  }
});

restoreFile.addEventListener("change", (e) => {
  const file = e.target.files?.[0];
  if (!file) {
    pendingBackupData = null;
    restorePreview.classList.add("hidden");
    restoreBtn.disabled = true;
    return;
  }

  const reader = new FileReader();
  reader.onload = (event) => {
    try {
      const data = JSON.parse(event.target.result);
      if (!data.state) {
        throw new Error("无效的备份文件");
      }
      pendingBackupData = data;
      restorePreview.innerHTML = `
        <p><strong>备份时间：</strong>${data.timestamp ? new Date(data.timestamp).toLocaleString("zh-CN") : "-"}</p>
        <p><strong>用户数：</strong>${data.state.users ? Object.values(data.state.users).filter(u => u && u.id).length : 0}</p>
        <p><strong>日志数：</strong>${data.state.accessLogs?.length || 0}</p>
      `;
      restorePreview.classList.remove("hidden");
      restoreBtn.disabled = false;
    } catch (err) {
      toast("无法解析备份文件", "error");
      pendingBackupData = null;
      restorePreview.classList.add("hidden");
      restoreBtn.disabled = true;
    }
  };
  reader.readAsText(file);
});

restoreBtn.addEventListener("click", async () => {
  if (!pendingBackupData) {
    toast("请先选择备份文件", "error");
    return;
  }

  const confirmed = confirm("警告：此操作将覆盖当前所有数据，确定要恢复吗？");
  if (!confirmed) return;

  restoreBtn.disabled = true;
  restoreBtn.textContent = "恢复中...";
  try {
    await api("/api/admin/restore", {
      method: "POST",
      body: JSON.stringify({ backupData: pendingBackupData, confirm: true })
    });
    toast("数据恢复成功，请重新登录", "success");
    await api("/api/logout", { method: "POST" }).catch(() => null);
    currentUser = null;
    renderLoginState();
    pendingBackupData = null;
    restorePreview.classList.add("hidden");
    restoreBtn.disabled = true;
    restoreFile.value = "";
  } catch (err) {
    toast(err.message || "恢复失败", "error");
  } finally {
    restoreBtn.disabled = false;
    restoreBtn.textContent = "恢复数据";
  }
});

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

updateCurrentTime();
setInterval(updateCurrentTime, 1000);
initSession();
