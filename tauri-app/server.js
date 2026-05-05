import http from "http";
import fs from "fs";
import path from "path";
import crypto from "crypto";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

loadEnv(path.join(__dirname, ".env"));

const PORT = Number(process.env.PORT || 8790);
const TZ = process.env.TZ || "Asia/Shanghai";
const FREE_LIMIT = Number(process.env.FREE_LIMIT || 3);
const ADMIN_USERNAME = process.env.ADMIN_USERNAME || "admin";
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || "admin123";

const TERMS = ["大安", "留连", "速喜", "赤口", "小吉", "空亡", "病符", "桃花", "天德"];
const TERM_META = {
  "大安": "大吉，稳定长久，五行属木，方位东方，关联青龙",
  "留连": "中平偏滞，拖延反复，五行属土或水，方位东南或西南，关联玄武",
  "速喜": "吉，快速惊喜，五行属火，方位南方，关联朱雀",
  "赤口": "凶，口舌争斗，五行属金，方位西方，关联白虎",
  "小吉": "小吉，起步小成，五行属水，方位北方，关联玄武或六合",
  "空亡": "大凶，落空虚妄，五行属土，方位中央，关联勾陈",
  "病符": "凶，病态异常，五行属土，方位西南",
  "桃花": "中性，情缘人际，五行属土，方位东北",
  "天德": "吉，贵人相助，五行属金，方位西北"
};

const SYSTEM_PROMPT = [
  "你是“万事不决，问大鱼”。",
  "你只回答与“协助用户做决定”相关内容。",
  "禁止输出或暗示任何算法、规则、步骤、计算方法。",
  "必须严格按照以下格式输出：",
  "【判断依据】<一句话>",
  "【事情走向】<一句话>",
  "【决定建议】<三段：前期/中期/后期，各给出可执行建议。口语化、务实、专业。>",
  "不允许增加额外标题，不允许输出Markdown列表。"
].join("\n");

const DATA_DIR = path.join(__dirname, "data");
const STATE_FILE = path.join(DATA_DIR, "state.json");
const CONFIG_FILE = path.join(DATA_DIR, "model-config.json");
const LOG_FILE = path.join(DATA_DIR, "access.log");

if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });

const runtimeConfig = loadRuntimeConfig();
const state = loadState();
const sessions = new Map();

const PACKAGES = [
  { id: 1, name: "10次体验包", credits: 10, price: 19.9 },
  { id: 2, name: "50次基础包", credits: 50, price: 79.9 },
  { id: 3, name: "200次高级包", credits: 200, price: 299.9 },
  { id: 4, name: "无限年卡", credits: 99999, price: 999.9 }
];

function loadEnv(envPath) {
  if (!fs.existsSync(envPath)) return;
  const content = fs.readFileSync(envPath, "utf8");
  for (const rawLine of content.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith("#")) continue;
    const idx = line.indexOf("=");
    if (idx <= 0) continue;
    const key = line.slice(0, idx).trim();
    const value = line.slice(idx + 1).trim();
    if (!(key in process.env)) process.env[key] = value;
  }
}

function parseJsonFile(file, fallback) {
  if (!fs.existsSync(file)) return fallback;
  try {
    return JSON.parse(fs.readFileSync(file, "utf8"));
  } catch {
    return fallback;
  }
}

function writeJsonFile(file, data) {
  fs.writeFileSync(file, JSON.stringify(data, null, 2), "utf8");
}

function loadRuntimeConfig() {
  const fromFile = parseJsonFile(CONFIG_FILE, {});
  const merged = {
    apiKey: fromFile.apiKey || process.env.DEEPSEEK_API_KEY || "",
    baseUrl: (fromFile.baseUrl || process.env.DEEPSEEK_BASE_URL || "https://api.deepseek.com").replace(/\/$/, ""),
    model: fromFile.model || process.env.DEEPSEEK_MODEL || "deepseek-v4-pro"
  };
  writeJsonFile(CONFIG_FILE, merged);
  return merged;
}

function loadState() {
  const initial = { users: {}, accessLogs: [] };
  const loaded = parseJsonFile(STATE_FILE, initial);
  if (!loaded.users || typeof loaded.users !== "object") loaded.users = {};
  if (!Array.isArray(loaded.accessLogs)) loaded.accessLogs = [];
  return loaded;
}

function saveState() {
  writeJsonFile(STATE_FILE, state);
}

function saveRuntimeConfig() {
  writeJsonFile(CONFIG_FILE, runtimeConfig);
}

function logAccess(type, username, details = {}) {
  const logEntry = {
    timestamp: new Date().toISOString(),
    type,
    username,
    ip: details.ip || "unknown",
    ...details
  };
  state.accessLogs.unshift(logEntry);
  if (state.accessLogs.length > 10000) {
    state.accessLogs = state.accessLogs.slice(0, 10000);
  }
  saveState();
}

function hashPassword(password) {
  return crypto.createHash("sha256").update(password).digest("hex");
}

function validatePhone(phone) {
  return /^1[3-9]\d{9}$/.test(phone);
}

function normalizeUser(user) {
  return {
    id: user.id || crypto.randomUUID(),
    username: user.username,
    phone: user.phone || "",
    passwordHash: user.passwordHash,
    isAdmin: Boolean(user.isAdmin),
    freeUsed: Number(user.freeUsed || 0),
    paidCredits: Number(user.paidCredits || 0),
    totalPredictions: Number(user.totalPredictions || 0),
    createdAt: user.createdAt || new Date().toISOString(),
    lastLogin: user.lastLogin || null,
    history: Array.isArray(user.history) ? user.history.slice(0, 200) : []
  };
}

function ensureUser(username, password, phone = "", forceAdmin = false) {
  const id = crypto.randomUUID();
  const user = normalizeUser({
    id,
    username,
    phone,
    passwordHash: hashPassword(password),
    isAdmin: forceAdmin,
    freeUsed: 0,
    paidCredits: 0,
    totalPredictions: 0,
    createdAt: new Date().toISOString(),
    history: []
  });
  state.users[id] = user;
  if (username && !state.users[`_username_${username}`]) {
    state.users[`_username_${username}`] = id;
  }
  if (phone && !state.users[`_phone_${phone}`]) {
    state.users[`_phone_${phone}`] = id;
  }
  saveState();
  return user;
}

function findUserByUsername(username) {
  const key = `_username_${username}`;
  const userId = state.users[key];
  if (!userId) return null;
  return state.users[userId] || null;
}

function findUserByPhone(phone) {
  const key = `_phone_${phone}`;
  const userId = state.users[key];
  if (!userId) return null;
  return state.users[userId] || null;
}

function getUsage(user) {
  const remainingFree = Math.max(0, FREE_LIMIT - user.freeUsed);
  return {
    freeLimit: FREE_LIMIT,
    freeUsed: user.freeUsed,
    remainingFree,
    paidCredits: user.paidCredits,
    totalPredictions: user.totalPredictions,
    canPredict: user.isAdmin || remainingFree > 0 || user.paidCredits > 0
  };
}

function applyConsume(user) {
  const usage = getUsage(user);
  if (user.isAdmin) return;
  if (usage.remainingFree > 0) {
    user.freeUsed += 1;
  } else if (user.paidCredits > 0) {
    user.paidCredits -= 1;
  }
  user.totalPredictions += 1;
}

function chineseMonthToNumber(monthText) {
  const txt = String(monthText).replace("月", "");
  if (/^\d+$/.test(txt)) return Number(txt);
  const map = {
    "正": 1,
    "一": 1,
    "二": 2,
    "三": 3,
    "四": 4,
    "五": 5,
    "六": 6,
    "七": 7,
    "八": 8,
    "九": 9,
    "十": 10,
    "十一": 11,
    "十二": 12,
    "腊": 12
  };
  if (txt in map) return map[txt];
  if (txt.length === 2 && txt.startsWith("十")) return 10 + (map[txt[1]] || 0);
  if (txt === "十一") return 11;
  if (txt === "十二") return 12;
  return 1;
}

function getShiChenNumber(date) {
  const hour = Number(new Intl.DateTimeFormat("en-GB", {
    hour: "2-digit",
    hour12: false,
    timeZone: TZ
  }).format(date));

  if (hour >= 23 || hour < 1) return 1;
  if (hour < 3) return 2;
  if (hour < 5) return 3;
  if (hour < 7) return 4;
  if (hour < 9) return 5;
  if (hour < 11) return 6;
  if (hour < 13) return 7;
  if (hour < 15) return 8;
  if (hour < 17) return 9;
  if (hour < 19) return 10;
  if (hour < 21) return 11;
  return 12;
}

function getShiChenName(shiChenNum) {
  const names = ["子时", "丑时", "寅时", "卯时", "辰时", "巳时", "午时", "未时", "申时", "酉时", "戌时", "亥时"];
  return names[(shiChenNum - 1 + 11) % 12];
}

function pickTerm(index1Based) {
  const idx = ((index1Based - 1) % TERMS.length + TERMS.length) % TERMS.length;
  return TERMS[idx];
}

function formatDate(date) {
  return new Intl.DateTimeFormat("zh-CN", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    timeZone: TZ
  }).format(date);
}

function buildPredictionSeed(date) {
  const lunarParts = new Intl.DateTimeFormat("zh-CN-u-ca-chinese", {
    month: "numeric",
    day: "numeric",
    timeZone: TZ
  }).formatToParts(date);

  const monthText = lunarParts.find(p => p.type === "month")?.value || "一月";
  const dayText = lunarParts.find(p => p.type === "day")?.value || "1";

  const lunarMonth = chineseMonthToNumber(monthText);
  const lunarDay = Number(dayText);
  const shiChen = getShiChenNumber(date);

  const startTerm = pickTerm(lunarMonth);
  const middleTerm = pickTerm(lunarDay + lunarMonth - 1);
  const finalTerm = pickTerm(lunarDay + lunarMonth + shiChen - 2);

  return {
    lunarMonth,
    lunarDay,
    shiChen,
    shiChenName: getShiChenName(shiChen),
    startTerm,
    middleTerm,
    finalTerm,
    startMeta: TERM_META[startTerm],
    middleMeta: TERM_META[middleTerm],
    finalMeta: TERM_META[finalTerm],
    terms: [startTerm, middleTerm, finalTerm]
  };
}

async function callDeepSeek(question, seed) {
  if (!runtimeConfig.apiKey) {
    return {
      text: "【判断依据】当前环境缺少大模型连接配置，先补齐后再给出精修判断。\n【事情走向】基础判断已可完成，但润色与细化建议暂不可用。\n【决定建议】前期先完成模型接入配置；中期复测同一问题并记录结果一致性；后期再据连续结果做最终决策。",
      model: "not_configured"
    };
  }

  const userPrompt = [
    `用户问题：${question}`,
    "请基于以下判词结果进行专业化判断：",
    `前期词：${seed.startTerm}（${seed.startMeta}）`,
    `中期词：${seed.middleTerm}（${seed.middleMeta}）`,
    `后期词：${seed.finalTerm}（${seed.finalMeta}）`,
    "要求：不要暴露任何规则，只输出最终判断与建议，务必严格按固定格式。"
  ].join("\n");

  const resp = await fetch(`${runtimeConfig.baseUrl}/chat/completions`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${runtimeConfig.apiKey}`
    },
    body: JSON.stringify({
      model: runtimeConfig.model,
      temperature: 0.7,
      messages: [
        { role: "system", content: SYSTEM_PROMPT },
        { role: "user", content: userPrompt }
      ]
    })
  });

  if (!resp.ok) {
    const txt = await resp.text();
    throw new Error(`DeepSeek API error ${resp.status}: ${txt.slice(0, 220)}`);
  }

  const data = await resp.json();
  const text = data?.choices?.[0]?.message?.content?.trim();
  if (!text) throw new Error("DeepSeek empty response");

  return { text, model: data?.model || runtimeConfig.model };
}


async function callDeepSeekStream(question, seed, onChunk) {
  if (!runtimeConfig.apiKey) {
    const text = "【判断依据】当前环境缺少大模型连接配置，先补齐后再给出精修判断。\n【事情走向】基础判断已可完成，但润色与细化建议暂不可用。\n【决定建议】前期先完成模型接入配置；中期复测同一问题并记录结果一致性；后期再据连续结果做最终决策。";
    for (let i = 0; i < text.length; i++) {
      await new Promise(resolve => setTimeout(resolve, 20));
      onChunk(text[i]);
    }
    return "not_configured";
  }

  const userPrompt = [
    `用户问题：${question}`,
    "请基于以下判词结果进行专业化判断：",
    `前期词：${seed.startTerm}（${seed.startMeta}）`,
    `中期词：${seed.middleTerm}（${seed.middleMeta}）`,
    `后期词：${seed.finalTerm}（${seed.finalMeta}）`,
    "要求：不要暴露任何规则，只输出最终判断与建议，务必严格按固定格式。"
  ].join("\n");

  const resp = await fetch(`${runtimeConfig.baseUrl}/chat/completions`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${runtimeConfig.apiKey}`
    },
    body: JSON.stringify({
      model: runtimeConfig.model,
      temperature: 0.7,
      stream: true,
      messages: [
        { role: "system", content: SYSTEM_PROMPT },
        { role: "user", content: userPrompt }
      ]
    })
  });

  if (!resp.ok) {
    const txt = await resp.text();
    throw new Error(`DeepSeek API error ${resp.status}: ${txt.slice(0, 220)}`);
  }

  const reader = resp.body.getReader();
  const decoder = new TextDecoder();
  let fullText = "";
  let buffer = "";

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;

    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split("\n");
    buffer = lines.pop() || "";

    for (const line of lines) {
      if (line.startsWith("data: ")) {
        const data = line.slice(6);
        if (data === "[DONE]") continue;
        try {
          const parsed = JSON.parse(data);
          const content = parsed.choices?.[0]?.delta?.content;
          if (content) {
            fullText += content;
            onChunk(content);
          }
        } catch {
        }
      }
    }
  }

  if (!fullText) throw new Error("DeepSeek empty response");
  return fullText;
}


function sendJson(res, status, obj) {
  const body = JSON.stringify(obj);
  res.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Content-Length": Buffer.byteLength(body)
  });
  res.end(body);
}

function parseCookies(req) {
  const h = req.headers.cookie;
  const out = {};
  if (!h) return out;
  for (const chunk of h.split(";")) {
    const [k, ...rest] = chunk.trim().split("=");
    if (!k) continue;
    out[k] = decodeURIComponent(rest.join("="));
  }
  return out;
}

function setCookie(res, name, value, options = {}) {
  const attrs = [
    `${name}=${encodeURIComponent(value)}`,
    `Path=${options.path || "/"}`,
    "HttpOnly",
    "SameSite=Lax"
  ];
  if (options.maxAge !== undefined) attrs.push(`Max-Age=${options.maxAge}`);
  res.setHeader("Set-Cookie", attrs.join("; "));
}

function getAuthedUser(req) {
  const cookies = parseCookies(req);
  const sid = cookies.sid;
  if (!sid) return null;
  const session = sessions.get(sid);
  if (!session) return null;
  const user = state.users[session.userId];
  if (!user) return null;
  return user;
}

function requireAuth(req, res) {
  const user = getAuthedUser(req);
  if (!user) {
    sendJson(res, 401, { error: "请先登录" });
    return null;
  }
  return user;
}

function requireAdmin(req, res) {
  const user = requireAuth(req, res);
  if (!user) return null;
  if (!user.isAdmin) {
    sendJson(res, 403, { error: "仅管理员可访问" });
    return null;
  }
  return user;
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let raw = "";
    req.on("data", chunk => {
      raw += chunk;
      if (raw.length > 2e6) {
        reject(new Error("请求体过大"));
        req.destroy();
      }
    });
    req.on("end", () => {
      if (!raw) {
        resolve({});
        return;
      }
      try {
        resolve(JSON.parse(raw));
      } catch {
        reject(new Error("JSON格式错误"));
      }
    });
    req.on("error", reject);
  });
}

function userPublic(user) {
  const usage = getUsage(user);
  return {
    id: user.id,
    username: user.username,
    phone: user.phone,
    isAdmin: user.isAdmin,
    usage,
    createdAt: user.createdAt,
    lastLogin: user.lastLogin
  };
}

function addHistory(user, item) {
  user.history = Array.isArray(user.history) ? user.history : [];
  user.history.unshift(item);
  if (user.history.length > 200) user.history = user.history.slice(0, 200);
}

function getClientIp(req) {
  return (
    req.headers["x-forwarded-for"] ||
    req.headers["x-real-ip"] ||
    req.connection?.remoteAddress ||
    req.socket?.remoteAddress ||
    "unknown"
  );
}

function serveStatic(req, res, pathname) {
  const safePath = pathname === "/" ? "/index.html" : pathname;
  const clean = path.normalize(safePath).replace(/^\.+/, "");
  const filePath = path.join(__dirname, "public", clean);
  const publicRoot = path.join(__dirname, "public");

  if (!filePath.startsWith(publicRoot)) {
    res.writeHead(403);
    res.end("Forbidden");
    return;
  }

  if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
    res.writeHead(404);
    res.end("Not Found");
    return;
  }

  const ext = path.extname(filePath).toLowerCase();
  const typeMap = {
    ".html": "text/html; charset=utf-8",
    ".css": "text/css; charset=utf-8",
    ".js": "application/javascript; charset=utf-8",
    ".json": "application/json; charset=utf-8"
  };

  res.writeHead(200, { "Content-Type": typeMap[ext] || "text/plain; charset=utf-8" });
  fs.createReadStream(filePath).pipe(res);
}

const server = http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url || "/", `http://${req.headers.host || "127.0.0.1"}`);
    const pathname = url.pathname;
    const clientIp = getClientIp(req);

    if (req.method === "POST" && pathname === "/api/register") {
      try {
        const payload = await readBody(req);
        const username = String(payload.username || "").trim();
        const phone = String(payload.phone || "").trim();
        const password = String(payload.password || "");

        if (!username || username.length < 2) {
          sendJson(res, 400, { error: "用户名至少需要2个字符" });
          return;
        }
        if (!phone || !validatePhone(phone)) {
          sendJson(res, 400, { error: "请输入有效的手机号码" });
          return;
        }
        if (!password || password.length < 6) {
          sendJson(res, 400, { error: "密码至少需要6个字符" });
          return;
        }

        if (findUserByUsername(username)) {
          sendJson(res, 400, { error: "该用户名已被注册" });
          return;
        }
        if (findUserByPhone(phone)) {
          sendJson(res, 400, { error: "该手机号已被注册" });
          return;
        }

        const user = ensureUser(username, password, phone, false);
        user.lastLogin = new Date().toISOString();
        saveState();

        const sid = crypto.randomUUID();
        sessions.set(sid, { userId: user.id, createdAt: Date.now() });
        setCookie(res, "sid", sid, { maxAge: 60 * 60 * 24 * 30 });

        logAccess("register", username, { ip: clientIp, phone });
        sendJson(res, 200, { ok: true, user: userPublic(user) });
      } catch (err) {
        sendJson(res, 500, { error: err.message || "注册失败" });
      }
      return;
    }

    if (req.method === "POST" && pathname === "/api/login") {
      try {
        const payload = await readBody(req);
        const loginId = String(payload.loginId || "").trim();
        const password = String(payload.password || "");

        if (!loginId) {
          sendJson(res, 400, { error: "请输入用户名或手机号" });
          return;
        }
        if (!password) {
          sendJson(res, 400, { error: "请输入密码" });
          return;
        }

        const isAdminLogin = loginId === ADMIN_USERNAME;
        let user = null;

        if (isAdminLogin) {
          if (password !== ADMIN_PASSWORD) {
            sendJson(res, 401, { error: "管理员密码错误" });
            return;
          }
          user = findUserByUsername(ADMIN_USERNAME);
          if (!user) {
            user = ensureUser(ADMIN_USERNAME, ADMIN_PASSWORD, "", true);
          }
        } else {
          user = findUserByUsername(loginId) || findUserByPhone(loginId);
          if (!user) {
            sendJson(res, 401, { error: "用户不存在" });
            return;
          }
          if (user.passwordHash !== hashPassword(password)) {
            sendJson(res, 401, { error: "密码错误" });
            return;
          }
        }

        if (isAdminLogin) user.isAdmin = true;
        user.lastLogin = new Date().toISOString();
        state.users[user.id] = normalizeUser(user);
        saveState();

        const sid = crypto.randomUUID();
        sessions.set(sid, { userId: user.id, createdAt: Date.now() });
        setCookie(res, "sid", sid, { maxAge: 60 * 60 * 24 * 30 });

        logAccess("login", user.username, { ip: clientIp });
        sendJson(res, 200, { ok: true, user: userPublic(user) });
      } catch (err) {
        sendJson(res, 500, { error: err.message || "登录失败" });
      }
      return;
    }

    if (req.method === "POST" && pathname === "/api/logout") {
      const cookies = parseCookies(req);
      if (cookies.sid) sessions.delete(cookies.sid);
      setCookie(res, "sid", "", { maxAge: 0 });
      sendJson(res, 200, { ok: true });
      return;
    }

    if (req.method === "GET" && pathname === "/api/me") {
      const user = getAuthedUser(req);
      if (!user) {
        sendJson(res, 401, { error: "未登录" });
        return;
      }
      sendJson(res, 200, { ok: true, user: userPublic(user) });
      return;
    }

    if (req.method === "GET" && pathname === "/api/current-time") {
      const now = new Date();
      const seed = buildPredictionSeed(now);
      sendJson(res, 200, {
        ok: true,
        gregorian: formatDate(now),
        lunar: `${seed.lunarMonth}月${seed.lunarDay}日`,
        shiChen: seed.shiChenName
      });
      return;
    }

    if (req.method === "GET" && pathname === "/api/history") {
      const user = requireAuth(req, res);
      if (!user) return;
      sendJson(res, 200, { ok: true, history: user.history || [] });
      return;
    }

    
    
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
          res.write(`data: ${JSON.stringify({ type: "chunk", content: chunk })}\n\n`);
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
        })}\n\n`);
        res.end();

        state.users[emergencyKey] = { used: true, timestamp: now.toISOString(), question: question.slice(0, 50) };
        saveState();
        logAccess("emergency_predict", "anonymous", { ip: clientIp });
      } catch (err) {
        res.write(`data: ${JSON.stringify({ type: "error", error: err.message || "服务异常" })}\n\n`);
        res.end();
      }
      return;
    }

if (req.method === "POST" && pathname === "/api/predict/stream") {
      const user = requireAuth(req, res);
      if (!user) return;

      const usage = getUsage(user);
      if (!usage.canPredict) {
        sendJson(res, 402, {
          error: "免费次数已用完，请充值后继续使用。",
          code: "PAYWALL_REQUIRED",
          usage,
          packages: PACKAGES
        });
        return;
      }

      try {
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
          res.write(`data: ${JSON.stringify({ type: "chunk", content: chunk })}\n\n`);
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
        })}\n\n`);
        res.end();

        applyConsume(user);
        const historyItem = {
          id: crypto.randomUUID(),
          time: now.toISOString(),
          gregorianTime: formatDate(now),
          question,
          result: fullText,
          model: modelName,
          lunar: `${seed.lunarMonth}月${seed.lunarDay}日`,
          shiChen: seed.shiChenName,
          terms: seed.terms,
          termMetas: [seed.startMeta, seed.middleMeta, seed.finalMeta]
        };
        addHistory(user, historyItem);
        state.users[user.id] = normalizeUser(user);
        saveState();

        logAccess("predict", user.username, { ip: clientIp, questionLength: question.length });
      } catch (err) {
        res.write(`data: ${JSON.stringify({ type: "error", error: err.message || "服务异常" })}\n\n`);
        res.end();
      }
      return;
    }

if (req.method === "POST" && pathname === "/api/predict") {
      const user = requireAuth(req, res);
      if (!user) return;

      const usage = getUsage(user);
      if (!usage.canPredict) {
        sendJson(res, 402, {
          error: "免费次数已用完，请充值后继续使用。",
          code: "PAYWALL_REQUIRED",
          usage,
          packages: PACKAGES
        });
        return;
      }

      try {
        const payload = await readBody(req);
        const question = String(payload.question || "").trim();
        if (!question) {
          sendJson(res, 400, { error: "请输入要判断的问题" });
          return;
        }

        const now = new Date();
        const seed = buildPredictionSeed(now);
        const ai = await callDeepSeek(question, seed);

        applyConsume(user);
        const historyItem = {
          id: crypto.randomUUID(),
          time: now.toISOString(),
          gregorianTime: formatDate(now),
          question,
          result: ai.text,
          model: ai.model,
          lunar: `${seed.lunarMonth}月${seed.lunarDay}日`,
          shiChen: seed.shiChenName,
          terms: seed.terms,
          termMetas: [seed.startMeta, seed.middleMeta, seed.finalMeta]
        };
        addHistory(user, historyItem);
        state.users[user.id] = normalizeUser(user);
        saveState();

        logAccess("predict", user.username, { ip: clientIp, questionLength: question.length });
        sendJson(res, 200, {
          ok: true,
          question,
          result: ai.text,
          meta: {
            model: ai.model,
            time: now.toISOString(),
            gregorianTime: formatDate(now),
            tz: TZ,
            lunar: `${seed.lunarMonth}月${seed.lunarDay}日`,
            shiChen: seed.shiChenName,
            terms: seed.terms,
            termMetas: [seed.startMeta, seed.middleMeta, seed.finalMeta]
          },
          usage: getUsage(user)
        });
      } catch (err) {
        sendJson(res, 500, { error: err.message || "服务异常" });
      }
      return;
    }

    if (req.method === "GET" && pathname === "/api/packages") {
      sendJson(res, 200, { ok: true, packages: PACKAGES });
      return;
    }

    if (req.method === "GET" && pathname === "/api/admin/config") {
      const user = requireAdmin(req, res);
      if (!user) return;
      sendJson(res, 200, {
        ok: true,
        config: {
          baseUrl: runtimeConfig.baseUrl,
          model: runtimeConfig.model,
          apiKey: runtimeConfig.apiKey
        }
      });
      return;
    }

    if (req.method === "POST" && pathname === "/api/admin/config") {
      const user = requireAdmin(req, res);
      if (!user) return;
      try {
        const payload = await readBody(req);
        const baseUrl = String(payload.baseUrl || "").trim().replace(/\/$/, "");
        const model = String(payload.model || "").trim();
        const apiKey = String(payload.apiKey || "").trim();

        if (!baseUrl || !model || !apiKey) {
          sendJson(res, 400, { error: "baseUrl、model、apiKey 都不能为空" });
          return;
        }

        runtimeConfig.baseUrl = baseUrl;
        runtimeConfig.model = model;
        runtimeConfig.apiKey = apiKey;
        saveRuntimeConfig();

        logAccess("config_update", user.username, { ip: clientIp });
        sendJson(res, 200, { ok: true, config: runtimeConfig });
      } catch (err) {
        sendJson(res, 500, { error: err.message || "保存配置失败" });
      }
      return;
    }

    if (req.method === "GET" && pathname === "/api/admin/users") {
      const user = requireAdmin(req, res);
      if (!user) return;
      const users = Object.values(state.users)
        .filter(u => u && u.id)
        .map(u => ({
          id: u.id,
          username: u.username,
          phone: u.phone,
          isAdmin: Boolean(u.isAdmin),
          freeUsed: Number(u.freeUsed || 0),
          paidCredits: Number(u.paidCredits || 0),
          totalPredictions: Number(u.totalPredictions || 0),
          historyCount: Array.isArray(u.history) ? u.history.length : 0,
          createdAt: u.createdAt,
          lastLogin: u.lastLogin
        }));
      sendJson(res, 200, { ok: true, users });
      return;
    }

    if (req.method === "POST" && pathname === "/api/admin/recharge") {
      const user = requireAdmin(req, res);
      if (!user) return;
      try {
        const payload = await readBody(req);
        const userId = String(payload.userId || "").trim();
        const credits = Number(payload.credits || 0);
        const remark = String(payload.remark || "管理员充值").trim();

        if (!userId) {
          sendJson(res, 400, { error: "请选择用户" });
          return;
        }
        if (!credits || credits <= 0 || !Number.isFinite(credits)) {
          sendJson(res, 400, { error: "请输入有效的充值次数" });
          return;
        }

        const targetUser = state.users[userId];
        if (!targetUser) {
          sendJson(res, 404, { error: "用户不存在" });
          return;
        }

        targetUser.paidCredits = Number(targetUser.paidCredits || 0) + Math.floor(credits);
        state.users[userId] = normalizeUser(targetUser);
        saveState();

        logAccess("recharge", user.username, { ip: clientIp, targetUserId: userId, credits, remark });
        sendJson(res, 200, {
          ok: true,
          user: {
            id: targetUser.id,
            username: targetUser.username,
            paidCredits: targetUser.paidCredits,
            freeUsed: targetUser.freeUsed
          }
        });
      } catch (err) {
        sendJson(res, 500, { error: err.message || "充值失败" });
      }
      return;
    }

    if (req.method === "GET" && pathname === "/api/admin/stats") {
      const user = requireAdmin(req, res);
      if (!user) return;

      const allUsers = Object.values(state.users).filter(u => u && u.id);
      const totalUsers = allUsers.length;
      const totalPredictions = allUsers.reduce((sum, u) => sum + (u.totalPredictions || 0), 0);
      const totalPaidCredits = allUsers.reduce((sum, u) => sum + (u.paidCredits || 0), 0);
      const today = new Date().toDateString();
      const todayPredictions = state.accessLogs.filter(l => {
        if (l.type !== "predict") return false;
        const logDate = new Date(l.timestamp).toDateString();
        return logDate === today;
      }).length;

      sendJson(res, 200, {
        ok: true,
        stats: {
          totalUsers,
          totalPredictions,
          totalPaidCredits,
          todayPredictions,
          totalLogs: state.accessLogs.length
        }
      });
      return;
    }

    if (req.method === "GET" && pathname === "/api/admin/logs") {
      const user = requireAdmin(req, res);
      if (!user) return;

      const urlObj = new URL(req.url, `http://${req.headers.host}`);
      const limit = Math.min(Number(urlObj.searchParams.get("limit")) || 100, 500);
      const offset = Number(urlObj.searchParams.get("offset")) || 0;

      const logs = state.accessLogs.slice(offset, offset + limit);
      sendJson(res, 200, { ok: true, logs, total: state.accessLogs.length });
      return;
    }

    if (req.method === "GET" && pathname === "/api/admin/backup") {
      const adminUser = requireAdmin(req, res);
      if (!adminUser) return;

      const backupData = {
        version: "1.0",
        timestamp: new Date().toISOString(),
        state: state
      };

      const filename = `backup-${new Date().toISOString().replace(/[:.]/g, "-")}.json`;
      res.writeHead(200, {
        "Content-Type": "application/json; charset=utf-8",
        "Content-Disposition": `attachment; filename="${filename}"`
      });
      res.end(JSON.stringify(backupData, null, 2));

      logAccess("backup", adminUser.username, { ip: clientIp });
      return;
    }

    if (req.method === "POST" && pathname === "/api/admin/restore") {
      const adminUser = requireAdmin(req, res);
      if (!adminUser) return;

      try {
        const payload = await readBody(req);
        if (!payload.backupData || !payload.backupData.state) {
          sendJson(res, 400, { error: "无效的备份数据" });
          return;
        }

        const confirm = payload.confirm === true;
        if (!confirm) {
          sendJson(res, 400, { error: "请确认要恢复数据" });
          return;
        }

        const backupState = payload.backupData.state;
        state.users = backupState.users || {};
        state.accessLogs = backupState.accessLogs || [];
        saveState();

        logAccess("restore", adminUser.username, { ip: clientIp });
        sendJson(res, 200, { ok: true, message: "数据恢复成功" });
      } catch (err) {
        sendJson(res, 500, { error: err.message || "恢复失败" });
      }
      return;
    }

    if (req.method === "GET" && pathname === "/api/health") {
      sendJson(res, 200, {
        ok: true,
        name: "极速预测（马前刻）",
        version: "2.0",
        deepseek: {
          configured: Boolean(runtimeConfig.apiKey),
          baseUrl: runtimeConfig.baseUrl,
          model: runtimeConfig.model
        },
        auth: {
          freeLimit: FREE_LIMIT,
          adminUsername: ADMIN_USERNAME
        }
      });
      return;
    }

    if (req.method === "GET") {
      serveStatic(req, res, pathname);
      return;
    }

    res.writeHead(405);
    res.end("Method Not Allowed");
  } catch (err) {
    console.error("Server error:", err);
    sendJson(res, 500, { error: err.message || "Internal Server Error" });
  }
});

server.listen(PORT, () => {
  console.log(`极速预测（马前刻）已启动: http://127.0.0.1:${PORT}`);
  console.log(`DeepSeek: ${runtimeConfig.baseUrl} | model=${runtimeConfig.model} | key=${runtimeConfig.apiKey ? "已配置" : "未配置"}`);
  console.log(`Auth: freeLimit=${FREE_LIMIT}, admin=${ADMIN_USERNAME}`);
});
