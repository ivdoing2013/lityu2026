#!/usr/bin/env python3
import os

server_file = "/Users/simon/Desktop/yuji-suce-app/server.js"

with open(server_file, 'r', encoding='utf-8') as f:
    content = f.read()

new_stream_function = '''
async function callDeepSeekStream(question, seed, onChunk) {
  if (!runtimeConfig.apiKey) {
    const text = "【判断依据】当前环境缺少大模型连接配置，先补齐后再给出精修判断。\\n【事情走向】基础判断已可完成，但润色与细化建议暂不可用。\\n【决定建议】前期先完成模型接入配置；中期复测同一问题并记录结果一致性；后期再据连续结果做最终决策。";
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
  ].join("\\n");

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
    const lines = buffer.split("\\n");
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
'''

insert_pos = content.find('function sendJson(res, status, obj)')
if insert_pos != -1:
    content = content[:insert_pos] + new_stream_function + '\n\n' + content[insert_pos:]
else:
    print("Error: Could not find insertion point")
    exit(1)

stream_endpoint = '''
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
        res.write(`data: ${JSON.stringify({ type: "error", error: err.message || "服务异常" })}\\n\\n`);
        res.end();
      }
      return;
    }

'''

insert_pos = content.find('if (req.method === "POST" && pathname === "/api/predict") {')
if insert_pos != -1:
    content = content[:insert_pos] + stream_endpoint + content[insert_pos:]
else:
    print("Error: Could not find /api/predict endpoint")
    exit(1)

with open(server_file, 'w', encoding='utf-8') as f:
    f.write(content)

print("Successfully modified server.js")
