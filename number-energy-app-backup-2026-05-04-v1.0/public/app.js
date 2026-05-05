const API_BASE = "http://127.0.0.1:8899/api";

let currentQuestion = "综合运势";

document.addEventListener("DOMContentLoaded", () => {
    initEventListeners();
    updatePhoneDisplay();
});

function initEventListeners() {
    const phoneInput = document.getElementById("phoneNumber");
    const analyzeBtn = document.getElementById("analyzeBtn");
    const questionBtns = document.querySelectorAll(".question-btn");
    const customQuestionInput = document.getElementById("customQuestion");

    phoneInput.addEventListener("input", (e) => {
        e.target.value = e.target.value.replace(/\D/g, "").slice(0, 11);
        updatePhoneDisplay();
    });

    analyzeBtn.addEventListener("click", handleAnalyze);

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
        
        const scoreClass = item.scoreChange > 0 ? "score-positive" : item.scoreChange < 0 ? "score-negative" : "";
        const scoreText = item.scoreChange > 0 ? `+${item.scoreChange}` : item.scoreChange.toString();
        
        row.innerHTML = `
            <td>第${index + 1}阶段</td>
            <td><strong>${item.pair}</strong></td>
            <td>${item.star ? item.star.name : "无"}</td>
            <td>${item.star ? `<span class="${item.star.type === "吉星" ? "score-positive" : "score-negative"}">${item.star.type}</span>` : "-"}</td>
            <td>${item.star ? item.star.level : "-"}</td>
            <td>${item.ageRange9}</td>
            <td class="${scoreClass}">${scoreText}</td>
        `;
        
        analysisBody.appendChild(row);
    });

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
            <div class="label">含0位置</div>
            <div class="value">${result.zeroPositions.length > 0 ? result.zeroPositions.join(", ") : "无"}</div>
        </div>
        <div class="summary-item">
            <div class="label">尾数</div>
            <div class="value">${result.phoneNumber[10]}</div>
        </div>
    `;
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
