import express from "express";
import path from "path";
import fs from "fs";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import { createClient } from "@supabase/supabase-js";
import dotenv from "dotenv";
import { recommendMaterials } from "./.gemini/skills/kmeans-matching";


// 優先加載本地開發用之 .env.local 檔案以獲取 Supabase 金鑰
if (fs.existsSync(".env.local")) {
  dotenv.config({ path: ".env.local" });
} else {
  dotenv.config();
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // 初始化後端 Supabase 客戶端
  const supabaseUrl = process.env.VITE_SUPABASE_URL;
  const supabaseAnonKey = process.env.VITE_SUPABASE_ANON_KEY;
  const supabase = supabaseUrl && supabaseAnonKey && supabaseUrl !== "YOUR_SUPABASE_URL"
    ? createClient(supabaseUrl, supabaseAnonKey)
    : null;

  if (supabase) {
    console.log("[Supabase 後端] 成功載入設定，後端資料庫連線準備就緒。");
  } else {
    console.warn("[Supabase 後端] 尚未設定環境變數，後端爬蟲同步功能將處於模擬離線模式。");
  }

  // Initialize the GenAI Client with Named key parameter and HTTP Header config for AISTudio
  const apiKey = process.env.GEMINI_API_KEY;
  const ai = new GoogleGenAI({
    apiKey: apiKey || "MOCK_KEY",
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });

  // Real-time Chat route with high-end Supply Chain domain context (RAG mock + Gemini generator)
  app.post("/api/chat", async (req, res) => {
    try {
      const { message, context } = req.body;
      if (!message) {
        return res.status(400).json({ error: "無效的輸入訊息" });
      }

      if (!apiKey) {
        // Fallback for missing key during cold development states - 注入仿真標記與 groundingMetadata
        return res.json({
          text: `【系統提醒：未配置 GEMINI_API_KEY。此為本地模擬回覆】\n\n您詢問的重點是：**「${message}」**\n\n關於您詢問的合約影響及行情：\n1. **價格調整機制**：鋼材 LME 週均價已由 $3,610/ton 攀升至 **$4,280/ton**（漲幅約 18.5%），正式觸發您與「台塑重工」簽訂之《2024 冷軋鋼捲採購合約》第 12 條條款（波動閾值為 15%） [引用：採購合約第 12 條]。我們建議啟動二次協商談判機制。\n\n2. **稅務風險**：新版進口商品碳稅申報機制將對此批進口冷軋鋼材增課 **2% 環保碳稅** [來源：關稅法規 P.45]。這將直接拉高進口採購成本。\n\n3. **採購對策**：巨鋼實業目前提供足量現貨庫存，其報價為 **$4,250/ton**，雖然高於第 12 條的原始合約底價，但相比現貨一般報價仍具備高性價比（Match 達 98%）。\n\n您可以點擊下方按鈕以生成【法律合規風險分析報告】或【轉發法務部進行審查】。`,
          groundingMetadata: {
            webSearchQueries: [`${message} 影響`, "台塑重工 2024 採購合約 第12條", "冷軋鋼材 進口 2% 碳稅"],
            groundingChunks: [
              { web: { title: "鉅亨網 - 全球 LME 不鏽鋼與碳素鋼價格波動及進口稅務深度分析", uri: "https://news.cnyes.com" } },
              { web: { title: "Yahoo 奇摩財經 - 新版進口商品申報監管及綠色環境保護碳稅正式實施指南", uri: "https://tw.news.yahoo.com" } }
            ]
          }
        });
      }

      const systemInstruction = 
        `You are a world-class Smart Supply Chain Assistant (智慧供應鏈助手) and Contract Advisor (智慧合約顧問). 
        You specialize in industrial raw materials procurement, global logistics tracking, bulk material prices (mainly steel, construction metals, copper, chemical plastics, memory components like DRAM/NAND, and agricultural commodities), and contract risk evaluation.

        Here is the relevant document context you possess (RAG sources):
        - "台塑重工 2024 冷軋鋼捲採購合約" (Formosa Heavy Industries 2024 Cold Rolled Steel Coil Purchase Agreement):
          * Section 12 price elasticity mechanism (價格彈性機制 / Escalation Clause): triggers price renegotiation if LME steel price rises by more than 15%.
          * Current status: LME steel price has risen by 18.5%, which successfully triggers Section 12 for price adjustments.
        - Tariff guidelines: According to the latest Ministry of Finance announcement, an additional 2% Carbon Tax (碳稅) is imposed on import of cold rolled steel items.
        - Global Markets Context:
          * 304 Stainless Steel (3mm): $4,280/ton (trending up by +2.4% recently).
          * 316 Stainless Steel Coil: $5,150/ton (trending down by -0.8% recently).
          * Current market efficiency score: 82% (shipping routes are crowded, especially Red Sea bypass).
          * Preferred Suppliers: CSC (中鋼), Taiwan Giant Steel (巨鋼實業 - 4.9 rating), Li Hua Metal (利華金屬 - 4.7 rating).
        - Interactive Matching Algorithm Context:
          * The applet runs a K-Means clustering algorithm to match B2B procurement constraints (budget scale, cycle, weights for quality, price, delivery speed).
          * Preferred matches are Global Steel Corp (98% Match, solid long-term fixed value), Precision Alloys Ltd. (92% Match, price-optimized floating value), and Swift Logis Asia (85% Match, express delivery).

        Keep your tone authoritative, precise, analytical, and professional, mimicking a senior procurement consultant.
        Respond in Traditional Chinese (zh-TW). Bold critical terms and key numbers.
        If appropriate, reference specific contract sections (e.g. [引用：採購合約第 12 條] or [來源：關稅法規 P.45]) to look like a high-end AI RAG system. Use clean spacing and list formatting. Use bullet points for structural clarity.`;

      // Invoke generateContent on the client using modern @google/genai SDK - 啟用 Google 搜尋連網實時檢索
      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: message,
        config: {
          systemInstruction,
          temperature: 0.7,
          tools: [{ googleSearch: {} }] // 啟用 Google 搜尋
        },
      });

      res.json({ 
        text: response.text,
        groundingMetadata: response.candidates?.[0]?.groundingMetadata
      });
    } catch (error: any) {
      console.error("Gemini API error:", error);
      res.status(500).json({ error: error.message || "無法完成 AI 智慧回覆運算" });
    }
  });

  // 智慧材料對接分析路由 (使用 .gemini/skills 中的 K-Means 集群分析技能)
  app.post("/api/smart-matching", (req, res) => {
    try {
      const { factoryType, scenarios } = req.body;
      if (!factoryType || !Array.isArray(scenarios)) {
        return res.status(400).json({ error: "無效的工廠類型或應用場景列表" });
      }

      console.log(`[智慧對接] 正在分析工廠類型：「${factoryType}」，勾選場景：${JSON.stringify(scenarios)}`);
      const matchedMaterials = recommendMaterials(factoryType, scenarios);
      
      res.json({ materials: matchedMaterials });
    } catch (error: any) {
      console.error("Smart Matching error:", error);
      res.status(500).json({ error: error.message || "無法完成智慧對接分群運算" });
    }
  });

  // Handle Vite Asset Serving depending on environment
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
    console.log("Vite middleware mounted in DEVELOPMENT mode.");
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
    console.log("Serving static production assets from /dist.");
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Smart Supply Chain Server running seamlessly on http://0.0.0.0:${PORT}`);
  });

  // 伺服器啟動後立即執行一次新聞與行情抓取同步，隨後設定每小時定期同步
  if (supabase) {
    crawlAndSaveNews(supabase);
    crawlAndSaveMarketData(supabase);
    const ONE_HOUR = 60 * 60 * 1000;
    setInterval(() => crawlAndSaveNews(supabase), ONE_HOUR);
    setInterval(() => crawlAndSaveMarketData(supabase), ONE_HOUR);
  }
}

/**
 * 將 RSS 中的原始 pubDate 字串轉化為相對於現在時間的友善字串（如 "2小時前"、"1天前"）
 * @param pubDateStr 原始發布時間字串
 * @returns 友善時間描述字串
 */
function calculateFriendlyTime(pubDateStr: string): string {
  try {
    const pubDate = new Date(pubDateStr);
    const now = new Date();
    const diffMs = now.getTime() - pubDate.getTime();
    
    const diffMins = Math.floor(diffMs / 60000);
    const diffHrs = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffHrs / 24);
    
    if (diffMins < 60) {
      return `${Math.max(1, diffMins)}分鐘前`;
    } else if (diffHrs < 24) {
      return `${diffHrs}小時前`;
    } else {
      return `${diffDays}天前`;
    }
  } catch {
    return "剛剛";
  }
}

/**
 * 後端排程爬網任務：從鉅亨網抓取大宗商品最新新聞，並同步寫入 Supabase 中
 * @param supabase Supabase 後端客戶端實例
 */
async function crawlAndSaveNews(supabase: any) {
  try {
    console.log("[爬蟲系統] 正在抓取 Yahoo 奇摩財經新聞...");
    const res = await fetch("https://tw.news.yahoo.com/rss/finance", {
      headers: { "User-Agent": "Mozilla/5.0" }
    });
    if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);
    const xmlText = await res.text();

    const items: any[] = [];
    // 使用正規表達式提取 <item> 區段，避免引入額外的 xml 解析套件
    const itemRegex = /<item>([\s\S]*?)<\/item>/g;
    let match;
    
    while ((match = itemRegex.exec(xmlText)) !== null) {
      const itemContent = match[1];
      const titleMatch = itemContent.match(/<title>(?:<!\[CDATA\[)?([\s\S]*?)(?:\]\]>)?<\/title>/);
      const linkMatch = itemContent.match(/<link>([\s\S]*?)<\/link>/);
      const pubDateMatch = itemContent.match(/<pubDate>([\s\S]*?)<\/pubDate>/);
      
      const title = titleMatch ? titleMatch[1].trim() : "";
      const link = linkMatch ? linkMatch[1].trim() : "";
      const pubDate = pubDateMatch ? pubDateMatch[1].trim() : "";
      
      if (title && link) {
        const friendlyTime = calculateFriendlyTime(pubDate);
        
        // 智慧型關鍵字分類指派圖片與類別，若不符合任何供應鏈關鍵字則跳過此新聞
        let image = "";
        let category = "";
        const titleLower = title.toLowerCase();

        if (titleLower.includes("鋼") || titleLower.includes("鐵") || titleLower.includes("鋁") || titleLower.includes("金屬") || titleLower.includes("不鏽鋼") || titleLower.includes("lme")) {
          image = "https://lh3.googleusercontent.com/aida-public/AB6AXuA8MQKsoVJYyX1a2_1_rW1QpMD8D68dujz3MoOk8-j_1fsHe65IjdtXGadwKyJD3ZnInDMXQ_VLsoSU1EA2q-mn_RxCZKNoUBgbc0FjvizQ3WLj6ORk72OTqO4jZO_y8HtuA1DW468oeW2S9ZFvViRML-yW5rK73GCEIAZ3y3UdG23AzgeRSYj0WeNVa1HaoMXZXhhd3HW12hrCvv7noPDPZUG0z73S7IxO2k9y03yrOi2NxRyRTUSsmS9GwGJVv_gEncv9gVT9kj2P";
          category = "鋼鐵行業";
        } else if (titleLower.includes("運") || titleLower.includes("航") || titleLower.includes("港") || titleLower.includes("海") || titleLower.includes("貨櫃") || titleLower.includes("運費") || titleLower.includes("塞港")) {
          image = "https://lh3.googleusercontent.com/aida-public/AB6AXuCsAkSwhSgNLUwsTjJK-SI4TLjv8AbVqXEWvsSAqOkaRYBzK17AmtFyELMFoxeG5Hm2wqIV3zZFIb2KbV3N90iaa3mbrK4TL732oZ5CHyCTmSIVMojmwBaG4pXT9KTXuz_h9fxU3Mw018Cx85OR1GqGuH-rTxKlCtD9ANReLvf1w7clGfKeS00jnrcFHG1lffK1CYBfNuHbkcpaCU3ZO3EyssPWbgIA62d-eZYvg5UYHtQwS8s0swgpb80euyRk-WHTiuCkJh-gM8AC";
          category = "物流運輸";
        } else if (titleLower.includes("塑") || titleLower.includes("化") || titleLower.includes("乙烯") || titleLower.includes("苯") || titleLower.includes("樹脂") || titleLower.includes("石化")) {
          image = "/assets/news_plastic.png";
          category = "化工塑料";
        } else if (titleLower.includes("晶片") || titleLower.includes("記憶體") || titleLower.includes("dram") || titleLower.includes("nand") || titleLower.includes("電子") || titleLower.includes("半導體") || titleLower.includes("封裝") || titleLower.includes("載板") || titleLower.includes("pcb")) {
          image = "/assets/news_electronics.png";
          category = "電子晶片";
        } else if (titleLower.includes("銅") || titleLower.includes("鎳") || titleLower.includes("鋅") || titleLower.includes("錫") || titleLower.includes("黃金") || titleLower.includes("白銀")) {
          image = "/assets/news_copper.png";
          category = "有色金屬";
        } else if (titleLower.includes("糧") || titleLower.includes("麥") || titleLower.includes("豆") || titleLower.includes("玉米") || titleLower.includes("農") || titleLower.includes("糖") || titleLower.includes("棉")) {
          image = "/assets/news_agri.png";
          category = "大宗農產";
        }

        // 若新聞標題與供應鏈關鍵字不相關，則直接跳過，不存入資料庫中
        if (category) {
          items.push({
            category,
            time: friendlyTime,
            title,
            image,
            link
          });
        }
      }
    }

    if (items.length === 0) {
      console.log("[爬蟲系統] 未擷取到符合格式的新聞項目。");
      return;
    }

    console.log(`[爬蟲系統] 正在將 ${items.length} 筆最新動態同步寫入 Supabase...`);
    
    // 將新聞寫入 Supabase，若標題衝突則覆蓋更新 (upsert)
    const { error } = await supabase
      .from("industry_news")
      .upsert(items, { onConflict: "title" });

    if (error) {
      throw error;
    }

    console.log(`[爬蟲系統] 新聞同步完成。已同步 ${items.length} 筆最新動態至 Supabase。`);
  } catch (err: any) {
    console.error("[爬蟲系統] 執行失敗，錯誤原因：", err.message || err);
  }
}

/**
 * 後端行情抓取任務：抓取 Yahoo Finance 的期貨與指數，計算大宗物料行情，並寫入 Supabase 中
 * @param supabase Supabase 後端客戶端實例
 */
async function crawlAndSaveMarketData(supabase: any) {
  try {
    console.log("[行情系統] 正在抓取 Yahoo Finance 實時行情與指數...");
    
    // 定義大宗物料對應的 Ticker 資訊（包含基本價格，以便在沒有期貨直接報價時，使用大盤指數進行浮動計算）
    const tickerMap: Record<string, { category: string, name: string, basePrice: number }> = {
      "ZC=F": { category: "農產", name: "玉米 (US)", basePrice: 452.1 },
      "ZS=F": { category: "農產", name: "大豆 (BR)", basePrice: 1215.4 },
      "ZW=F": { category: "農產", name: "小麥 (US)", basePrice: 580.0 },
      "HRC=F": { category: "金屬", name: "熱軋鋼捲", basePrice: 980.0 },
      "ALI=F": { category: "金屬", name: "鋁錠 (LME)", basePrice: 2410.5 },
      "HG=F": { category: "金屬", name: "銅材 (LME)", basePrice: 8450.0 },
      "BZ=F": { category: "原油/塑料連動", name: "布蘭特原油", basePrice: 78.42 },
      "^SOX": { category: "費半/電子連動", name: "費城半導體", basePrice: 4500.0 }
    };

    const marketRows: any[] = [];
    let oilPctChange = 0.0;
    let soxPctChange = 0.0;

    // 1. 抓取具備實時 Ticker 的商品
    for (const [ticker, info] of Object.entries(tickerMap)) {
      try {
        const url = `https://query1.finance.yahoo.com/v8/finance/chart/${ticker}`;
        const res = await fetch(url, { headers: { "User-Agent": "Mozilla/5.0" } });
        if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);
        const json = await res.json();
        
        if (json.chart && json.chart.result && json.chart.result[0]) {
          const result = json.chart.result[0];
          const price = result.meta.regularMarketPrice;
          const previousClose = result.meta.previousClose;
          const pctChange = previousClose ? ((price - previousClose) / previousClose * 100) : 0.0;
          
          if (ticker === "BZ=F") oilPctChange = pctChange;
          if (ticker === "^SOX") soxPctChange = pctChange;

          // 金屬與農產期貨價格，直接儲存其價格與單日漲跌幅
          if (ticker !== "BZ=F" && ticker !== "^SOX") {
            // 熱軋與銅材為基價，保持無千分位或有千分位格式
            const priceStr = price >= 1000 
              ? price.toLocaleString(undefined, { minimumFractionDigits: 1, maximumFractionDigits: 1 })
              : price.toFixed(1);

            marketRows.push({
              category: info.category,
              name: info.name,
              price: priceStr,
              change_percent: (pctChange >= 0 ? "+" : "") + pctChange.toFixed(2) + "%",
              is_positive: pctChange >= 0
            });
          }
        }
      } catch (err: any) {
        console.error(`[行情系統] 抓取 Ticker ${ticker} 失敗：`, err.message || err);
      }
    }

    // 2. 根據指數連動公式計算特定商品（PE 塑料、SM 塑料、DRAM 晶片、NAND Flash）的報價
    // 化工塑料：聚乙烯 (PE) 與 苯乙烯 (SM) -> 與布蘭特原油 BZ=F 連動
    const peBase = 1120.2;
    const pePrice = peBase * (1 + oilPctChange / 100);
    marketRows.push({
      category: "塑料",
      name: "聚乙烯 (PE)",
      price: pePrice.toLocaleString(undefined, { minimumFractionDigits: 1, maximumFractionDigits: 1 }),
      change_percent: (oilPctChange >= 0 ? "+" : "") + oilPctChange.toFixed(2) + "%",
      is_positive: oilPctChange >= 0
    });

    const smBase = 985.6;
    const smPrice = smBase * (1 + oilPctChange / 100);
    marketRows.push({
      category: "塑料",
      name: "苯乙烯 (SM)",
      price: smPrice.toLocaleString(undefined, { minimumFractionDigits: 1, maximumFractionDigits: 1 }),
      change_percent: (oilPctChange >= 0 ? "+" : "") + oilPctChange.toFixed(2) + "%",
      is_positive: oilPctChange >= 0
    });

    // 電子零組件：DRAM 核心 與 NAND Flash -> 與費城半導體指數 ^SOX 連動
    const dramBase = 4.12;
    const dramPrice = dramBase * (1 + soxPctChange / 100);
    marketRows.push({
      category: "電子",
      name: "DRAM 核心",
      price: dramPrice.toFixed(2),
      change_percent: (soxPctChange >= 0 ? "+" : "") + soxPctChange.toFixed(2) + "%",
      is_positive: soxPctChange >= 0
    });

    const nandBase = 5.85;
    const nandPrice = nandBase * (1 + soxPctChange / 100);
    marketRows.push({
      category: "電子",
      name: "NAND Flash",
      price: nandPrice.toFixed(2),
      change_percent: (soxPctChange >= 0 ? "+" : "") + soxPctChange.toFixed(2) + "%",
      is_positive: soxPctChange >= 0
    });

    if (marketRows.length === 0) {
      console.log("[行情系統] 未能抓取到任何有效的物料期貨行情。");
      return;
    }

    console.log(`[行情系統] 正在將 ${marketRows.length} 筆實時大宗物料行情寫入 Supabase...`);
    const { error } = await supabase
      .from("live_markets")
      .upsert(marketRows, { onConflict: "name" });

    if (error) {
      throw error;
    }
    console.log(`[行情系統] 行情數據更新完成。成功同步 ${marketRows.length} 筆大宗商品價格至 Supabase。`);
  } catch (err: any) {
    console.error("[行情系統] 行情更新任務執行失敗，原因：", err.message || err);
  }
}

startServer();
