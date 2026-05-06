import http from "http";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import crypto from "crypto";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = 8899;
const DEEPSEEK_API_KEY = "sk-2dcd2ddc13484a6ba44ca4028473af78";
const DEEPSEEK_BASE_URL = "https://api.deepseek.com";

const DATA_DIR = path.join(__dirname, "data");
const USERS_FILE = path.join(DATA_DIR, "users.json");
if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
if (!fs.existsSync(USERS_FILE)) fs.writeFileSync(USERS_FILE, JSON.stringify({ users: [], admins: ["admin"] }));

function readUsers() {
    try {
        return JSON.parse(fs.readFileSync(USERS_FILE, "utf8"));
    } catch {
        return { users: [], admins: ["admin"] };
    }
}

function writeUsers(data) {
    fs.writeFileSync(USERS_FILE, JSON.stringify(data, null, 2));
}

function hashPassword(password) {
    return crypto.createHash("sha256").update(password + "ivdoing_salt").digest("hex");
}

function generateToken(username) {
    return crypto.createHash("sha256").update(username + Date.now() + "ivdoing_token").digest("hex");
}

const EIGHT_STARS = {
  "生气": {
    pairs: ["14", "41", "67", "76", "39", "93", "28", "82"],
    type: "吉星",
    category: "贵人",
    baseEnergy: { "14": 13, "41": 13, "67": 10, "76": 10, "39": 7, "93": 7, "28": 4, "82": 4 },
    level: { "14": "最强", "41": "最强", "67": "强", "76": "强", "39": "次弱", "93": "次弱", "28": "最弱", "82": "最弱" },
    meaning: "代表贵人的出现，社会的名望，地位。主聪明、智慧，困境中遇到生气星会有新转机。",
    element: "木",
    direction: "东南",
    lifeMeaning: "命中注定会遇到生命中的贵人，在人生关键时刻总有贵人相助。"
  },
  "延年": {
    pairs: ["19", "91", "78", "87", "34", "43", "26", "62"],
    type: "吉星",
    category: "事业",
    baseEnergy: { "19": 13, "91": 13, "78": 10, "87": 10, "34": 7, "43": 7, "26": 4, "62": 4 },
    level: { "19": "最强", "91": "最强", "78": "强", "87": "强", "34": "次弱", "43": "次弱", "26": "最弱", "62": "最弱" },
    meaning: "智商高，有领导力，组织能力强，业务能力强，不拘小节，有大将之风。",
    element: "金",
    direction: "西北",
    lifeMeaning: "天生具备领导才能，适合担当重任，在事业上会有所成就。"
  },
  "天医": {
    pairs: ["13", "31", "68", "86", "49", "94", "27", "72"],
    type: "吉星",
    category: "财富",
    baseEnergy: { "13": 13, "31": 13, "68": 10, "86": 10, "49": 7, "94": 7, "27": 4, "72": 4 },
    level: { "13": "最强", "31": "最强", "68": "强", "86": "强", "49": "次弱", "94": "次弱", "27": "最弱", "72": "最弱" },
    meaning: "表示业绩好，财富多，天资聪颖财运好，以口为职业。",
    element: "土",
    direction: "中",
    lifeMeaning: "财运亨通，天生具备赚钱的能力，智慧与财富兼备。"
  },
  "伏位": {
    pairs: ["11", "22", "33", "44", "66", "77", "88", "99"],
    type: "吉星",
    category: "思考",
    baseEnergy: { "11": 13, "22": 13, "88": 10, "99": 10, "66": 7, "77": 7, "33": 4, "44": 4 },
    level: { "11": "最强", "22": "最强", "88": "强", "99": "强", "66": "次弱", "77": "次弱", "33": "最弱", "44": "最弱" },
    meaning: "卧虎藏龙，蓄势待发，状况延续之意。",
    element: "土",
    direction: "中",
    lifeMeaning: "深藏不露，内心深沉，懂得韬光养晦，在适当的时候会一鸣惊人。"
  },
  "五鬼": {
    pairs: ["18", "81", "79", "97", "36", "63", "24", "42"],
    type: "凶星",
    category: "智慧",
    baseEnergy: { "18": 13, "81": 13, "79": 10, "97": 10, "36": 7, "63": 7, "24": 4, "42": 4 },
    level: { "18": "最强", "81": "最强", "79": "强", "97": "强", "36": "次弱", "63": "次弱", "24": "最弱", "42": "最弱" },
    meaning: "阴柔，特立独行，不循正规，经常出现所谓的命运变化。",
    element: "火",
    direction: "南",
    lifeMeaning: "命运多舛，但也因此获得独特的智慧和洞察力，适合创新领域。",
    professions: ["IT科技", "创新行业", "艺术创作"]
  },
  "六煞": {
    pairs: ["16", "61", "47", "74", "38", "83", "29", "92"],
    type: "凶星",
    category: "桃花",
    baseEnergy: { "16": 13, "61": 13, "47": 10, "74": 10, "38": 7, "83": 7, "29": 4, "92": 4 },
    level: { "16": "最强", "61": "最强", "47": "强", "74": "强", "38": "次弱", "83": "次弱", "29": "最弱", "92": "最弱" },
    meaning: "人际关系不佳。感情或婚姻不顺意，异性缘与桃花。",
    element: "水",
    direction: "北",
    lifeMeaning: "感情路上充满波折，但正是这些经历让你更加成熟。",
    professions: ["美容美发", "餐饮服务", "娱乐行业"]
  },
  "祸害": {
    pairs: ["17", "71", "89", "98", "46", "64", "23", "32"],
    type: "凶星",
    category: "口才",
    baseEnergy: { "17": 13, "71": 13, "89": 10, "98": 10, "46": 7, "64": 7, "23": 4, "32": 4 },
    level: { "17": "最强", "71": "最强", "89": "强", "98": "强", "46": "次弱", "64": "次弱", "23": "最弱", "32": "最弱" },
    meaning: "常受身体病痛所扰，或经常产生口舌之争，劳心劳力。",
    element: "土",
    direction: "东北",
    lifeMeaning: "言语能力突出，但需注意口舌是非，适合需要沟通表达的职业。",
    professions: ["律师", "餐饮", "教育培训", "销售"]
  },
  "绝命": {
    pairs: ["12", "21", "69", "96", "48", "84", "37", "73"],
    type: "凶星",
    category: "投资",
    baseEnergy: { "12": 13, "21": 13, "69": 10, "96": 10, "48": 7, "84": 7, "37": 4, "73": 4 },
    level: { "12": "最强", "21": "最强", "69": "强", "96": "强", "48": "次弱", "84": "次弱", "37": "最弱", "73": "最弱" },
    meaning: "代表钱起伏波动甚大，非富即贫两极化。此格多为才华出众，善于谋略。",
    element: "金",
    direction: "西",
    lifeMeaning: "人生起伏大，但也因此磨练出非凡的智慧和谋略。",
    professions: ["投资理财", "金融", "创业", "高风险行业"]
  }
};

const ZERO_PENALTY = -10;

function getPairStar(pair) {
  for (const [starName, starData] of Object.entries(EIGHT_STARS)) {
    if (starData.pairs.includes(pair)) {
      return {
        name: starName,
        type: starData.type,
        category: starData.category,
        level: starData.level[pair],
        meaning: starData.meaning,
        element: starData.element,
        direction: starData.direction,
        baseEnergy: starData.baseEnergy[pair],
        professions: starData.professions || [],
        lifeMeaning: starData.lifeMeaning
      };
    }
  }
  return null;
}

function calculateEnhancedEnergy(star, prevDigit, nextDigit) {
  let enhancedEnergy = star.baseEnergy;
  let enhancement = { type: null, description: "" };
  
  if (prevDigit === "5" || nextDigit === "5") {
    if (star.baseEnergy < 13) {
      enhancedEnergy = 13;
      enhancement = { type: "5的加强", description: "能量提升至13能级" };
    }
  }
  
  if (prevDigit === "0" || nextDigit === "0") {
    enhancedEnergy = Math.floor(enhancedEnergy * 0.5);
    enhancement = { type: "0的削弱", description: "能量减半" };
  }
  
  return { enhancedEnergy, enhancement };
}

function analyzeStructure(phoneNumber, analysis) {
  const digits = phoneNumber.split("");
  const structures = [];
  const structureScore = { base: 0, bonus: 0, details: [] };
  
  const pos4 = digits[3];
  const pos5 = digits[4];
  const pos6 = digits[5];
  const centerCore = pos4 + pos5 + pos6;
  
  if (["6", "7"].includes(pos4) && ["5", "6", "7"].includes(pos5)) {
    structures.push({
      type: "贵人核心",
      position: "第4-6位",
      value: centerCore,
      description: "中间位置形成贵人核心，76+5结构稳固"
    });
    structureScore.bonus += 15;
    structureScore.details.push("贵人核心+15");
  }
  
  if (pos5 === "5") {
    const prevPair = getPairStar(digits[3] + "5");
    const nextPair = getPairStar("5" + digits[5]);
    if (prevPair && prevPair.baseEnergy < 13) {
      structures.push({
        type: "5的加强",
        position: "第5位",
        value: "5",
        description: `加强前位${prevPair.name}至13能级`
      });
      structureScore.bonus += 10;
      structureScore.details.push("5的加强+10");
    }
    if (nextPair && nextPair.baseEnergy < 13) {
      structures.push({
        type: "5的加强",
        position: "第5位",
        value: "5",
        description: `加强后位${nextPair.name}至13能级`
      });
      structureScore.bonus += 10;
      structureScore.details.push("5的加强+10");
    }
  }
  
  const wealthPattern = /13|31|68|86|49|94/g;
  const wealthMatches = phoneNumber.match(wealthPattern);
  if (wealthMatches) {
    structures.push({
      type: "财富星",
      position: "多处",
      value: wealthMatches.join(", "),
      description: "天医星出现，财富能量充足"
    });
    structureScore.bonus += wealthMatches.length * 8;
    structureScore.details.push(`财富星+${wealthMatches.length * 8}`);
  }
  
  const careerPattern = /19|91|78|87|34|43/g;
  const careerMatches = phoneNumber.match(careerPattern);
  if (careerMatches) {
    structures.push({
      type: "事业星",
      position: "多处",
      value: careerMatches.join(", "),
      description: "延年星出现，事业稳定如仓"
    });
    structureScore.bonus += careerMatches.length * 8;
    structureScore.details.push(`事业星+${careerMatches.length * 8}`);
  }
  
  const badEndPairs = analysis.slice(-3).map(a => a.star?.name).filter(n => n && EIGHT_STARS[n]?.type === "凶星");
  if (badEndPairs.length === 0) {
    structures.push({
      type: "尾星吉祥",
      position: "末尾",
      value: "无凶星",
      description: "结尾无凶星，运势平稳收尾"
    });
    structureScore.bonus += 10;
    structureScore.details.push("尾星吉祥+10");
  }
  
  const professionStar = analysis.find(a => 
    a.star && ["祸害", "六煞", "五鬼", "绝命"].includes(a.star.name)
  );
  if (professionStar) {
    const profStar = EIGHT_STARS[professionStar.star.name];
    structures.push({
      type: "职业定位",
      position: `第${professionStar.position}位`,
      value: professionStar.pair,
      description: `适合行业：${profStar.professions.join("、")}`
    });
    structureScore.bonus += 5;
    structureScore.details.push("职业定位+5");
  }
  
  let consecutiveLucky = 0;
  let maxConsecutive = 0;
  for (const item of analysis) {
    if (item.star && item.star.type === "吉星") {
      consecutiveLucky++;
      maxConsecutive = Math.max(maxConsecutive, consecutiveLucky);
    } else {
      consecutiveLucky = 0;
    }
  }
  if (maxConsecutive >= 3) {
    structures.push({
      type: "连续吉星",
      position: "多处",
      value: `${maxConsecutive}连`,
      description: `连续${maxConsecutive}个吉星，能量叠加`
    });
    structureScore.bonus += maxConsecutive * 5;
    structureScore.details.push(`连续吉星+${maxConsecutive * 5}`);
  }
  
  return {
    structures,
    structureScore,
    totalStructureBonus: structureScore.bonus
  };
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

  const ageRanges9 = [9, 18, 27, 36, 45, 54, 63, 72, 81, 90];

  let totalScore = 60;
  const analysis = [];
  const starSequence = [];
  const zeroPositions = [];

  pairs.forEach((pair, index) => {
    const star = getPairStar(pair);
    const prevDigit = index > 0 ? digits[index - 1] : null;
    const nextDigit = digits[index + 2] || null;
    const hasZero = pair.includes("0");
    
    if (hasZero) {
      zeroPositions.push(index + 1);
    }

    if (star) {
      starSequence.push(star.name);
      
      const { enhancedEnergy, enhancement } = calculateEnhancedEnergy(star, prevDigit, nextDigit);
      
      let scoreChange = 0;
      if (star.type === "吉星") {
        switch (star.level) {
          case "最强": scoreChange = enhancedEnergy >= 13 ? 8 : 5; break;
          case "强": scoreChange = enhancedEnergy >= 13 ? 6 : 4; break;
          case "次弱": scoreChange = enhancedEnergy >= 13 ? 5 : 3; break;
          case "最弱": scoreChange = enhancedEnergy >= 13 ? 4 : 2; break;
        }
      } else {
        if (star.level === "最强") {
          scoreChange = -8;
        } else if (star.level === "强") {
          scoreChange = -6;
        } else if (star.level === "次弱") {
          scoreChange = -4;
        } else {
          scoreChange = -3;
        }
      }
      
      if (enhancement.type === "5的加强") {
        scoreChange += 3;
      }
      
      totalScore += scoreChange;

      analysis.push({
        position: index + 1,
        pair: pair,
        star: star,
        enhancedEnergy: enhancedEnergy,
        enhancement: enhancement,
        scoreChange: scoreChange,
        ageRange9: `${ageRanges9[index] - 8}-${ageRanges9[index]}岁`,
        ageStart: ageRanges9[index] - 8,
        ageEnd: ageRanges9[index],
        hasZero: hasZero,
        digitPosition: {
          first: index + 1,
          second: index + 2
        }
      });
    } else {
      starSequence.push("无");
      analysis.push({
        position: index + 1,
        pair: pair,
        star: null,
        enhancedEnergy: 0,
        enhancement: null,
        scoreChange: 0,
        ageRange9: `${ageRanges9[index] - 8}-${ageRanges9[index]}岁`,
        ageStart: ageRanges9[index] - 8,
        ageEnd: ageRanges9[index],
        hasZero: hasZero,
        digitPosition: {
          first: index + 1,
          second: index + 2
        }
      });
    }
  });

  const zeroCount = digits.filter(d => d === "0").length;
  totalScore += zeroCount * ZERO_PENALTY;

  if (digits[10] === "6") {
    totalScore -= 20;
  }
  
  if (digits[10] === "5") {
    const prevStar = analysis[9]?.star;
    if (prevStar && prevStar.type === "吉星" && prevStar.baseEnergy < 13) {
      totalScore += 5;
    }
  }

  const structureAnalysis = analyzeStructure(phoneNumber, analysis);
  totalScore += structureAnalysis.totalStructureBonus;
  
  totalScore = Math.max(0, Math.min(100, totalScore));

  let rating = "";
  if (totalScore >= 85) rating = "上上签";
  else if (totalScore >= 75) rating = "上签";
  else if (totalScore >= 65) rating = "中上签";
  else if (totalScore >= 55) rating = "中签";
  else if (totalScore >= 45) rating = "中下签";
  else if (totalScore >= 35) rating = "下签";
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
  
  const structureRating = structureAnalysis.structures.length >= 4 ? "优" :
                          structureAnalysis.structures.length >= 2 ? "良" :
                          structureAnalysis.structures.length >= 1 ? "中" : "差";

  return {
    phoneNumber: phoneNumber,
    pairs: pairs,
    analysis: analysis,
    structureAnalysis: structureAnalysis,
    totalScore: totalScore,
    rating: rating,
    starSequence: starSequence,
    starCounts: starCounts,
    luckyStarCount: luckyStars.length,
    unluckyStarCount: unluckyStars.length,
    zeroPositions: zeroPositions,
    zeroCount: zeroCount,
    question: question,
    structureRating: structureRating,
    totalStructureBonus: structureAnalysis.totalStructureBonus
  };
}

function generateLuckyNumbers(prefix = "", purpose = "综合", count = 10) {
  const purposeConfigs = {
    "综合": {
      focus: ["天医", "延年", "生气"],
      secondary: ["伏位"],
      avoid: ["绝命", "五鬼"],
      structure: ["贵人核心", "财富结构", "事业仓库"],
      description: "天时地利人和兼备的综合吉利号码"
    },
    "求财": {
      focus: ["天医"],
      secondary: ["生气", "延年"],
      avoid: ["绝命", "祸害"],
      structure: ["财富结构", "五的加强"],
      description: "财富能量充沛，适合经商投资"
    },
    "事业": {
      focus: ["延年"],
      secondary: ["生气", "天医"],
      avoid: ["六煞"],
      structure: ["事业仓库", "贵人核心"],
      description: "事业能量稳固，领导力突出"
    },
    "姻缘": {
      focus: ["生气"],
      secondary: ["天医", "伏位"],
      avoid: ["六煞", "绝命"],
      structure: ["贵人核心", "连续吉星"],
      description: "人际关系和谐，姻缘桃花好"
    },
    "贵人": {
      focus: ["生气", "延年"],
      secondary: ["伏位"],
      avoid: ["绝命"],
      structure: ["贵人核心", "职业定位"],
      description: "贵人运旺盛，遇难成祥"
    },
    "智慧": {
      focus: ["伏位", "延年"],
      secondary: ["生气"],
      avoid: ["五鬼"],
      structure: ["连续吉星", "五的加强"],
      description: "思考深邃，智慧超群"
    }
  };

  const config = purposeConfigs[purpose] || purposeConfigs["综合"];
  
  const focusPairs = [];
  const secondaryPairs = [];
  
  for (const [starName, starData] of Object.entries(EIGHT_STARS)) {
    if (config.focus.includes(starName)) {
      const filteredPairs = starData.pairs.filter(pair => {
        const baseE = starData.baseEnergy[pair];
        if (baseE >= 10) return false;
        return true;
      });
      focusPairs.push(...filteredPairs);
    }
    if (config.secondary.includes(starName)) {
      secondaryPairs.push(...starData.pairs);
    }
  }

  const validPrefix = prefix.replace(/\D/g, "").slice(0, 7);
  const remainingLength = 11 - validPrefix.length;
  
  if (remainingLength < 3) {
    return { error: "前缀太长，请输入较少的数字" };
  }

  const candidates = [];
  const maxAttempts = 5000;
  let attempts = 0;

  while (candidates.length < count * 5 && attempts < maxAttempts) {
    attempts++;
    
    let number = validPrefix;
    
    if (candidates.length < count * 2) {
      const coreStructure = buildGoodStructure(config, validPrefix, remainingLength);
      if (coreStructure) {
        number = coreStructure;
      } else {
        for (let i = 0; i < remainingLength; i++) {
          number += Math.floor(Math.random() * 10);
        }
      }
    } else {
      for (let i = 0; i < remainingLength; i++) {
        number += Math.floor(Math.random() * 10);
      }
    }

    const analysis = analyzePhoneNumber(number, purpose);
    if (analysis.error) continue;

    if (analysis.unluckyStarCount > 4) continue;
    
    if (analysis.zeroPositions.length > 2) continue;
    
    if (number.endsWith("6")) continue;

    const hasFocusStar = config.focus.some(star => 
      analysis.starSequence.includes(star)
    );
    if (!hasFocusStar && candidates.length >= count) continue;

    if (analysis.structureRating === "差") continue;

    const exists = candidates.find(c => c.phoneNumber === number);
    if (exists) continue;

    candidates.push({
      phoneNumber: number,
      score: analysis.totalScore,
      rating: analysis.rating,
      starSequence: analysis.starSequence,
      luckyStarCount: analysis.luckyStarCount,
      unluckyStarCount: analysis.unluckyStarCount,
      structureRating: analysis.structureRating,
      structureCount: analysis.structureAnalysis.structures.length,
      structureDesc: analysis.structureAnalysis.structures.map(s => s.type).join("+")
    });
  }

  candidates.sort((a, b) => {
    if (a.structureRating !== b.structureRating) {
      const ratingOrder = { "优": 0, "良": 1, "中": 2, "差": 3 };
      return ratingOrder[a.structureRating] - ratingOrder[b.structureRating];
    }
    if (a.structureCount !== b.structureCount) {
      return b.structureCount - a.structureCount;
    }
    return b.score - a.score;
  });

  return {
    prefix: validPrefix,
    purpose: purpose,
    description: config.description,
    count: Math.min(count, candidates.length),
    numbers: candidates.slice(0, count)
  };
}

function buildGoodStructure(config, prefix, remainingLength) {
  if (remainingLength < 4) return null;
  
  let result = prefix || "";
  const targetLength = 11;
  const currentLength = result.length;
  const needed = targetLength - currentLength;
  
  if (needed < 6) return null;
  
  const middlePos = 3;
  
  const structures = [
    {
      name: "贵人核心",
      pattern: [7, 6],
      position: middlePos,
      energy: "最强",
      description: "中间贵人"
    },
    {
      name: "5的加强",
      pattern: [5],
      position: middlePos + 1,
      energy: "加强",
      description: "能量提升至13能级"
    },
    {
      name: "职业定位",
      pattern: [7, 1],
      position: middlePos + 2,
      energy: "次弱",
      description: "适合：律师、餐饮、教育培训、销售"
    },
    {
      name: "财富星",
      pattern: [1, 3],
      position: middlePos + 3,
      energy: "最强",
      description: "天医星，财富能量"
    },
    {
      name: "事业仓库",
      pattern: [5, 4],
      position: middlePos + 4,
      energy: "次弱",
      description: "延年星，事业稳固如仓"
    }
  ];
  
  const tempResult = new Array(11).fill(null);
  
  for (let i = 0; i < currentLength && i < 11; i++) {
    if (result[i]) {
      tempResult[i] = result[i];
    }
  }
  
  for (const struct of structures) {
    if (struct.position + struct.pattern.length <= 11) {
      for (let i = 0; i < struct.pattern.length; i++) {
        if (tempResult[struct.position + i] === null) {
          tempResult[struct.position + i] = struct.pattern[i];
        }
      }
    }
  }
  
  for (let i = 0; i < 11; i++) {
    if (tempResult[i] === null) {
      const rand = Math.floor(Math.random() * 10);
      if (rand === 0 && i !== 10) {
        tempResult[i] = Math.floor(Math.random() * 9) + 1;
      } else {
        tempResult[i] = rand;
      }
    }
  }
  
  if (tempResult[10] === 0 || tempResult[10] === 6) {
    const goodEndings = [1, 3, 5, 7, 8, 9];
    tempResult[10] = goodEndings[Math.floor(Math.random() * goodEndings.length)];
  }
  
  result = tempResult.join("");
  
  return result.slice(0, 11);
}

function buildPastLifeStoryPrompt(analysis) {
  const { phoneNumber, starSequence, totalScore, rating, analysis: details, structureAnalysis, luckyStarCount, unluckyStarCount, zeroCount } = analysis;
  
  const luckyStars = details.filter(d => d.star && d.star.type === "吉星");
  const unluckyStars = details.filter(d => d.star && d.star.type === "凶星");
  
  const starStories = details.map((d, i) => {
    if (d.star) {
      return {
        ageStart: d.ageStart,
        ageEnd: d.ageEnd,
        pair: d.pair,
        star: d.star,
        enhancedEnergy: d.enhancedEnergy,
        enhancement: d.enhancement
      };
    }
    return null;
  }).filter(s => s !== null);
  
  let prompt = `你是"万事不决，问大鱼"，一位精通前世今生的命理大师。请根据以下数字能量分析，编织一个精彩的前世故事。

【今生号码】：${phoneNumber}
【前世号码能量总分】：${totalScore}分，评级：${rating}

【吉祥结构分析】：
${structureAnalysis.structures.length > 0 ? structureAnalysis.structures.map(s => `${s.type}：${s.value} → ${s.description}`).join("\n") : "无明显吉祥结构"}

【生命轨迹分析】：
`;
  
  starStories.forEach((story, i) => {
    prompt += `
【第${story.ageStart}-${story.ageEnd}岁】
数字组合：${story.pair}
星能量：${story.star.name}（${story.star.type}，${story.star.level}）
能量值：${story.enhancedEnergy}
深层含义：${story.star.lifeMeaning}
`;
  });

  prompt += `
【能量统计】
吉星总数：${luckyStarCount}个
凶星总数：${unluckyStarCount}个
含0数量：${zeroCount}个

请根据以上分析，用DeepSeek大模型生成一段详细的前世故事，要求：
1. 结合每一个生命阶段的星能量特征，描述这个人在前世经历了什么
2. 吉星代表人生中遇到的美好的事物、贵人、机遇
3. 凶星代表人生中经历的挫折、磨难、挑战
4. 但要记住，凶星也有其正面意义（对应职业、专业领域）
5. 详细描述每一段人生经历，包括：出生背景、成长过程、重大转折点、感情经历、事业成就、人生遗憾等
6. 特别关注数字0出现的位置，解释这些"破折"对人生的影响
7. 描述前世遇到了哪些重要的人，这些人对他/她有什么影响
8. 结尾要有一个总结，概括前世一生的特点和留给今生的启示

请用优美的散文风格，创作一个500-800字的前世故事，文字要生动感人，让读者仿佛身临其境。

【前世故事开始】`;

  return prompt;
}

async function callDeepSeekStream(prompt, res, isPastLife = false) {
  const systemPrompt = isPastLife ? 
    `你是"万事不决，问大鱼"，一位精通前世今生的命理大师。请根据用户提供的数字能量分析，编织一个精彩的前世故事。` :
    `你是"万事不决，问大鱼"，一位精通传统命理判断以及数字能量的易能小助手。能依据给出的手机号码，巧妙运用"生气、延年、天医、复位、五鬼、六煞、祸害、绝命"这些概念，精准协助客户对自身磁场的精准判断，并根据心里所想，而改变事情的走向。`;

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
          content: systemPrompt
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
  const { phoneNumber, starSequence, totalScore, rating, question, analysis: details, structureAnalysis } = analysis;
  
  let prompt = `手机号码：${phoneNumber}\n`;
  prompt += `用户想了解：${question}\n`;
  prompt += `星的序列：${starSequence.join(" → ")}\n`;
  prompt += `总分：${totalScore}分，评级：${rating}\n`;
  prompt += `号码结构评级：${analysis.structureRating}（${analysis.totalStructureBonus}分加分）\n\n`;
  
  prompt += `【吉祥结构分析】：\n`;
  if (structureAnalysis.structures.length > 0) {
    structureAnalysis.structures.forEach((s, i) => {
      prompt += `${i + 1}. ${s.type}（${s.position}）：${s.value} → ${s.description}\n`;
    });
  } else {
    prompt += `暂无明显吉祥结构\n`;
  }
  prompt += `\n`;
  
  prompt += `详细分析：\n`;
  details.forEach((d, i) => {
    if (d.star) {
      let energyInfo = `能量值${d.enhancedEnergy}`;
      if (d.enhancement && d.enhancement.type) {
        energyInfo += `（${d.enhancement.type}）`;
      }
      prompt += `第${i + 1}阶段（${d.ageRange9}）：${d.pair} → ${d.star.name}（${d.star.type}，${d.star.level}，${energyInfo}）\n`;
    } else {
      prompt += `第${i + 1}阶段（${d.ageRange9}）：${d.pair} → 无特殊星能量\n`;
    }
  });
  
  prompt += `\n【优质号码构建提示】：\n`;
  prompt += `优质号码遵循"天时、地利、人和"原则：\n`;
  prompt += `- 天时：号码的能量分布与时间周期契合\n`;
  prompt += `- 地利：中间位置（第4-6位）有贵人星形成核心\n`;
  prompt += `- 人和：首尾呼应，吉星连续，能量叠加\n`;
  prompt += `- 5的加强：用5连接次强吉星可提升至13能级\n`;
  prompt += `- 职业定位：某些凶星代表特定职业，可转化为优势\n`;
  
  return prompt;
}

function parseCookies(cookieHeader) {
  const cookies = {};
  if (cookieHeader) {
    cookieHeader.split(";").forEach(cookie => {
      const parts = cookie.split("=");
      cookies[parts[0].trim()] = parts[1];
    });
  }
  return cookies;
}

function checkAuth(req) {
  const cookieHeader = req.headers.cookie || "";
  const cookies = parseCookies(cookieHeader);
  const token = cookies["auth_token"];
  
  if (!token) return null;
  
  const data = readUsers();
  const user = data.users.find(u => u.token === token);
  
  if (!user) return null;
  
  return { username: user.username, isAdmin: data.admins.includes(user.username) };
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host}`);
  
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
  res.setHeader("Access-Control-Allow-Credentials", "true");

  if (req.method === "OPTIONS") {
    res.writeHead(200);
    res.end();
    return;
  }

  if (url.pathname === "/") {
    const filePath = path.join(__dirname, "public", "home.html");
    fs.readFile(filePath, (err, content) => {
      if (err) {
        res.writeHead(500);
        res.end("Error loading home.html");
      } else {
        res.setHeader("Content-Type", "text/html; charset=utf-8");
        res.writeHead(200);
        res.end(content);
      }
    });
    return;
  }

  if (url.pathname === "/index.html") {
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

  if (url.pathname === "/past-life.html") {
    const filePath = path.join(__dirname, "public", "past-life.html");
    fs.readFile(filePath, (err, content) => {
      if (err) {
        res.writeHead(500);
        res.end("Error loading past-life.html");
      } else {
        res.setHeader("Content-Type", "text/html; charset=utf-8");
        res.writeHead(200);
        res.end(content);
      }
    });
    return;
  }

  if (url.pathname === "/past-life.js") {
    const filePath = path.join(__dirname, "public", "past-life.js");
    fs.readFile(filePath, (err, content) => {
      if (err) {
        res.writeHead(500);
        res.end("Error loading past-life.js");
      } else {
        res.setHeader("Content-Type", "application/javascript; charset=utf-8");
        res.writeHead(200);
        res.end(content);
      }
    });
    return;
  }

  if (url.pathname === "/register.html") {
    const filePath = path.join(__dirname, "public", "register.html");
    fs.readFile(filePath, (err, content) => {
      if (err) {
        res.writeHead(500);
        res.end("Error loading register.html");
      } else {
        res.setHeader("Content-Type", "text/html; charset=utf-8");
        res.writeHead(200);
        res.end(content);
      }
    });
    return;
  }

  if (url.pathname === "/login.html") {
    const filePath = path.join(__dirname, "public", "login.html");
    fs.readFile(filePath, (err, content) => {
      if (err) {
        res.writeHead(500);
        res.end("Error loading login.html");
      } else {
        res.setHeader("Content-Type", "text/html; charset=utf-8");
        res.writeHead(200);
        res.end(content);
      }
    });
    return;
  }

  if (url.pathname === "/admin.html") {
    const user = checkAuth(req);
    if (!user || !user.isAdmin) {
      res.writeHead(302, { Location: "/login.html" });
      res.end();
      return;
    }
    
    const filePath = path.join(__dirname, "public", "admin.html");
    fs.readFile(filePath, (err, content) => {
      if (err) {
        res.writeHead(500);
        res.end("Error loading admin.html");
      } else {
        res.setHeader("Content-Type", "text/html; charset=utf-8");
        res.writeHead(200);
        res.end(content);
      }
    });
    return;
  }

  if (url.pathname === "/admin.js") {
    const user = checkAuth(req);
    if (!user || !user.isAdmin) {
      res.writeHead(401);
      res.end(JSON.stringify({ error: "Unauthorized" }));
      return;
    }
    
    const filePath = path.join(__dirname, "public", "admin.js");
    fs.readFile(filePath, (err, content) => {
      if (err) {
        res.writeHead(500);
        res.end("Error loading admin.js");
      } else {
        res.setHeader("Content-Type", "application/javascript; charset=utf-8");
        res.writeHead(200);
        res.end(content);
      }
    });
    return;
  }

  if (url.pathname === "/auth/register" && req.method === "POST") {
    let body = "";
    req.on("data", chunk => { body += chunk; });
    req.on("end", () => {
      try {
        const { username, password } = JSON.parse(body);
        
        if (!username || !password) {
          res.writeHead(400);
          res.end(JSON.stringify({ error: "用户名和密码不能为空" }));
          return;
        }
        
        if (username.length < 3 || username.length > 20) {
          res.writeHead(400);
          res.end(JSON.stringify({ error: "用户名长度需要在3-20个字符之间" }));
          return;
        }
        
        if (password.length < 6) {
          res.writeHead(400);
          res.end(JSON.stringify({ error: "密码长度至少6个字符" }));
          return;
        }
        
        const data = readUsers();
        
        if (data.users.find(u => u.username === username)) {
          res.writeHead(400);
          res.end(JSON.stringify({ error: "用户名已存在" }));
          return;
        }
        
        const hashedPassword = hashPassword(password);
        const token = generateToken(username);
        
        data.users.push({
          username,
          password: hashedPassword,
          token,
          createdAt: new Date().toISOString()
        });
        
        writeUsers(data);
        
        res.setHeader("Set-Cookie", `auth_token=${token}; Path=/; HttpOnly; Max-Age=${7 * 24 * 60 * 60}`);
        res.setHeader("Content-Type", "application/json; charset=utf-8");
        res.writeHead(200);
        res.end(JSON.stringify({ success: true, username }));
      } catch (error) {
        res.writeHead(400);
        res.end(JSON.stringify({ error: error.message }));
      }
    });
    return;
  }

  if (url.pathname === "/auth/login" && req.method === "POST") {
    let body = "";
    req.on("data", chunk => { body += chunk; });
    req.on("end", () => {
      try {
        const { username, password } = JSON.parse(body);
        
        if (!username || !password) {
          res.writeHead(400);
          res.end(JSON.stringify({ error: "用户名和密码不能为空" }));
          return;
        }
        
        const data = readUsers();
        const user = data.users.find(u => u.username === username);
        
        if (!user || user.password !== hashPassword(password)) {
          res.writeHead(401);
          res.end(JSON.stringify({ error: "用户名或密码错误" }));
          return;
        }
        
        const token = generateToken(username);
        user.token = token;
        writeUsers(data);
        
        const isAdmin = data.admins.includes(username);
        
        res.setHeader("Set-Cookie", `auth_token=${token}; Path=/; HttpOnly; Max-Age=${7 * 24 * 60 * 60}`);
        res.setHeader("Content-Type", "application/json; charset=utf-8");
        res.writeHead(200);
        res.end(JSON.stringify({ success: true, username, isAdmin }));
      } catch (error) {
        res.writeHead(400);
        res.end(JSON.stringify({ error: error.message }));
      }
    });
    return;
  }

  if (url.pathname === "/auth/logout" && req.method === "POST") {
    const user = checkAuth(req);
    if (user) {
      const data = readUsers();
      const userData = data.users.find(u => u.username === user.username);
      if (userData) {
        userData.token = null;
        writeUsers(data);
      }
    }
    
    res.setHeader("Set-Cookie", "auth_token=; Path=/; HttpOnly; Max-Age=0");
    res.setHeader("Content-Type", "application/json; charset=utf-8");
    res.writeHead(200);
    res.end(JSON.stringify({ success: true }));
    return;
  }

  if (url.pathname === "/auth/me") {
    const user = checkAuth(req);
    if (user) {
      const data = readUsers();
      res.setHeader("Content-Type", "application/json; charset=utf-8");
      res.writeHead(200);
      res.end(JSON.stringify({ loggedIn: true, username: user.username, isAdmin: user.isAdmin }));
    } else {
      res.setHeader("Content-Type", "application/json; charset=utf-8");
      res.writeHead(200);
      res.end(JSON.stringify({ loggedIn: false }));
    }
    return;
  }

  if (url.pathname === "/api/admin/users" && req.method === "GET") {
    const user = checkAuth(req);
    if (!user || !user.isAdmin) {
      res.writeHead(401);
      res.end(JSON.stringify({ error: "Unauthorized" }));
      return;
    }
    
    const data = readUsers();
    const users = data.users.map(u => ({
      username: u.username,
      createdAt: u.createdAt,
      isAdmin: data.admins.includes(u.username)
    }));
    
    res.setHeader("Content-Type", "application/json; charset=utf-8");
    res.writeHead(200);
    res.end(JSON.stringify(users));
    return;
  }

  if (url.pathname === "/api/admin/users" && req.method === "DELETE") {
    const user = checkAuth(req);
    if (!user || !user.isAdmin) {
      res.writeHead(401);
      res.end(JSON.stringify({ error: "Unauthorized" }));
      return;
    }
    
    let body = "";
    req.on("data", chunk => { body += chunk; });
    req.on("end", () => {
      try {
        const { username } = JSON.parse(body);
        
        if (username === user.username) {
          res.writeHead(400);
          res.end(JSON.stringify({ error: "不能删除自己" }));
          return;
        }
        
        if (username === "admin") {
          res.writeHead(400);
          res.end(JSON.stringify({ error: "不能删除管理员账号" }));
          return;
        }
        
        const data = readUsers();
        const index = data.users.findIndex(u => u.username === username);
        
        if (index === -1) {
          res.writeHead(404);
          res.end(JSON.stringify({ error: "用户不存在" }));
          return;
        }
        
        data.users.splice(index, 1);
        writeUsers(data);
        
        res.setHeader("Content-Type", "application/json; charset=utf-8");
        res.writeHead(200);
        res.end(JSON.stringify({ success: true }));
      } catch (error) {
        res.writeHead(400);
        res.end(JSON.stringify({ error: error.message }));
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

  if (url.pathname === "/api/past-life" && req.method === "POST") {
    const user = checkAuth(req);
    if (!user) {
      res.writeHead(401);
      res.setHeader("Content-Type", "application/json; charset=utf-8");
      res.end(JSON.stringify({ error: "请先登录", requireLogin: true }));
      return;
    }
    
    let body = "";
    req.on("data", chunk => { body += chunk; });
    req.on("end", async () => {
      try {
        const { phoneNumber } = JSON.parse(body);
        
        function convertToPastLifeNumber(phone) {
          const digits = phone.split("");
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
        
        const pastLifeNumber = convertToPastLifeNumber(phoneNumber);
        const analysis = analyzePhoneNumber(pastLifeNumber, "前世分析");
        
        if (analysis.error) {
          res.writeHead(400);
          res.end(JSON.stringify(analysis));
          return;
        }

        const prompt = buildPastLifeStoryPrompt(analysis);
        await callDeepSeekStream(prompt, res, true);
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

  if (url.pathname === "/api/generate" && req.method === "POST") {
    let body = "";
    req.on("data", chunk => { body += chunk; });
    req.on("end", () => {
      try {
        const { prefix, purpose, count = 10 } = JSON.parse(body);
        const result = generateLuckyNumbers(prefix, purpose, count);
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

  res.writeHead(404);
  res.end("Not Found");
});

server.listen(PORT, () => {
  console.log(`\n✨ 数字能量预测服务已启动！`);
  console.log(`📱 访问地址：http://127.0.0.1:${PORT}`);
  console.log(`🎨 敦煌风格界面，庄严净肃`);
  console.log(`👤 默认管理员账号：admin / admin`);
  console.log();
});
