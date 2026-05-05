#!/usr/bin/env python3
import os
import json

server_file = "/Users/simon/Desktop/yuji-suce-app/server.js"
html_file = "/Users/simon/Desktop/yuji-suce-app/public/index.html"
app_file = "/Users/simon/Desktop/yuji-suce-app/public/app.js"
css_file = "/Users/simon/Desktop/yuji-suce-app/public/styles.css"

# 1. 修改 server.js - 添加紧急测试API
with open(server_file, 'r', encoding='utf-8') as f:
    server_content = f.read()

emergency_api = '''
    if (req.method === "POST" && pathname === "/api/emergency-predict") {
      try {
        const clientFingerprint = req.headers["x-client-fingerprint"] || clientIp;
        const today = new Date().toDateString();
        const emergencyKey = `_emergency_${today}_${clientFingerprint}`;

        if (state.users[emergencyKey]) {
          sendJson(res, 429, { error: "今日紧急测试次数已用完，请明天再来或登录使用。", code: "DAILY_LIMIT_EXCEEDED" });
          return;
        }

        const payload = await readBody(req);
        const question = String(payload.question || "").trim();
        if (!question) {
          sendJson(res, 400, { error: "请输入要判断的问题" });
          return;
        }

        const now = new Date();
        const seed = buildPredictionSeed(now);

        res.writeHead(200, {
          "Content-Type": "text/event-stream",
          "Cache-Control": "no-cache",
          "Connection": "keep-alive",
          "X-Accel-Buffering": "no"
        });

        let fullText = "";
        const modelName = await callDeepSeekStream(question, seed, (chunk) => {
          fullText += chunk;
          res.write(`data: ${JSON.stringify({ type: "chunk", content: chunk })}\\n\\n`);
        });

        res.write(`data: ${JSON.stringify({
          type: "done",
          question,
          result: fullText,
          model: modelName,
          time: now.toISOString(),
          gregorianTime: formatDate(now),
          tz: TZ,
          lunar: `${seed.lunarMonth}月${seed.lunarDay}日`,
          shiChen: seed.shiChenName,
          terms: seed.terms,
          termMetas: [seed.startMeta, seed.middleMeta, seed.finalMeta]
        })}\\n\\n`);
        res.end();

        state.users[emergencyKey] = { used: true, timestamp: now.toISOString(), question: question.slice(0, 50) };
        saveState();
        logAccess("emergency_predict", "anonymous", { ip: clientIp });
      } catch (err) {
        res.write(`data: ${JSON.stringify({ type: "error", error: err.message || "服务异常" })}\\n\\n`);
        res.end();
      }
      return;
    }

'''

insert_pos = server_content.find('if (req.method === "POST" && pathname === "/api/predict/stream") {')
if insert_pos != -1:
    server_content = server_content[:insert_pos] + emergency_api + server_content[insert_pos:]

with open(server_file, 'w', encoding='utf-8') as f:
    f.write(server_content)
print("Modified server.js - added emergency predict API")

# 2. 修改 index.html - 添加功能导航、充值入口、紧急测试
with open(html_file, 'r', encoding='utf-8') as f:
    html_content = f.read()

new_header = '''  <main class="wrap">
    <section class="panel">
      <header>
        <p class="brand">万事不决，问大鱼</p>
        <h1>极速预测（马前刻）</h1>
        <p class="desc" id="time-display">加载中...</p>
        <nav class="func-nav">
          <button class="func-tab active" data-func="maqianke">马前刻</button>
          <button class="func-tab" data-func="shuzi" disabled>数字能量<span class="coming">即将上线</span></button>
        </nav>
      </header>

      <section class="card" id="emergency-card">
        <div class="emergency-header">
          <h2>🚨 紧急测试</h2>
          <span class="emergency-badge">每日限1次</span>
        </div>
        <p class="emergency-desc">遇到紧急事件？无需登录即可快速测试一次。</p>
        <form id="emergency-form">
          <textarea id="emergency-question" name="question" maxlength="600" placeholder="请输入你要紧急判断的事情..." required></textarea>
          <button id="emergency-btn" type="submit">紧急测试</button>
        </form>
        <section class="result-box" id="emergency-result-box" hidden>
          <div class="result-head">
            <h3>判断结果</h3>
            <button id="emergency-copy-btn" class="btn-lite" type="button">复制结果</button>
          </div>
          <div class="terms-display" id="emergency-terms-display"></div>
          <pre id="emergency-result-text"></pre>
          <p class="meta" id="emergency-result-meta"></p>
        </section>
        <p class="emergency-tip">提示：紧急测试每天仅限1次，<a href="#" id="go-login-link">登录</a>可获得更多次数。</p>
      </section>'''

old_header_end = html_content.find('<section class="card" id="auth-card">')
if old_header_end != -1:
    html_content = html_content[:html_content.find('<main class="wrap">')] + new_header + '\n\n      ' + html_content[old_header_end:]

recharge_section = '''
      <section class="card" id="recharge-card" hidden>
        <div class="result-head">
          <h2>充值次数</h2>
          <button id="close-recharge-btn" class="btn-lite" type="button">返回</button>
        </div>
        <div class="recharge-packages">
          <h3>选择套餐</h3>
          <div class="package-list" id="package-list"></div>
        </div>
        <div class="recharge-contact">
          <h3>联系方式</h3>
          <p>请添加客服微信：<strong>your_wechat_id</strong></p>
          <p>或发送邮件至：<strong>support@example.com</strong></p>
          <p class="recharge-note">备注您的用户名和选择的套餐，我们将尽快为您充值。</p>
        </div>
      </section>

'''

auth_card_pos = html_content.find('<section class="card" id="auth-card">')
if auth_card_pos != -1:
    html_content = html_content[:auth_card_pos] + recharge_section + html_content[auth_card_pos:]

usage_recharge_btn = '''        <div class="usage" id="usage-line"></div>
        <button id="recharge-entry-btn" class="btn-lite" type="button" style="margin-top: 8px;">+ 增加次数</button>'''

html_content = html_content.replace('<div class="usage" id="usage-line"></div>', usage_recharge_btn)

with open(html_file, 'w', encoding='utf-8') as f:
    f.write(html_content)
print("Modified index.html - added emergency test, recharge section, and function navigation")

# 3. 修改 app.js - 添加紧急测试和充值逻辑
with open(app_file, 'r', encoding='utf-8') as f:
    app_content = f.read()

new_globals = '''const authCard = document.getElementById("auth-card");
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
const packageList = document.getElementById("package-list");'''

old_globals = '''const authCard = document.getElementById("auth-card");
const appCard = document.getElementById("app-card");
const adminCard = document.getElementById("admin-card");
const historyCard = document.getElementById("history-card");'''

app_content = app_content.replace(old_globals, new_globals)

render_login_state_old = '''function renderLoginState() {
  const loggedIn = Boolean(currentUser);
  authCard.hidden = loggedIn;
  appCard.hidden = !loggedIn;
  historyCard.hidden = !loggedIn;
  adminCard.hidden = !(loggedIn && currentUser.isAdmin);

  if (!loggedIn) return;
  whoami.textContent = `当前用户：${currentUser.username}${currentUser.phone ? ` (${currentUser.phone})` : ""}${currentUser.isAdmin ? " 【管理员】" : ""}`;
  updateUsage(currentUser.usage);
}'''

render_login_state_new = '''function renderLoginState() {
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
}'''

app_content = app_content.replace(render_login_state_old, render_login_state_new)

emergency_handler = '''
funcTabs.forEach(tab => {
  tab.addEventListener("click", () => {
    funcTabs.forEach(t => t.classList.remove("active"));
    tab.classList.add("active");
    const func = tab.dataset.func;
    if (func === "maqianke") {
      toast("马前刻功能已启用", "success");
    } else if (func === "shuzi") {
      toast("数字能量功能即将上线，敬请期待！", "info");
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
      const lines = buffer.split("\\n");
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

'''

init_session_pos = app_content.find("async function initSession()")
if init_session_pos != -1:
    app_content = app_content[:init_session_pos] + emergency_handler + "\n" + app_content[init_session_pos:]

with open(app_file, 'w', encoding='utf-8') as f:
    f.write(app_content)
print("Modified app.js - added emergency test and recharge logic")

# 4. 修改 styles.css - 添加新样式
with open(css_file, 'r', encoding='utf-8') as f:
    css_content = f.read()

new_styles = '''

.func-nav {
  display: flex;
  gap: 10px;
  margin: 16px 0;
  flex-wrap: wrap;
}

.func-tab {
  padding: 10px 20px;
  border: 1px solid var(--line);
  background: transparent;
  color: var(--ink);
  border-radius: 10px;
  cursor: pointer;
  transition: all 0.2s;
  font-family: inherit;
  font-size: 0.95rem;
  position: relative;
}

.func-tab:hover:not(:disabled) {
  background: rgba(241, 204, 122, 0.1);
}

.func-tab.active {
  background: linear-gradient(120deg, rgba(241, 204, 122, 0.3), rgba(214, 153, 61, 0.3));
  border-color: var(--gold);
  color: var(--gold);
}

.func-tab:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.func-tab .coming {
  position: absolute;
  top: -8px;
  right: -8px;
  background: linear-gradient(120deg, #ff9090, #d06060);
  color: #fff;
  font-size: 0.65rem;
  padding: 2px 6px;
  border-radius: 6px;
}

.emergency-header {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 10px;
}

.emergency-header h2 {
  margin: 0;
  font-size: 1.3rem;
}

.emergency-badge {
  background: linear-gradient(120deg, #ff9090, #d06060);
  color: #fff;
  font-size: 0.75rem;
  padding: 4px 10px;
  border-radius: 8px;
}

.emergency-desc {
  color: rgba(247, 236, 210, 0.8);
  margin-bottom: 12px;
  font-size: 0.9rem;
}

.emergency-tip {
  margin-top: 12px;
  font-size: 0.85rem;
  color: rgba(255, 223, 149, 0.7);
}

.emergency-tip a {
  color: var(--gold);
  text-decoration: underline;
}

.recharge-packages {
  margin-bottom: 20px;
}

.package-list {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(140px, 1fr));
  gap: 12px;
  margin-top: 10px;
}

.package-item {
  padding: 16px;
  border: 1px solid rgba(241, 204, 122, 0.3);
  border-radius: 12px;
  background: rgba(22, 10, 5, 0.45);
  text-align: center;
  cursor: pointer;
  transition: all 0.2s;
}

.package-item:hover {
  border-color: var(--gold);
  background: rgba(241, 204, 122, 0.1);
}

.package-name {
  font-weight: 600;
  color: var(--gold);
  margin-bottom: 8px;
}

.package-credits {
  font-size: 1.5rem;
  font-weight: 700;
  color: #fff3d2;
  margin-bottom: 4px;
}

.package-price {
  font-size: 1.1rem;
  color: rgba(255, 223, 149, 0.9);
}

.recharge-contact {
  padding: 16px;
  border-radius: 12px;
  background: rgba(241, 204, 122, 0.08);
  border: 1px solid rgba(241, 204, 122, 0.2);
}

.recharge-contact h3 {
  margin-top: 0;
}

.recharge-contact p {
  margin: 8px 0;
  color: rgba(247, 236, 210, 0.9);
}

.recharge-contact strong {
  color: var(--gold);
}

.recharge-note {
  font-size: 0.85rem;
  color: rgba(255, 223, 149, 0.7);
  margin-top: 12px !important;
}

@media (max-width: 600px) {
  .func-nav {
    flex-direction: column;
  }

  .func-tab {
    width: 100%;
  }

  .package-list {
    grid-template-columns: 1fr 1fr;
  }
}
'''

css_content = css_content.rstrip() + new_styles

with open(css_file, 'w', encoding='utf-8') as f:
    f.write(css_content)
print("Modified styles.css - added new styles")

print("\n=== All modifications completed successfully! ===")
