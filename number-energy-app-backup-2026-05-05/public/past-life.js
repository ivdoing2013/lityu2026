const API_BASE = "http://127.0.0.1:8899";

let currentUser = null;
let isLoggedIn = false;

document.addEventListener("DOMContentLoaded", async () => {
    await checkLoginStatus();
    initEventListeners();
    updatePhoneDisplay();
    
    const savedPhoneNumber = localStorage.getItem("pastLifePhoneNumber");
    if (savedPhoneNumber && savedPhoneNumber.length === 11) {
        const phoneInput = document.getElementById("pastLifePhoneNumber");
        phoneInput.value = savedPhoneNumber;
        updatePhoneDisplay();
    }
});

async function checkLoginStatus() {
    try {
        const response = await fetch("/auth/me", {
            credentials: "include"
        });
        const data = await response.json();
        
        if (data.loggedIn) {
            currentUser = data.username;
            isLoggedIn = true;
            updateLoginUI();
        } else {
            showLoginRequired();
        }
    } catch (error) {
        console.error("检查登录状态失败:", error);
        showLoginRequired();
    }
}

function updateLoginUI() {
    const loginNotice = document.getElementById("loginNotice");
    if (loginNotice) {
        loginNotice.innerHTML = `欢迎，<strong>${currentUser}</strong>`;
        loginNotice.className = "login-notice logged-in";
    }
}

function showLoginRequired() {
    const loginNotice = document.getElementById("loginNotice");
    if (loginNotice) {
        loginNotice.innerHTML = `此功能需要 <a href="login.html">登录</a> 后使用`;
        loginNotice.className = "login-notice";
    }
    
    const analyzeBtn = document.getElementById("pastLifeAnalyzeBtn");
    analyzeBtn.disabled = true;
    analyzeBtn.innerHTML = '<span class="btn-text">请先登录</span><span class="btn-icon">🔒</span>';
}

function initEventListeners() {
    const phoneInput = document.getElementById("pastLifePhoneNumber");
    const analyzeBtn = document.getElementById("pastLifeAnalyzeBtn");

    phoneInput.addEventListener("input", (e) => {
        e.target.value = e.target.value.replace(/\D/g, "").slice(0, 11);
        updatePhoneDisplay();
    });

    analyzeBtn.addEventListener("click", handleAnalyze);
}

function updatePhoneDisplay() {
    const phoneInput = document.getElementById("pastLifePhoneNumber");
    const phoneDisplay = document.getElementById("pastLifePhoneDisplay");
    const value = phoneInput.value;

    phoneDisplay.innerHTML = "";

    for (let i = 0; i < 11; i++) {
        const digit = document.createElement("div");
        digit.className = "phone-digit";
        digit.textContent = value[i] || "";
        phoneDisplay.appendChild(digit);
    }
}

function convertToPastLifeNumber(phoneNumber) {
    const digits = phoneNumber.split("");
    const result = [];

    for (let i = 0; i < digits.length; i++) {
        if (i === 0) {
            result.push(digits[i]);
        } else {
            if (digits[i] === "0") {
                result.push("5");
            } else if (digits[i] === "5") {
                result.push("0");
            } else {
                result.push((10 - parseInt(digits[i])).toString());
            }
        }
    }

    return result.join("");
}

async function handleAnalyze() {
    if (!isLoggedIn) {
        alert("请先登录后再使用此功能");
        window.location.href = "login.html";
        return;
    }
    
    const phoneInput = document.getElementById("pastLifePhoneNumber");
    const phoneNumber = phoneInput.value;

    if (phoneNumber.length !== 11) {
        alert("请输入正确的11位手机号码");
        return;
    }

    const analyzeBtn = document.getElementById("pastLifeAnalyzeBtn");
    analyzeBtn.disabled = true;
    analyzeBtn.innerHTML = '<span class="btn-text">穿越中...</span><span class="btn-icon">⏳</span>';

    try {
        const pastLifeNumber = convertToPastLifeNumber(phoneNumber);
        
        displayConversion(phoneNumber, pastLifeNumber);

        const resultSection = document.getElementById("pastLifeResultSection");
        resultSection.style.display = "block";
        resultSection.scrollIntoView({ behavior: "smooth" });

        await streamPastLifeStory(phoneNumber, pastLifeNumber);

    } catch (error) {
        console.error("分析失败:", error);
        alert("分析失败，请稍后重试");
    } finally {
        analyzeBtn.disabled = false;
        analyzeBtn.innerHTML = '<span class="btn-text">查看前世</span><span class="btn-icon">🔮</span>';
    }
}

function displayConversion(originalNumber, pastLifeNumber) {
    const originalPhoneEl = document.getElementById("originalPhone");
    const pastLifePhoneEl = document.getElementById("pastLifePhone");
    const scoreValue = document.getElementById("pastLifeScoreValue");
    const ratingBadge = document.getElementById("pastLifeRatingBadge");
    const starSequence = document.getElementById("pastLifeStarSequence");
    const analysisBody = document.getElementById("pastLifeAnalysisBody");
    const starSummary = document.getElementById("pastLifeStarSummary");

    originalPhoneEl.textContent = originalNumber;
    pastLifePhoneEl.textContent = pastLifeNumber;
    
    scoreValue.textContent = "--";
    ratingBadge.textContent = "解读中...";
    starSequence.innerHTML = "";
    analysisBody.innerHTML = "";
    starSummary.innerHTML = "";
    
    document.getElementById("pastLifeStructureSection").style.display = "none";
}

async function streamPastLifeStory(phoneNumber, pastLifeNumber) {
    const interpretContent = document.getElementById("pastLifeInterpretContent");
    interpretContent.innerHTML = '<div class="loading"><div class="loading-spinner"></div><p>正在穿越时空，探寻前世记忆...</p></div>';

    try {
        const response = await fetch("/api/past-life", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            credentials: "include",
            body: JSON.stringify({ phoneNumber })
        });

        if (response.status === 401) {
            const data = await response.json();
            if (data.requireLogin) {
                alert("请先登录后再使用此功能");
                window.location.href = "login.html";
                return;
            }
        }

        const reader = response.body.getReader();
        const decoder = new TextDecoder();

        interpretContent.textContent = "";

        while (true) {
            const { done, value } = await reader.read();
            if (done) break;

            const chunk = decoder.decode(value);
            const lines = chunk.split("\n");

            for (const line of lines) {
                if (line.startsWith("data: ")) {
                    const data = line.slice(6);
                    if (data === "[DONE]") {
                        return;
                    }
                    try {
                        const json = JSON.parse(data);
                        if (json.content) {
                            interpretContent.textContent += json.content;
                        }
                    } catch (e) {}
                }
            }
        }
    } catch (error) {
        console.error("解读失败:", error);
        interpretContent.textContent = "解读失败，请稍后重试";
    }
}
