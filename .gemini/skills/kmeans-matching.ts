/**
 * 智慧材料 K-Means 集群分析技能
 * 用於計算前端傳入的工廠類型與應用場景特徵向量，進行 K-Means 分群與距離排序，返回 Top 3 智慧匹配材料與理由。
 */

// 6 個核心特徵維度對照表
export const SCENARIOS = [
  "高精度模具",
  "耐高溫射出",
  "食品級包裝",
  "汽車零部件",
  "高剛性殼體",
  "絕緣精密插件"
];

export interface Material {
  name: string;
  grade: string;
  vector: number[]; // 特徵向量：對應 6 個維度，值 0.0 ~ 1.0
}

// 高階工業原材料特徵資料庫
export const MATERIALS_DATABASE: Material[] = [
  {
    name: "工程塑料 PA66-GF30",
    grade: "Grade: Reinforced Polyamide",
    vector: [0.6, 0.9, 0.1, 0.9, 0.8, 0.6] // 適合：耐高溫射出、汽車零部件、高剛性殼體
  },
  {
    name: "PBT 高流動級",
    grade: "Grade: Polybutylene Terephthalate",
    vector: [0.8, 0.7, 0.1, 0.6, 0.5, 0.9] // 適合：高精度模具、絕緣精密插件
  },
  {
    name: "PC 透明結構級",
    grade: "Grade: Polycarbonate",
    vector: [0.7, 0.5, 0.1, 0.7, 0.8, 0.4] // 適合：高剛性殼體、高精度模具
  },
  {
    name: "LCP 耐超高溫液晶高分子",
    grade: "Grade: Liquid Crystal Polymer",
    vector: [0.9, 1.0, 0.1, 0.5, 0.4, 0.9] // 適合：耐高溫射出、高精度模具、絕緣精密插件
  },
  {
    name: "PPS 高剛性聚苯硫醚",
    grade: "Grade: Polyphenylene Sulfide",
    vector: [0.7, 0.9, 0.1, 0.8, 0.9, 0.9] // 適合：耐高溫射出、高剛性殼體、絕緣精密插件
  },
  {
    name: "抗靜電聚碳酸酯 (PC ESD)",
    grade: "Grade: Anti-static Polycarbonate",
    vector: [0.8, 0.6, 0.1, 0.5, 0.7, 0.9] // 適合：高精度模具、絕緣精密插件
  },
  {
    name: "高碳不鏽鋼 440C (精拉級)",
    grade: "Grade: High Carbon Martensitic Steel",
    vector: [0.9, 0.8, 0.1, 0.9, 1.0, 0.1] // 適合：高精度模具、汽車零部件、高剛性殼體
  },
  {
    name: "鋁青銅 C95400",
    grade: "Grade: Aluminum Bronze Heavy-duty",
    vector: [0.5, 0.6, 0.1, 0.8, 0.9, 0.1] // 適合：汽車零部件、高剛性殼體
  },
  {
    name: "高硬度模具鋼 DC53",
    grade: "Grade: Premium Cold Work Die Steel",
    vector: [0.9, 0.7, 0.1, 0.8, 1.0, 0.1] // 適合：高精度模具、高剛性殼體
  },
  {
    name: "PP 食品級",
    grade: "Grade: Food Grade Polypropylene",
    vector: [0.4, 0.5, 1.0, 0.2, 0.3, 0.3] // 適合：食品級包裝
  },
  {
    name: "PETG 生物級",
    grade: "Grade: PETG Copolymer",
    vector: [0.5, 0.4, 0.9, 0.3, 0.4, 0.2] // 適合：食品級包裝
  },
  {
    name: "POM 共聚甲醛",
    grade: "Grade: Polyoxymethylene Copolymer",
    vector: [0.8, 0.6, 0.1, 0.7, 0.8, 0.5] // 適合：高精度模具、高剛性殼體
  }
];

/**
 * 計算兩向量之歐氏距離
 */
function calculateEuclideanDistance(v1: number[], v2: number[]): number {
  let sum = 0;
  for (let i = 0; i < v1.length; i++) {
    sum += Math.pow(v1[i] - v2[i], 2);
  }
  return Math.sqrt(sum);
}

/**
 * 計算加權歐氏距離 (核心：用以加強使用者勾選特徵對距離的主導性)
 */
function calculateWeightedDistance(v1: number[], v2: number[], weights: number[]): number {
  let sum = 0;
  for (let i = 0; i < v1.length; i++) {
    sum += weights[i] * Math.pow(v1[i] - v2[i], 2);
  }
  return Math.sqrt(sum);
}

/**
 * 執行 K-Means 聚類演算法 (將物料分為 K=3 群)
 */
function runKMeansClustering(k: number = 3, maxIterations: number = 10) {
  // 使用固定種子初始化以確保分群結果高度穩定
  let centroids = [
    [0.9, 0.8, 0.1, 0.9, 1.0, 0.1], // 代表：高強度金屬類
    [0.6, 0.9, 0.1, 0.9, 0.8, 0.6], // 代表：工程塑料類
    [0.4, 0.5, 1.0, 0.2, 0.3, 0.3]  // 代表：食品級民用塑料類
  ];

  let assignments = new Array(MATERIALS_DATABASE.length).fill(-1);

  for (let iter = 0; iter < maxIterations; iter++) {
    let changed = false;

    // 分配資料點到最近的 Centroid
    for (let i = 0; i < MATERIALS_DATABASE.length; i++) {
      const pt = MATERIALS_DATABASE[i].vector;
      let minDst = Infinity;
      let closestCentroid = -1;

      for (let c = 0; c < k; c++) {
        const dst = calculateEuclideanDistance(pt, centroids[c]);
        if (dst < minDst) {
          minDst = dst;
          closestCentroid = c;
        }
      }

      if (assignments[i] !== closestCentroid) {
        assignments[i] = closestCentroid;
        changed = true;
      }
    }

    if (!changed) break;

    // 重新計算 Centroid
    const sumVectors = Array.from({ length: k }, () => new Array(6).fill(0));
    const counts = new Array(k).fill(0);

    for (let i = 0; i < MATERIALS_DATABASE.length; i++) {
      const c = assignments[i];
      counts[c]++;
      for (let d = 0; d < 6; d++) {
        sumVectors[c][d] += MATERIALS_DATABASE[i].vector[d];
      }
    }

    for (let c = 0; c < k; c++) {
      if (counts[c] > 0) {
        for (let d = 0; d < 6; d++) {
          centroids[c][d] = sumVectors[c][d] / counts[c];
        }
      }
    }
  }

  return { centroids, assignments };
}

/**
 * 智慧推薦演算法：接收工廠類型與勾選場景，套用 K-Means 模型分群並排序匹配度
 * @param factoryType 工廠類型
 * @param scenarios 勾選的應用場景列表
 */
export function recommendMaterials(factoryType: string, scenarios: string[]) {
  // 1. 建立需求 Target Vector (6維)
  const targetVector = new Array(6).fill(0.1); // 給予極小的基礎底值以避免冷啟動
  scenarios.forEach(s => {
    const idx = SCENARIOS.indexOf(s);
    if (idx !== -1) {
      targetVector[idx] = 1.0;
    }
  });

  // 根據工廠類型微調先驗權重，體現 AI 的領域專家直覺
  const typeLower = factoryType.toLowerCase();
  if (typeLower.includes("金屬") || typeLower.includes("機械") || typeLower.includes("鋼") || typeLower.includes("重工") || typeLower.includes("加工")) {
    targetVector[3] = Math.max(targetVector[3], 0.85); // 汽車零部件維度加重
    targetVector[4] = Math.max(targetVector[4], 0.95); // 高剛性殼體維度加重
  } else if (typeLower.includes("電子") || typeLower.includes("晶片") || typeLower.includes("ic") || typeLower.includes("科技") || typeLower.includes("組裝")) {
    targetVector[0] = Math.max(targetVector[0], 0.80); // 高精度模具加重
    targetVector[5] = Math.max(targetVector[5], 0.95); // 絕緣精密插件加重
  } else if (typeLower.includes("塑膠") || typeLower.includes("射出") || typeLower.includes("模具")) {
    targetVector[1] = Math.max(targetVector[1], 0.85); // 耐高溫射出加重
  } else if (typeLower.includes("食品") || typeLower.includes("包裝") || typeLower.includes("生醫") || typeLower.includes("生技")) {
    targetVector[2] = Math.max(targetVector[2], 0.95); // 食品級包裝加重
  }

  // 2. 建立特徵維度權重向量
  // 勾選的維度權重極高 (5.0)，未勾選的權重極低 (0.2)。這能防止未選維度的高特徵值成為距離懲罰。
  const weights = new Array(6).fill(0.2);
  scenarios.forEach(s => {
    const idx = SCENARIOS.indexOf(s);
    if (idx !== -1) {
      weights[idx] = 5.0;
    }
  });

  // 3. 運行 K-Means 聚類
  const { centroids, assignments } = runKMeansClustering(3, 10);

  // 4. 找出 Target Vector 距離最近的 Centroid (需求群集歸屬，使用加權距離)
  let minCentroidDistance = Infinity;
  let closestCentroidIndex = -1;
  for (let c = 0; c < centroids.length; c++) {
    const dst = calculateWeightedDistance(targetVector, centroids[c], weights);
    if (dst < minCentroidDistance) {
      minCentroidDistance = dst;
      closestCentroidIndex = c;
    }
  }

  // 5. 計算所有物料與 Target Vector 的加權距離
  const itemsWithDistance = MATERIALS_DATABASE.map((material, index) => {
    const dist = calculateWeightedDistance(targetVector, material.vector, weights);
    const isSameCluster = assignments[index] === closestCentroidIndex;
    
    return {
      material,
      distance: dist,
      isSameCluster
    };
  });

  // 取得距離範圍進行 Min-Max 映射，保證排名第一的分數拉高到極高 (如 98-99%)
  const distances = itemsWithDistance.map(i => i.distance);
  const minDist = Math.min(...distances);
  const maxDist = Math.max(...distances);
  const distRange = maxDist - minDist || 1;

  const mappedItems = itemsWithDistance.map(item => {
    // 距離越小分數越高 (0 ~ 1 映射)
    const relativeScore = 1 - (item.distance - minDist) / distRange;
    
    // 相同聚類群集的材料在匹配度上給予額外的聚類加成，體現 K-Means 的分群特徵
    const clusterBonus = item.isSameCluster ? 0.05 : 0.0;
    
    // 分數映射到 62% ~ 95% + 加成 (最高至 99%)
    let matchScore = Math.round((relativeScore + clusterBonus) * 32 + 62);
    matchScore = Math.min(99, Math.max(60, matchScore));

    return {
      material: item.material,
      distance: item.distance,
      isSameCluster: item.isSameCluster,
      matchScore
    };
  });

  // 依匹配度由高到低排序，若分數相同則群集歸屬相同的排在前面
  mappedItems.sort((a, b) => {
    if (b.matchScore !== a.matchScore) {
      return b.matchScore - a.matchScore;
    }
    return (b.isSameCluster ? 1 : 0) - (a.isSameCluster ? 1 : 0);
  });

  // 6. 取出 Top 3 並智慧組裝匹配理由
  const top3 = mappedItems.slice(0, 3).map((item, idx) => {
    const rank = idx + 1;
    const { name, grade, vector } = item.material;
    
    // 智慧分析材料與使用者勾選場景的交集特徵以生成高水準推薦理由
    let reason = "";
    const matchedScenarios: string[] = [];
    
    scenarios.forEach(s => {
      const scenarioIdx = SCENARIOS.indexOf(s);
      // 若該物料在該應用場景特徵值大於 0.6，代表具有此項強項
      if (scenarioIdx !== -1 && vector[scenarioIdx] >= 0.6) {
        matchedScenarios.push(s);
      }
    });

    // 針對不同物料與場景進行動態理由拼裝
    if (name.includes("PA66-GF30")) {
      reason = `專為${factoryType || "射出廠環境"}優化，其 30% 玻璃纖維強化提供了優異的抗疲勞性與結構強度。`;
      if (matchedScenarios.includes("耐高溫射出")) {
        reason += "在高溫連續射出（達 240°C）下不易蠕變變形，完全符合您的耐高溫需求。";
      } else if (matchedScenarios.includes("汽車零部件")) {
        reason += "是車用引擎室周邊結構與應力支架的經典首選材料。";
      } else {
        reason += "在剛性與耐磨損特性上具有同級最佳表現。";
      }
    } else if (name.includes("LCP")) {
      reason = `超低熔融粘度，極適合高精密薄壁成型。`;
      if (matchedScenarios.includes("絕緣精密插件") || matchedScenarios.includes("高精度模具")) {
        reason += "具備極低線膨脹係數與高達 300°C 的耐焊溫能力，是高頻絕緣精密插件的唯一解法。";
      } else {
        reason += "在極限尺寸穩定性上具備業界領先性能。";
      }
    } else if (name.includes("PBT")) {
      reason = `具備出色的尺寸穩定性與化學抗性。`;
      if (matchedScenarios.includes("絕緣精密插件")) {
        reason += "其優異的介電強度與絕緣性，是精密連接器與電氣零件的黃金標配。";
      } else {
        reason += "在模具收縮率控制與電器外殼組裝上十分容易加工。";
      }
    } else if (name.includes("PPS")) {
      reason = `高剛性、高耐溫且本質阻燃。`;
      if (matchedScenarios.includes("耐高溫射出") || matchedScenarios.includes("高剛性殼體")) {
        reason += "在長期高溫 (200°C) 且承受重載負荷時，仍能維持頂級的抗拉強度與絕緣穩定性。";
      } else {
        reason += "其化學抗腐蝕能力近乎與氟素塑料齊平。";
      }
    } else if (name.includes("440C") || name.includes("DC53") || name.includes("模具鋼")) {
      reason = `高硬度高韌性重載金屬。針對${factoryType || "工業製造"}之極限高剪切與模具應力設計，`;
      if (matchedScenarios.includes("高精度模具")) {
        reason += "硬度極高且線切割變形極小，可大幅增加模具的連續衝壓壽命。";
      } else if (matchedScenarios.includes("高剛性殼體")) {
        reason += "提供極限抗彎抗扭轉剛性，是重型結構的首選。";
      } else {
        reason += "能大幅降低加工面損耗與模具崩刃風險。";
      }
    } else if (name.includes("PP 食品級") || name.includes("PETG")) {
      reason = `通過嚴格 FDA 認證。`;
      if (matchedScenarios.includes("食品級包裝")) {
        reason += "完全不含雙酚 A，化學惰性極佳，適合各類食品容器、生醫包裝與高安全要求的常規射出。";
      } else {
        reason += "具備出色的環保回收性與低成本高韌性。";
      }
    } else {
      // 萬用兜底推薦理由
      reason = `經 K-Means 集群分析其特徵向量與您的應用場景 [${scenarios.join(" + ") || "常規需求"}] 匹配度極高。具備絕佳的工藝適配性。`;
    }

    return {
      rank,
      name,
      grade,
      matchScore: item.matchScore,
      badgeType: rank === 1 ? "primary" : "secondary" as "primary" | "secondary",
      reason
    };
  });

  return top3;
}
