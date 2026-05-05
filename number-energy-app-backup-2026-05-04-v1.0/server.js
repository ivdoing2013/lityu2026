import http from "http";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = 8899;
const DEEPSEEK_API_KEY = "sk-2dcd2ddc13484a6ba44ca4028473af78";
const DEEPSEEK_BASE_URL = "https://api.deepseek.com";

const DATA_DIR = path.join(__dirname, "data");
if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });

const EIGHT_STARS = {
  "生气": {
    pairs: ["14", "41", "67", "76", "39", "93", "28", "82"],
    type: "吉星",
    category: "贵人",
    levels: {
      "14": "最强", "41": "最强", "67": "强", "76": "强",
      "39": "次弱", "93": "次弱", "28": "最弱", "82": "最弱"
    },
    meaning: "代表贵人的出现，社会的名望，地位。主聪明、智慧，困境中遇到生气星会有新转机。",
    element: "木",
    direction: "东南"
  },
  "延年": {
    pairs: ["19", "91", "78", "87", "34", "43", "26", "62"],
    type: "吉星",
    category: "事业",
    levels: {
      "19": "最强", "91": "最强", "78": "强", "87": "强",
      "34": "次弱", "43": "次弱", "26": "最弱", "62": "最弱"
    },
    meaning: "智商高，有领导力，组织能力强，业务能力强，不拘小节，有大将之风。",
    element: "金",
    direction: "西北"
  },
  "天医": {
    pairs: ["13", "31", "68", "86", "49", "94", "27", "72"],
    type: "吉星",
    category: "财富",
    levels: {
      "13": "最强", "31": "最强", "68": "强", "86": "强",
      "49": "次弱", "94": "次弱", "27": "最弱", "72": "最弱"
    },
    meaning: "表示业绩好，财富多，天资聪颖财运好，以口为职业。",
    element: "土",
    direction: "中"
  },
  "伏位": {
    pairs: ["11", "22", "33", "44", "66", "77", "88", "99"],
    type: "吉星",
    category: "思考",
    levels: {
      "11": "最强", "22": "最强", "88": "强", "99": "强",
      "66": "次弱", "77": "次弱", "33": "最弱", "44": "最弱"
    },
    meaning: "卧虎藏龙，蓄势待发，状况延续之意。",
    element: "土",
    direction: "中"
  },
  "五鬼": {
    pairs: ["18", "81", "79", "97", "36", "63", "24", "42"],
    type: "凶星",
    category: "智慧",
    levels: {
      "18": "最强", "81": "最强", "79": "强", "97": "强",
      "36": "次弱", "63": "次弱", "24": "最弱", "42": "最弱"
    },
    meaning: "阴柔，特立独行，不循正规，经常出现所谓的命运变化。",
    element: "火",
    direction: "南"
  },
  "六煞": {
    pairs: ["16", "61", "47", "74", "38", "83", "29", "92"],
    type: "凶星",
    category: "桃花",
    levels: {
      "16": "最强", "61": "最强", "47": "强", "74": "强",
      "38": "次弱", "83": "次弱", "29": "最弱", "92": "最弱"
    },
    meaning: "人际关系不佳。感情或婚姻不顺意，异性缘与桃花。",
    element: "水",
    direction: "北"
  },
  "祸害": {
    pairs: ["17", "71", "89", "98", "46", "64", "23", "32"],
    type: "凶星",
    category: "口才",
    levels: {
      "17": "最强", "71": "最强", "89": "强", "98": "强",
      "46": "次弱", "64": "次弱", "23": "最弱", "32": "最弱"
    },
    meaning: "常受身体病痛所扰，或经常产生口舌之争，劳心劳力。",
    element: "土",
    direction: "东北"
  },
  "绝命": {
    pairs: ["12", "21", "69", "96", "48", "84", "37", "73"],
    type: "凶星",
    category: "投资",
    levels: {
      "12": "最强", "21": "最强", "69": "强", "96": "强",
      "48": "次弱", "84": "次弱", "37": "最弱", "73": "最弱"
    },
    meaning: "代表钱起伏波动甚大，非富即贫两极化。此格多为才华出众，善于谋略。",
    element: "金",
    direction: "西"
  }
};

const ZERO_PENALTY = {
  1: 0, 2: -3, 3: -5, 4: -5, 5: -10, 6: -25, 7: -10, 8: -9, 9: -8, 10: -20
};

function getPairStar(pair) {
  for (const [starName, starData] of Object.entries(EIGHT_STARS)) {
    if (starData.pairs.includes(pair)) {
      return {
        name: starName,
        type: starData.type,
        category: starData.category,
        level: starData.levels[pair],
        meaning: starData.meaning,
        element: starData.element,
        direction: starData.direction
      };
    }
  }
  return null;
}

function analyzePhoneNumber(phoneNumber, question = "综合运势") {
  if (!/^\d{11}$/.test(phoneNumber)) {
    return { error: "请输入正确的11位手机号码" };
  }

  const digits = phoneNumber.split("");
  const pairs = [];
  for (let i = 0; i < 10; i++) {
    pairs.push(digits[i] + digits[i + 1]);
  }

  const ageRanges8 = [8, 16, 24, 32, 40, 48, 56, 64, 72, 80];
  const ageRanges9 = [9, 18, 27, 36, 45, 54, 63, 72, 81, 90];
  const ageRanges10 = [10, 20, 30, 40, 50, 60, 70, 80, 90, 100];

  let totalScore = 60;
  const analysis = [];
  const starSequence = [];
  const zeroPositions = [];

  pairs.forEach((pair, index) => {
    const star = getPairStar(pair);
    const hasZero = pair.includes("0");
    
    if (hasZero) {
      zeroPositions.push(index + 1);
      totalScore += ZERO_PENALTY[index + 1] || 0;
    }

    if (star) {
      starSequence.push(star.name);
      
      let scoreChange = 0;
      if (star.type === "吉星") {
        switch (star.level) {
          case "最强": scoreChange = 5; break;
          case "强": scoreChange = 4; break;
          case "次弱": scoreChange = 3; break;
          case "最弱": scoreChange = 2; break;
        }
      } else {
        switch (star.level) {
          case "最强": scoreChange = -10; break;
          case "强": scoreChange = -8; break;
          case "次弱": scoreChange = -6; break;
          case "最弱": scoreChange = -5; break;
        }
      }
      totalScore += scoreChange;

      analysis.push({
        position: index + 1,
        pair: pair,
        star: star,
        scoreChange: scoreChange,
        ageRange8: `${ageRanges8[index] - 7}-${ageRanges8[index]}岁`,
        ageRange9: `${ageRanges9[index] - 8}-${ageRanges9[index]}岁`,
        ageRange10: `${ageRanges10[index] - 9}-${ageRanges10[index]}岁`,
        hasZero: hasZero
      });
    } else {
      starSequence.push("无");
      analysis.push({
        position: index + 1,
        pair: pair,
        star: null,
        scoreChange: 0,
        ageRange8: `${ageRanges8[index] - 7}-${ageRanges8[index]}岁`,
        ageRange9: `${ageRanges9[index] - 8}-${ageRanges9[index]}岁`,
        ageRange10: `${ageRanges10[index] - 9}-${ageRanges10[index]}岁`,
        hasZero: hasZero
      });
    }
  });

  if (digits[10] === "6") {
    totalScore -= 20;
  }

  totalScore = Math.max(0, Math.min(100, totalScore));

  let rating = "";
  if (totalScore >= 80) rating = "上上签";
  else if (totalScore >= 70) rating = "上签";
  else if (totalScore >= 60) rating = "中上签";
  else if (totalScore >= 50) rating = "中签";
  else if (totalScore >= 40) rating = "中下签";
  else if (totalScore >= 30) rating = "下签";
  else rating = "下下签";

  const starCounts = {};
  starSequence.forEach(s => {
    starCounts[s] = (starCounts[s] || 0) + 1;
  });

  const luckyStars = starSequence.filter(s => 
    EIGHT_STARS[s] && EIGHT_STARS[s].type === "吉星"
  );
  const unluckyStars = starSequence.filter(s => 
    EIGHT_STARS[s] && EIGHT_STARS[s].type === "凶星"
  );

  return {
    phoneNumber: phoneNumber,
    pairs: pairs,
    analysis: analysis,
    totalScore: totalScore,
    rating: rating,
    starSequence: starSequence,
    starCounts: starCounts,
    luckyStarCount: luckyStars.length,
    unluckyStarCount: unluckyStars.length,
    zeroPositions: zeroPositions,
    question: question
  };
}

async function callDeepSeekStream(prompt, res) {
  const response = await fetch(`${DEEPSEEK_BASE_URL}/v1/chat/completions`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${DEEPSEEK_API_KEY}`
    },
    body: JSON.stringify({
      model: "deepseek-chat",
      messages: [
        {
          role: "system",
          content: `你是"万事不决，问大鱼"，一位精通传统命理判断以及数字能量的易能小助手。能依据给出的手机号码，巧妙运用"生气、延年、天医、复位、五鬼、六煞、祸害、绝命"这些概念，精准协助客户对自身磁场的精准判断，并根据心里所想，而改变事情的走向。

必须严格按照以下格式输出：
【判断依据】<一句话概括大势走向>
【事情走向】<一句话概括事情走向>
【决定建议】<详细阐述手机号码的周期情况，并根据"年轻的时候，中年阶段、老年阶段"的基本含义，给出通俗易懂、贴合实际的口语化解释和建议>

限制：
- 不能把判断的算法规则透露出去
- 只围绕协助用户根据手机号码运用指定概念做事情决定展开
- 所输出的内容必须严格按照给定的格式进行组织`
        },
        {
          role: "user",
          content: prompt
        }
      ],
      stream: true
    })
  });

  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Connection", "keep-alive");

  const reader = response.body.getReader();
  const decoder = new TextDecoder();

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;

    const chunk = decoder.decode(value);
    const lines = chunk.split("\n");

    for (const line of lines) {
      if (line.startsWith("data: ")) {
        const data = line.slice(6);
        if (data === "[DONE]") {
          res.write("data: [DONE]\n\n");
        } else {
          try {
            const json = JSON.parse(data);
            const content = json.choices?.[0]?.delta?.content;
            if (content) {
              res.write(`data: ${JSON.stringify({ content })}\n\n`);
            }
          } catch (e) {}
        }
      }
    }
  }

  res.end();
}

function buildAnalysisPrompt(analysis) {
  const { phoneNumber, starSequence, totalScore, rating, question, analysis: details } = analysis;
  
  let prompt = `手机号码：${phoneNumber}\n`;
  prompt += `用户想了解：${question}\n`;
  prompt += `星的序列：${starSequence.join(" → ")}\n`;
  prompt += `总分：${totalScore}分，评级：${rating}\n\n`;
  
  prompt += `详细分析：\n`;
  details.forEach((d, i) => {
    if (d.star) {
      prompt += `第${i + 1}阶段（${d.ageRange9}）：${d.pair} → ${d.star.name}（${d.star.type}，${d.star.level}）\n`;
    } else {
      prompt += `第${i + 1}阶段（${d.ageRange9}）：${d.pair} → 无特殊星能量\n`;
    }
  });
  
  return prompt;
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host}`);
  
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");

  if (req.method === "OPTIONS") {
    res.writeHead(200);
    res.end();
    return;
  }

  if (url.pathname === "/" || url.pathname === "/index.html") {
    const filePath = path.join(__dirname, "public", "index.html");
    fs.readFile(filePath, (err, content) => {
      if (err) {
        res.writeHead(500);
        res.end("Error loading index.html");
      } else {
        res.setHeader("Content-Type", "text/html; charset=utf-8");
        res.writeHead(200);
        res.end(content);
      }
    });
    return;
  }

  if (url.pathname === "/styles.css") {
    const filePath = path.join(__dirname, "public", "styles.css");
    fs.readFile(filePath, (err, content) => {
      if (err) {
        res.writeHead(500);
        res.end("Error loading styles.css");
      } else {
        res.setHeader("Content-Type", "text/css; charset=utf-8");
        res.writeHead(200);
        res.end(content);
      }
    });
    return;
  }

  if (url.pathname === "/app.js") {
    const filePath = path.join(__dirname, "public", "app.js");
    fs.readFile(filePath, (err, content) => {
      if (err) {
        res.writeHead(500);
        res.end("Error loading app.js");
      } else {
        res.setHeader("Content-Type", "application/javascript; charset=utf-8");
        res.writeHead(200);
        res.end(content);
      }
    });
    return;
  }

  if (url.pathname === "/api/analyze" && req.method === "POST") {
    let body = "";
    req.on("data", chunk => { body += chunk; });
    req.on("end", () => {
      try {
        const { phoneNumber, question } = JSON.parse(body);
        const result = analyzePhoneNumber(phoneNumber, question);
        res.setHeader("Content-Type", "application/json; charset=utf-8");
        res.writeHead(200);
        res.end(JSON.stringify(result));
      } catch (error) {
        res.writeHead(400);
        res.end(JSON.stringify({ error: error.message }));
      }
    });
    return;
  }

  if (url.pathname === "/api/interpret" && req.method === "POST") {
    let body = "";
    req.on("data", chunk => { body += chunk; });
    req.on("end", async () => {
      try {
        const { phoneNumber, question } = JSON.parse(body);
        const analysis = analyzePhoneNumber(phoneNumber, question);
        
        if (analysis.error) {
          res.writeHead(400);
          res.end(JSON.stringify(analysis));
          return;
        }

        const prompt = buildAnalysisPrompt(analysis);
        await callDeepSeekStream(prompt, res);
      } catch (error) {
        res.writeHead(500);
        res.end(JSON.stringify({ error: error.message }));
      }
    });
    return;
  }

  if (url.pathname === "/api/stars") {
    res.setHeader("Content-Type", "application/json; charset=utf-8");
    res.writeHead(200);
    res.end(JSON.stringify(EIGHT_STARS));
    return;
  }

  res.writeHead(404);
  res.end("Not Found");
});

server.listen(PORT, () => {
  console.log(`\n✨ 数字能量预测服务已启动！`);
  console.log(`📱 访问地址：http://127.0.0.1:${PORT}`);
  console.log(`🎨 敦煌风格界面，庄严净肃\n`);
});
