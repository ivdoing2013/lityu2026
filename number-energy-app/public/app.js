function goToYujiSuce() {
    // 直接跳转到马前课应用的 8790 端口，最可靠！
    window.location.href = "http://" + window.location.hostname + ":8790/";
}

const API_BASE = "/api";

let currentQuestion = "综合运势";
let currentPurpose = "综合";
let history = [];

document.addEventListener("DOMContentLoaded", () => {
    loadHistory();
    initEventListeners();
    updatePhoneDisplay();
    
    const savedPhoneNumber = localStorage.getItem("pastLifePhoneNumber");
    if (savedPhoneNumber && savedPhoneNumber.length === 11) {
        const phoneInput = document.getElementById("phoneNumber");
        phoneInput.value = savedPhoneNumber;
        updatePhoneDisplay();
        localStorage.removeItem("pastLifePhoneNumber");
    }
});

function loadHistory() {
    const saved = localStorage.getItem("phoneHistory");
    if (saved) {
        history = JSON.parse(saved);
        displayHistory();
    }
}

function saveHistory() {
    localStorage.setItem("phoneHistory", JSON.stringify(history));
    displayHistory();
}

function displayHistory() {
    const historySection = document.getElementById("historySection");
    const historyList = document.getElementById("historyList");

    if (history.length === 0) {
        historySection.style.display = "none";
        return;
    }

    historySection.style.display = "block";
    historyList.innerHTML = "";

    history.slice().reverse().forEach((item, index) => {
        const historyItem = document.createElement("div");
        historyItem.className = "history-item";
        historyItem.innerHTML = `
            <div class="history-phone">${item.phoneNumber}</div>
            <div class="history-meta">
                <span class="history-score">${item.score}分</span>
                <span class="history-rating">${item.rating}</span>
                <span class="history-time">${item.time}</span>
            </div>
        `;
        historyItem.onclick = () => selectHistoryItem(item.phoneNumber);
        historyList.appendChild(historyItem);
    });
}

function selectHistoryItem(phoneNumber) {
    const phoneInput = document.getElementById("phoneNumber");
    phoneInput.value = phoneNumber;
    updatePhoneDisplay();
    window.scrollTo({ top: 0, behavior: "smooth" });
}

function initEventListeners() {
    const phoneInput = document.getElementById("phoneNumber");
    const analyzeBtn = document.getElementById("analyzeBtn");
    const clearBtn = document.getElementById("clearBtn");
    const pastLifeBtn = document.getElementById("pastLifeBtn");
    const clearHistoryBtn = document.getElementById("clearHistoryBtn");
    const questionBtns = document.querySelectorAll(".question-btn");
    const customQuestionInput = document.getElementById("customQuestion");

    phoneInput.addEventListener("input", (e) => {
        e.target.value = e.target.value.replace(/\D/g, "").slice(0, 11);
        updatePhoneDisplay();
    });

    analyzeBtn.addEventListener("click", handleAnalyze);
    
    clearBtn.addEventListener("click", () => {
        phoneInput.value = "";
        updatePhoneDisplay();
        document.getElementById("resultSection").style.display = "none";
        document.getElementById("generatedSection").style.display = "none";
    });

    clearHistoryBtn.addEventListener("click", () => {
        if (confirm("确定要清空所有历史记录吗？")) {
            history = [];
            saveHistory();
        }
    });

    pastLifeBtn.addEventListener("click", () => {
        const phoneInput = document.getElementById("phoneNumber");
        const phoneNumber = phoneInput.value;
        
        if (phoneNumber.length === 11) {
            localStorage.setItem("pastLifePhoneNumber", phoneNumber);
        }
        
        window.location.href = "past-life.html";
    });

    questionBtns.forEach(btn => {
        btn.addEventListener("click", () => {
            questionBtns.forEach(b => b.classList.remove("active"));
            btn.classList.add("active");
            currentQuestion = btn.dataset.question;
            customQuestionInput.value = "";
        });
    });

    customQuestionInput.addEventListener("input", (e) => {
        if (e.target.value) {
            questionBtns.forEach(b => b.classList.remove("active"));
            currentQuestion = e.target.value;
        } else {
            questionBtns[0].classList.add("active");
            currentQuestion = "综合运势";
        }
    });

    questionBtns[0].classList.add("active");

    const generateBtn = document.getElementById("generateBtn");
    const purposeBtns = document.querySelectorAll(".purpose-btn");
    const prefixInput = document.getElementById("prefixInput");

    generateBtn.addEventListener("click", handleGenerate);

    purposeBtns.forEach(btn => {
        btn.addEventListener("click", () => {
            purposeBtns.forEach(b => b.classList.remove("active"));
            btn.classList.add("active");
            currentPurpose = btn.dataset.purpose;
        });
    });

    prefixInput.addEventListener("input", (e) => {
        e.target.value = e.target.value.replace(/\D/g, "");
    });
}

function updatePhoneDisplay() {
    const phoneInput = document.getElementById("phoneNumber");
    const phoneDisplay = document.getElementById("phoneDisplay");
    const value = phoneInput.value;

    phoneDisplay.innerHTML = "";

    for (let i = 0; i < 11; i++) {
        const digit = document.createElement("div");
        digit.className = "phone-digit";
        digit.textContent = value[i] || "";
        phoneDisplay.appendChild(digit);
    }
}

async function handleAnalyze() {
    const phoneInput = document.getElementById("phoneNumber");
    const phoneNumber = phoneInput.value;

    if (phoneNumber.length !== 11) {
        alert("请输入正确的11位手机号码");
        return;
    }

    const analyzeBtn = document.getElementById("analyzeBtn");
    analyzeBtn.disabled = true;
    analyzeBtn.innerHTML = '<span class="btn-text">解析中...</span><span class="btn-icon">⏳</span>';

    try {
        const analyzeResponse = await fetch(`${API_BASE}/analyze`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ phoneNumber, question: currentQuestion })
        });

        const analysisResult = await analyzeResponse.json();

        if (analysisResult.error) {
            alert(analysisResult.error);
            return;
        }

        displayAnalysis(analysisResult);

        const existingIndex = history.findIndex(h => h.phoneNumber === phoneNumber);
        if (existingIndex === -1) {
            history.push({
                phoneNumber: phoneNumber,
                score: analysisResult.totalScore,
                rating: analysisResult.rating,
                time: new Date().toLocaleString("zh-CN", {
                    month: "2-digit",
                    day: "2-digit",
                    hour: "2-digit",
                    minute: "2-digit"
                })
            });
            if (history.length > 20) {
                history = history.slice(-20);
            }
            saveHistory();
        }

        const resultSection = document.getElementById("resultSection");
        resultSection.style.display = "block";
        resultSection.scrollIntoView({ behavior: "smooth" });

        await streamInterpretation(phoneNumber, currentQuestion);

    } catch (error) {
        console.error("分析失败:", error);
        alert("分析失败，请稍后重试");
    } finally {
        analyzeBtn.disabled = false;
        analyzeBtn.innerHTML = '<span class="btn-text">开始解析</span><span class="btn-icon">✨</span>';
    }
}

function displayAnalysis(result) {
    const scoreValue = document.getElementById("scoreValue");
    const ratingBadge = document.getElementById("ratingBadge");
    const starSequence = document.getElementById("starSequence");
    const analysisBody = document.getElementById("analysisBody");
    const starSummary = document.getElementById("starSummary");

    scoreValue.textContent = result.totalScore;
    ratingBadge.textContent = result.rating;

    const scoreCircle = document.querySelector(".score-circle");
    const scorePercent = result.totalScore / 100;
    scoreCircle.style.background = `conic-gradient(var(--dunhuang-gold) ${scorePercent * 360}deg, transparent ${scorePercent * 360}deg)`;

    starSequence.innerHTML = "";
    result.starSequence.forEach((star, index) => {
        const starItem = document.createElement("span");
        starItem.className = "star-item";

        if (star === "无") {
            starItem.classList.add("neutral");
            starItem.textContent = `${result.pairs[index]}(无)`;
        } else if (["生气", "延年", "天医", "伏位"].includes(star)) {
            starItem.classList.add("lucky");
            starItem.textContent = star;
        } else {
            starItem.classList.add("unlucky");
            starItem.textContent = star;
        }

        starSequence.appendChild(starItem);
    });

    analysisBody.innerHTML = "";
    result.analysis.forEach((item, index) => {
        const row = document.createElement("tr");

        let scoreClass = item.scoreChange > 0 ? "score-positive" : item.scoreChange < 0 ? "score-negative" : "";
        let scoreText = item.scoreChange > 0 ? `+${item.scoreChange}` : item.scoreChange.toString();

        let energyInfo = "";
        if (item.enhancedEnergy > 0) {
            energyInfo = `<br><small style="color: var(--dunhuang-gold);">能量:${item.enhancedEnergy}</small>`;
            if (item.enhancement && item.enhancement.type === "5的加强") {
                energyInfo += `<br><small style="color: var(--dunhuang-gold);">✨${item.enhancement.type}</small>`;
            }
        }

        row.innerHTML = `
            <td>第${index + 1}阶段</td>
            <td><strong>${item.pair}</strong></td>
            <td>${item.star ? item.star.name : "无"}</td>
            <td>${item.star ? `<span class="${item.star.type === "吉星" ? "score-positive" : "score-negative"}">${item.star.type}</span>` : "-"}</td>
            <td>${item.star ? item.star.level : "-"}${energyInfo}</td>
            <td>${item.ageRange9}</td>
            <td class="${scoreClass}">${scoreText}</td>
        `;

        analysisBody.appendChild(row);
    });

    let zeroInfo = "无";
    if (result.zeroCount > 0) { zeroInfo = `${result.zeroCount}个 (破财伤婚姻，扣${result.zeroCount * 10}分)`;
    }

    starSummary.innerHTML = `
        <div class="summary-item">
            <div class="label">吉星数量</div>
            <div class="value" style="color: var(--lucky-star)">${result.luckyStarCount}</div>
        </div>
        <div class="summary-item">
            <div class="label">凶星数量</div>
            <div class="value" style="color: var(--unlucky-star)">${result.unluckyStarCount}</div>
        </div>
        <div class="summary-item">
            <div class="label">含0情况</div>
            <div class="value" style="color: ${result.zeroCount > 0 ? "var(--unlucky-star)" : "var(--dunhuang-gold)"}">${zeroInfo}</div>
        </div>
        <div class="summary-item">
            <div class="label">尾数</div>
            <div class="value">${result.phoneNumber[10]}</div>
        </div>
    `;

    displayStructureAnalysis(result);
}

function displayStructureAnalysis(result) {
    const structureSection = document.getElementById("structureSection");
    if (!structureSection) return;

    const structureContainer = document.getElementById("structureContainer");
    const structureRating = document.getElementById("structureRating");

    if (result.structureAnalysis && result.structureAnalysis.structures.length > 0) {
        structureSection.style.display = "block";
        structureRating.textContent = `结构评级：${result.structureRating}（+${result.totalStructureBonus}分）`;
        structureRating.className = `structure-rating rating-${result.structureRating}`;

        structureContainer.innerHTML = "";
        result.structureAnalysis.structures.forEach(struct => {
            const structCard = document.createElement("div");
            structCard.className = "structure-card";
            structCard.innerHTML = `
                <div class="structure-type">${struct.type}</div>
                <div class="structure-value">${struct.value}</div>
                <div class="structure-desc">${struct.description}</div>
            `;
            structureContainer.appendChild(structCard);
        });
    } else {
        structureSection.style.display = "block";
        structureRating.textContent = "结构评级：差（无吉祥结构）";
        structureRating.className = "structure-rating rating-差";
        structureContainer.innerHTML = '<div style="color: rgba(245, 230, 211, 0.6); text-align: center; padding: 20px;">暂无明显吉祥结构</div>';
    }
}

async function streamInterpretation(phoneNumber, question) {
    const interpretContent = document.getElementById("interpretContent");
    interpretContent.innerHTML = '<div class="loading"><div class="loading-spinner"></div><p>正在为您解读...</p></div>';

    try {
        const response = await fetch(`${API_BASE}/interpret`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ phoneNumber, question })
        });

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

async function handleGenerate() {
    const prefixInput = document.getElementById("prefixInput");
    const countSelect = document.getElementById("countSelect");
    const generateBtn = document.getElementById("generateBtn");

    const prefix = prefixInput.value || "139"; // 当用户没有输入时，默认用 139
    const count = parseInt(countSelect.value);

    generateBtn.disabled = true;
    generateBtn.innerHTML = '<span class="btn-text">生成中...</span><span class="btn-icon">⏳</span>';

    try {
        const response = await fetch(`${API_BASE}/generate`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ prefix, purpose: currentPurpose, count })
        });

        const result = await response.json();

        if (result.error) {
            alert(result.error);
            return;
        }

        displayGeneratedNumbers(result);

        const generatedSection = document.getElementById("generatedSection");
        generatedSection.style.display = "block";
        generatedSection.scrollIntoView({ behavior: "smooth" });

    } catch (error) {
        console.error("生成失败:", error);
        alert("生成失败，请稍后重试");
    } finally {
        generateBtn.disabled = false;
        generateBtn.innerHTML = '<span class="btn-text">生成吉利号码</span><span class="btn-icon">🎯</span>';
    }
}

function displayGeneratedNumbers(result) {
    const generatedInfo = document.getElementById("generatedInfo");
    const numbersGrid = document.getElementById("numbersGrid");

    generatedInfo.innerHTML = `
        为您生成了 <strong>${result.count}</strong> 个吉利号码
        ${result.prefix ? `（前缀：${result.prefix}）` : ""}
        | 用途：<strong>${result.purpose}</strong>
        ${result.description ? `<br><small style="color: var(--dunhuang-gold);">${result.description}</small>` : ""}
    `;

    numbersGrid.innerHTML = "";

    result.numbers.forEach((item, index) => {
        const card = document.createElement("div");
        card.className = "number-card";
        card.onclick = () => selectNumber(item.phoneNumber);

        const ratingClass = item.structureRating === "优" ? "rating-excellent" :
            item.structureRating === "良" ? "rating-good" :
            item.structureRating === "中" ? "rating-normal" : "rating-poor";

        const starsHtml = item.starSequence.slice(0, 5).map(star => {
            if (star === "无") {
                return `<span class="mini-star neutral">无</span>`;
            } else if (["生气", "延年", "天医", "伏位"].includes(star)) {
                return `<span class="mini-star lucky">${star}</span>`;
            } else {
                return `<span class="mini-star unlucky">${star}</span>`;
            }
        }).join("");

        card.innerHTML = `
            <div class="phone-number">${item.phoneNumber}</div>
            <div class="phone-meta">
                <span class="score">${item.score}分</span>
                <span class="rating">${item.rating}</span>
                <span class="structure-badge ${ratingClass}">${item.structureRating}</span>
            </div>
            <div class="star-preview">${starsHtml}</div>
            <div class="structure-info">
                <span style="color: var(--dunhuang-gold);">${item.structureDesc || "无吉祥结构"}</span>
            </div>
            <div style="font-size: 0.85rem; color: rgba(245, 230, 211, 0.6); margin-top: 8px;">
                吉星 ${item.luckyStarCount} | 凶星 ${item.unluckyStarCount}
            </div>
        `;

        numbersGrid.appendChild(card);
    });
}

function selectNumber(phoneNumber) {
    const phoneInput = document.getElementById("phoneNumber");
    phoneInput.value = phoneNumber;
    updatePhoneDisplay();

    window.scrollTo({ top: 0, behavior: "smooth" });

    setTimeout(() => {
        document.getElementById("analyzeBtn").click();
    }, 500);
}
