#!/usr/bin/env python3
import os

app_file = "/Users/simon/Desktop/yuji-suce-app/public/app.js"

with open(app_file, 'r', encoding='utf-8') as f:
    content = f.read()

old_predict_handler = '''predictForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  const question = questionInput.value.trim();
  if (!question) return;

  submitBtn.disabled = true;
  submitBtn.textContent = "判断中...";
  resultBox.hidden = false;
  termsDisplay.innerHTML = "";
  resultText.classList.remove("error");
  resultText.textContent = "正在为你推演，请稍候...";
  resultMeta.textContent = "";

  try {
    const data = await api("/api/predict", {
      method: "POST",
      body: JSON.stringify({ question })
    });

    const terms = data.meta?.terms || [];
    const termMetas = data.meta?.termMetas || [];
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

    resultText.textContent = data.result || "暂无结果";
    resultMeta.textContent = `模型：${data.meta?.model || "未知"} | 公历：${data.meta?.gregorianTime || "-"} | 农历：${data.meta?.lunar || "-"} | ${data.meta?.shiChen || ""}`;

    if (currentUser) {
      currentUser.usage = data.usage;
      updateUsage(currentUser.usage);
    }
    await refreshHistory();
    toast("预测完成", "success");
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
});'''

new_predict_handler = '''predictForm.addEventListener("submit", async (e) => {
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
      const lines = buffer.split("\\n");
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
});'''

content = content.replace(old_predict_handler, new_predict_handler)

with open(app_file, 'w', encoding='utf-8') as f:
    f.write(content)

print("Successfully modified app.js")
