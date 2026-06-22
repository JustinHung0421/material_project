import React, { useState, useEffect } from "react";
import { Bolt, TrendingUp, ChevronRight, Network, Handshake, ShieldAlert, Award, Leaf, Construction, FlaskConical, Cpu } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

import newsPlastic from "../../assets/news_plastic.png";
import newsElectronics from "../../assets/news_electronics.png";
import newsCopper from "../../assets/news_copper.png";
import newsAgri from "../../assets/news_agri.png";
import { supabase } from "../utils/supabase";

const newsArticles = [
  {
    id: 1,
    category: "鋼鐵行業",
    time: "2小時前",
    title: "2024年全球粗鋼產量預估分析：亞太地區需求趨穩",
    alt: "工業鋼材捲盤",
    image: "https://lh3.googleusercontent.com/aida-public/AB6AXuA8MQKsoVJYyX1a2_1_rW1QpMD8D68dujz3MoOk8-j_1fsHe65IjdtXGadwKyJD3ZnInDMXQ_VLsoSU1EA2q-mn_RxCZKNoUBgbc0FjvizQ3WLj6ORk72OTqO4jZO_y8HtuA1DW468oeW2S9ZFvViRML-yW5rK73GCEIAZ3y3UdG23AzgeRSYj0WeNVa1HaoMXZXhhd3HW12hrCvv7noPDPZUG0z73S7IxO2k9y03yrOi2NxRyRTUSsmS9GwGJVv_gEncv9gVT9kj2P"
  },
  {
    id: 2,
    category: "物流運輸",
    time: "5小時前",
    title: "紅海航道持續影響供應鏈，各大航商發布最新繞道應對策略",
    alt: "全球貨櫃港口",
    image: "https://lh3.googleusercontent.com/aida-public/AB6AXuCsAkSwhSgNLUwsTjJK-SI4TLjv8AbVqXEWvsSAqOkaRYBzK17AmtFyELMFoxeG5Hm2wqIV3zZFIb2KbV3N90iaa3mbrK4TL732oZ5CHyCTmSIVMojmwBaG4pXT9KTXuz_h9fxU3Mw018Cx85OR1GqGuH-rTxKlCtD9ANReLvf1w7clGfKeS00jnrcFHG1lffK1CYBfNuHbkcpaCU3ZO3EyssPWbgIA62d-eZYvg5UYHtQwS8s0swgpb80euyRk-WHTiuCkJh-gM8AC"
  },
  {
    id: 3,
    category: "化工塑料",
    time: "8小時前",
    title: "綠色石化轉型加速：新型生物基聚合物技術取得突破性進展",
    alt: "化工塑料生產",
    image: newsPlastic
  },
  {
    id: 4,
    category: "電子晶片",
    time: "1天前",
    title: "新一代快閃記憶體製程良率大幅提升，DRAM價格預估短期內趨於緩和",
    alt: "晶片製造晶圓",
    image: newsElectronics
  },
  {
    id: 5,
    category: "有色金屬",
    time: "1天前",
    title: "銅礦開採成本持續攀升，全球銅供需缺口可能進一步擴大",
    alt: "銅礦與管道儲存",
    image: newsCopper
  },
  {
    id: 6,
    category: "大宗農產",
    time: "2天前",
    title: "氣候變遷促使全球大宗農產品海運路徑重組，糧食貿易成本上升",
    alt: "大宗農產航運",
    image: newsAgri
  }
];

interface MarketOverviewProps {
  onSwitchTab: (tabId: string) => void;
  onSelectCommodity: (category: string) => void;
}

const defaultMarketData = {
  "玉米 (US)": { price: "452.1", changePercent: "-0.42%", isPositive: false },
  "大豆 (BR)": { price: "1,215.4", changePercent: "-0.42%", isPositive: false },
  "小麥 (US)": { price: "580.0", changePercent: "-0.42%", isPositive: false },
  "熱軋鋼捲": { price: "980.0", changePercent: "+1.15%", isPositive: true },
  "鋁錠 (LME)": { price: "2,410.5", changePercent: "+1.15%", isPositive: true },
  "銅材 (LME)": { price: "8,450.0", changePercent: "+1.15%", isPositive: true },
  "聚乙烯 (PE)": { price: "1,120.2", changePercent: "0.00%", isPositive: true },
  "苯乙烯 (SM)": { price: "985.6", changePercent: "0.00%", isPositive: true },
  "DRAM 核心": { price: "4.12", changePercent: "+2.48%", isPositive: true },
  "NAND Flash": { price: "5.85", changePercent: "+2.48%", isPositive: true }
};

export default function MarketOverview({ onSwitchTab, onSelectCommodity }: MarketOverviewProps) {
  const [showDetailReport, setShowDetailReport] = useState(false);
  const [purchaseAdviceAccepted, setPurchaseAdviceAccepted] = useState(false);
  const [news, setNews] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [marketPrices, setMarketPrices] = useState<Record<string, { price: string, changePercent: string, isPositive: boolean }>>(defaultMarketData);

  useEffect(() => {
    async function loadNews() {
      if (!supabase) {
        setNews(newsArticles);
        setLoading(false);
        return;
      }
      try {
        // 1. 獲取實時新聞
        const { data: newsData, error: newsError } = await supabase
          .from("industry_news")
          .select("*")
          .order("id", { ascending: false })
          .limit(6);

        if (!newsError && newsData && newsData.length > 0) {
          const mappedData = newsData.map((item: any) => {
            let img = item.image;
            if (item.image === "/assets/news_plastic.png") img = newsPlastic;
            else if (item.image === "/assets/news_electronics.png") img = newsElectronics;
            else if (item.image === "/assets/news_copper.png") img = newsCopper;
            else if (item.image === "/assets/news_agri.png") img = newsAgri;
            
            return {
              ...item,
              image: img
            };
          });
          setNews(mappedData);
        } else {
          setNews(newsArticles);
        }

        // 2. 獲取實時行情數據
        const { data: marketData, error: marketError } = await supabase
          .from("live_markets")
          .select("*");

        if (!marketError && marketData && marketData.length > 0) {
          const newPrices: any = {};
          marketData.forEach((item: any) => {
            newPrices[item.name] = {
              price: item.price,
              changePercent: item.change_percent,
              isPositive: item.is_positive
            };
          });
          setMarketPrices(prev => ({ ...prev, ...newPrices }));
        }
      } catch (err) {
        console.error("無法加載 Supabase 資料，降級至 Mock 數據：", err);
        setNews(newsArticles);
      } finally {
        setLoading(false);
      }
    }
    loadNews();
  }, []);

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Hero Section Header */}
      <section className="space-y-4">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold text-gray-500 tracking-widest uppercase mb-1">
              MARKET OVERVIEW
            </p>
            <h2 className="text-2xl md:text-3xl font-bold tracking-tight text-gray-900">
              全球行情概覽
            </h2>
          </div>
          <div className="flex items-center gap-2 text-blue-800 bg-blue-50 border border-blue-100 px-3 py-1.5 rounded-lg text-xs font-semibold shadow-sm w-fit">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-blue-600"></span>
            </span>
            <Bolt className="h-3.5 w-3.5 text-blue-600 animate-pulse fill-blue-600" />
            <span>AI 即時分析中</span>
          </div>
        </div>

        {/* Bento Grid layout */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Index Card */}
          <div className="md:col-span-2 relative overflow-hidden rounded-xl bg-slate-900 text-white p-6 md:p-8 min-h-[300px] flex flex-col justify-between shadow-xl">
            <div>
              <h3 className="text-sm font-semibold opacity-75 uppercase tracking-wider">
                Industrial Intelligence Index
              </h3>
              <div className="flex items-baseline gap-2 mt-2">
                <span className="text-4xl md:text-5xl font-extrabold tracking-tight">124.82</span>
                <span className="text-emerald-400 font-mono text-sm bg-emerald-500/15 px-2 py-0.5 rounded-md flex items-center gap-1 font-bold">
                  <TrendingUp className="h-3.5 w-3.5" />
                  +1.24%
                </span>
              </div>
            </div>

            <div className="flex gap-4 items-center overflow-x-auto pb-2 custom-scroll z-10">
              <div className="bg-white/10 backdrop-blur-md p-3 rounded-lg min-w-[130px] border border-white/10">
                <p className="text-[10px] font-bold uppercase tracking-wider opacity-60">航運指數</p>
                <p className="font-mono text-base font-bold mt-1 text-white">
                  3,124 <span className="text-xs text-red-400">▼</span>
                </p>
              </div>
              <div className="bg-white/10 backdrop-blur-md p-3 rounded-lg min-w-[130px] border border-white/10">
                <p className="text-[10px] font-bold uppercase tracking-wider opacity-60">原油期貨</p>
                <p className="font-mono text-base font-bold mt-1 text-white">
                  $78.42 <span className="text-xs text-emerald-400">▲</span>
                </p>
              </div>
              <div className="bg-white/10 backdrop-blur-md p-3 rounded-lg min-w-[130px] border border-white/10">
                <p className="text-[10px] font-bold uppercase tracking-wider opacity-60">匯率 (USD/TWD)</p>
                <p className="font-mono text-base font-bold mt-1 text-white">
                  31.25 <span className="text-xs text-blue-300">−</span>
                </p>
              </div>
            </div>

            {/* Aesthetic Tech background decoration */}
            <div className="absolute top-0 right-0 w-1/2 h-full opacity-10 pointer-events-none overflow-hidden flex items-center justify-end pr-4">
              <span className="material-symbols-outlined text-[180px] text-white">precision_manufacturing</span>
            </div>
          </div>

          {/* Health Index Card */}
          <div className="bg-white border border-gray-200 p-6 rounded-xl flex flex-col justify-between shadow-sm">
            <div>
              <div className="flex items-center gap-2">
                <Award className="h-5 w-5 text-gray-800" />
                <h4 className="text-base font-bold text-gray-950">供應鏈健康度</h4>
              </div>
              <p className="text-xs text-gray-500 leading-relaxed mt-2.5">
                當前全球物流網運行穩定速度提升，強烈建議關注特定工程塑料與鋼材之短期市場價格波動，以便安排最優庫存。
              </p>
            </div>

            <div className="mt-4 pt-4 border-t border-gray-100">
              <div className="flex justify-between items-center mb-1.5">
                <span className="text-xs font-bold text-gray-500">全球運行效率</span>
                <span className="text-xs font-extrabold text-gray-950 bg-gray-100 px-1.5 py-0.5 rounded">82%</span>
              </div>
              <div className="w-full bg-gray-100 h-2.5 rounded-full overflow-hidden">
                <div className="bg-slate-900 h-full rounded-full transition-all duration-1000" style={{ width: "82%" }}></div>
              </div>
            </div>

            <button 
              onClick={() => setShowDetailReport(true)}
              className="w-full mt-4 py-2.5 bg-gray-50 hover:bg-gray-100 border border-gray-200 text-xs font-bold text-gray-900 rounded-lg transition-colors cursor-pointer"
            >
              查看詳細報告
            </button>
          </div>
        </div>
      </section>

      {/* Quick Access Actions */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <button 
          onClick={() => onSwitchTab("智能媒合")}
          className="flex items-center justify-between p-4 bg-white border border-gray-200 hover:border-gray-300 rounded-xl hover:shadow-md transition-all group cursor-pointer text-left"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-indigo-50 text-indigo-700 flex items-center justify-center border border-indigo-100">
              <Network className="h-5 w-5" />
            </div>
            <div>
              <span className="block text-sm font-bold text-gray-950">產業對接</span>
              <span className="text-xs text-gray-500">快速媒合上下游企業</span>
            </div>
          </div>
          <ChevronRight className="h-4 w-4 text-gray-400 group-hover:text-gray-900 transition-colors" />
        </button>

        <button 
          onClick={() => onSwitchTab("智能媒合")}
          className="flex items-center justify-between p-4 bg-white border border-gray-200 hover:border-gray-300 rounded-xl hover:shadow-md transition-all group cursor-pointer text-left"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-emerald-50 text-emerald-700 flex items-center justify-center border border-emerald-100">
              <Handshake className="h-5 w-5" />
            </div>
            <div>
              <span className="block text-sm font-bold text-gray-950">供應商媒合</span>
              <span className="text-xs text-gray-500">AI 精準推薦優質商源</span>
            </div>
          </div>
          <ChevronRight className="h-4 w-4 text-gray-400 group-hover:text-gray-900 transition-colors" />
        </button>

        <button 
          onClick={() => onSwitchTab("AI助理")}
          className="flex items-center justify-between p-4 bg-white border border-gray-200 hover:border-gray-300 rounded-xl hover:shadow-md transition-all group cursor-pointer text-left"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-amber-50 text-amber-700 flex items-center justify-center border border-amber-100 border-dashed">
              <span className="material-symbols-outlined text-[20px]">smart_toy</span>
            </div>
            <div>
              <span className="block text-sm font-bold text-gray-950">AI 合約客服助理</span>
              <span className="text-xs text-gray-500">24/7 法務條文與定價評估</span>
            </div>
          </div>
          <ChevronRight className="h-4 w-4 text-gray-400 group-hover:text-gray-900 transition-colors" />
        </button>
      </section>

      {/* Live Markets Section */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-bold text-gray-900">Live Markets 實時行情</h3>
          <button 
            onClick={() => onSwitchTab("產品列表")}
            className="text-xs font-bold text-gray-500 hover:text-black transition-colors"
          >
            瀏覽所有類別
          </button>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Farm Agriculture */}
          <div 
            onClick={() => {
              onSelectCommodity("農產");
              onSwitchTab("產品列表");
            }}
            className="bg-white p-4 rounded-xl border border-gray-200 hover:border-gray-300 shadow-sm hover:shadow-md transition-all cursor-pointer group text-left"
          >
            <div className="flex justify-between items-start mb-3">
              <div className="p-2 bg-emerald-50 rounded-lg text-emerald-700">
                <Leaf className="h-4 w-4" />
            </div>
              <span className={`text-[10px] font-mono border px-1.5 py-0.5 rounded font-bold ${
                marketPrices["玉米 (US)"].isPositive
                  ? "text-emerald-600 bg-emerald-50 border-emerald-100"
                  : "text-red-600 bg-red-50 border-red-100"
              }`}>
                {marketPrices["玉米 (US)"].changePercent}
              </span>
            </div>
            <h5 className="text-sm font-extrabold text-gray-900 group-hover:text-blue-700 transition-colors">
              大宗農產
            </h5>
            <div className="mt-3 space-y-1 text-xs">
              <div className="flex justify-between">
                <span className="text-gray-500">玉米 (US)</span>
                <span className="font-mono font-bold">{marketPrices["玉米 (US)"].price}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">大豆 (BR)</span>
                <span className="font-mono font-bold">{marketPrices["大豆 (BR)"].price}</span>
              </div>
            </div>
          </div>

          {/* Metals & Steel */}
          <div 
            onClick={() => {
              onSelectCommodity("金屬");
              onSwitchTab("產品列表");
            }}
            className="bg-white p-4 rounded-xl border border-gray-200 hover:border-gray-300 shadow-sm hover:shadow-md transition-all cursor-pointer group text-left"
          >
            <div className="flex justify-between items-start mb-3">
              <div className="p-2 bg-indigo-50 rounded-lg text-indigo-700">
                <Construction className="h-4 w-4" />
              </div>
              <span className={`text-[10px] font-mono border px-1.5 py-0.5 rounded font-bold ${
                marketPrices["熱軋鋼捲"].isPositive
                  ? "text-emerald-600 bg-emerald-50 border-emerald-100"
                  : "text-red-600 bg-red-50 border-red-100"
              }`}>
                {marketPrices["熱軋鋼捲"].changePercent}
              </span>
            </div>
            <h5 className="text-sm font-extrabold text-gray-900 group-hover:text-blue-700 transition-colors">
              金屬鋼材
            </h5>
            <div className="mt-3 space-y-1 text-xs">
              <div className="flex justify-between">
                <span className="text-gray-500">熱軋鋼捲</span>
                <span className="font-mono font-bold">{marketPrices["熱軋鋼捲"].price}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">鋁錠 (LME)</span>
                <span className="font-mono font-bold">{marketPrices["鋁錠 (LME)"].price}</span>
              </div>
            </div>
          </div>

          {/* Chemical Plastics */}
          <div 
            onClick={() => {
              onSelectCommodity("塑料");
              onSwitchTab("產品列表");
            }}
            className="bg-white p-4 rounded-xl border border-gray-200 hover:border-gray-300 shadow-sm hover:shadow-md transition-all cursor-pointer group text-left"
          >
            <div className="flex justify-between items-start mb-3">
              <div className="p-2 bg-purple-50 rounded-lg text-purple-700">
                <FlaskConical className="h-4 w-4" />
              </div>
              <span className={`text-[10px] font-mono border px-1.5 py-0.5 rounded font-bold ${
                marketPrices["聚乙烯 (PE)"].isPositive
                  ? "text-emerald-600 bg-emerald-50 border-emerald-100"
                  : "text-red-600 bg-red-50 border-red-100"
              }`}>
                {marketPrices["聚乙烯 (PE)"].changePercent}
              </span>
            </div>
            <h5 className="text-sm font-extrabold text-gray-900 group-hover:text-blue-700 transition-colors">
              化工塑料
            </h5>
            <div className="mt-3 space-y-1 text-xs">
              <div className="flex justify-between">
                <span className="text-gray-500">聚乙烯 (PE)</span>
                <span className="font-mono font-bold">{marketPrices["聚乙烯 (PE)"].price}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">苯乙烯 (SM)</span>
                <span className="font-mono font-bold">{marketPrices["苯乙烯 (SM)"].price}</span>
              </div>
            </div>
          </div>

          {/* Electronics components */}
          <div 
            onClick={() => {
              onSelectCommodity("電子");
              onSwitchTab("產品列表");
            }}
            className="bg-white p-4 rounded-xl border border-gray-200 hover:border-gray-300 shadow-sm hover:shadow-md transition-all cursor-pointer group text-left"
          >
            <div className="flex justify-between items-start mb-3">
              <div className="p-2 bg-amber-50 rounded-lg text-amber-700">
                <Cpu className="h-4 w-4" />
              </div>
              <span className={`text-[10px] font-mono border px-1.5 py-0.5 rounded font-bold ${
                marketPrices["DRAM 核心"].isPositive
                  ? "text-emerald-600 bg-emerald-50 border-emerald-100"
                  : "text-red-600 bg-red-50 border-red-100"
              }`}>
                {marketPrices["DRAM 核心"].changePercent}
              </span>
            </div>
            <h5 className="text-sm font-extrabold text-gray-900 group-hover:text-blue-700 transition-colors">
              電子零組件
            </h5>
            <div className="mt-3 space-y-1 text-xs">
              <div className="flex justify-between">
                <span className="text-gray-500">DRAM 核心</span>
                <span className="font-mono font-bold">{marketPrices["DRAM 核心"].price}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">NAND Flash</span>
                <span className="font-mono font-bold">{marketPrices["NAND Flash"].price}</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Industrial Insights & AI advice */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
        {/* Industry dynamics news */}
        <div className="space-y-4">
          <h3 className="text-lg font-bold text-gray-900">產業動態精選</h3>
          
          <div className="space-y-4 max-h-[500px] overflow-y-auto pr-2 custom-scroll">
            {news.map((article) => (
              <article 
                key={article.id || article.title} 
                onClick={() => article.link && window.open(article.link, "_blank")}
                className="flex gap-4 group cursor-pointer border-b border-gray-100 pb-4"
              >
                <div className="w-24 h-24 shrink-0 overflow-hidden rounded-lg bg-gray-150 border border-gray-200">
                  <img 
                    className="w-full h-full object-cover transition-transform group-hover:scale-110" 
                    alt={article.alt || article.title} 
                    referrerPolicy="no-referrer"
                    src={article.image} 
                  />
                </div>
                <div className="flex flex-col justify-center text-left">
                  <span className="text-[10px] font-bold tracking-wider text-slate-500 uppercase mb-1">
                    {article.category} • {article.time}
                  </span>
                  <h4 className="text-sm font-bold text-gray-900 group-hover:text-blue-600 transition-colors line-clamp-2">
                    {article.title}
                  </h4>
                </div>
              </article>
            ))}
          </div>
        </div>

        {/* AI采购建议 */}
        <div className="bg-slate-100 p-6 rounded-xl border border-gray-200 text-left space-y-4 relative overflow-hidden shadow-sm">
          <div className="z-10 relative space-y-3">
            <div className="flex items-center gap-1.5 text-amber-800">
              <Bolt className="h-5 w-5 text-amber-500 fill-amber-500" />
              <h3 className="text-base font-bold text-gray-950">智慧採購建議</h3>
            </div>
            
            <p className="text-xs text-gray-600 leading-relaxed">
              基於本系統的 AI 預測模型分析，未來兩週化工原料及高耐熱射出的塑料價格有微幅回調風險，建議您的工廠暫緩大規模補貨，維持安全水位即可。
            </p>

            <div className="flex gap-2">
              <span className="px-2 py-0.5 bg-gray-200 text-gray-700 font-mono text-[10px] uppercase font-bold rounded">
                #策略性採購
              </span>
              <span className="px-2 py-0.5 bg-gray-200 text-gray-700 font-mono text-[10px] uppercase font-bold rounded">
                #風險管控
              </span>
            </div>

            <div className="pt-2">
              {purchaseAdviceAccepted ? (
                <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 p-2.5 rounded-lg text-xs font-semibold">
                  ✓ 分析單已發送至您的會員信箱！
                </div>
              ) : (
                <button 
                  onClick={() => setPurchaseAdviceAccepted(true)}
                  className="px-5 py-2.5 bg-black text-white hover:bg-neutral-800 text-xs font-bold rounded-lg transition-all"
                >
                  獲取完整分析單
                </button>
              )}
            </div>
          </div>
          
          {/* Subtle background icon decoration */}
          <div className="absolute -right-4 -bottom-6 text-slate-1D00 opacity-5 select-none pointer-events-none rotate-12">
            <span className="material-symbols-outlined text-[130px]">smart_toy</span>
          </div>
        </div>
      </section>

      {/* Detail Report Dialog Modal */}
      <AnimatePresence>
        {showDetailReport && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black/60 backdrop-blur-sm"
              onClick={() => setShowDetailReport(false)}
            />
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="relative bg-white border border-gray-200 rounded-xl p-6 max-w-lg w-full text-left shadow-2xl z-10"
            >
              <h3 className="text-lg font-bold text-gray-950 flex items-center gap-2">
                <span className="material-symbols-outlined text-blue-600">receipt_long</span>
                智慧供應鏈運行深度報告
              </h3>
              <p className="text-xs text-gray-500 mt-1">更新時間：{new Date().toLocaleDateString()} 12:00 UTC</p>
              
              <div className="mt-4 space-y-4 text-xs text-gray-600 leading-relaxed">
                <div>
                  <h4 className="font-bold text-gray-950 text-xs">◎ 全球海運指數偏緊分析</h4>
                  <p>主要貨櫃航道效率 score 目前在 82% 徘徊，主因受海峽環境局勢以及美東、歐盟港口通關檢疫時間延長。航運報價上升 2.4%，但預計本季度末能有所緩和。</p>
                </div>
                <div>
                  <h4 className="font-bold text-gray-950 text-xs">◎ 金屬不鏽鋼供應鏈</h4>
                  <p>近期不鏽鋼卷（LME 基價）受到工業裝備升级採購影響有回升跡象。現貨報價維持在 $4,280/ton，建議中下游精準媒合「巨鋼實業」或「利華金屬」之長期合約合規保障，防範單期大波動。</p>
                </div>
                <div>
                  <h4 className="font-bold text-gray-950 text-xs">◎ 智慧物流應對策略</h4>
                  <p>1. 重點採購合約建立價格彈性機制（波動閥值維持在 15% 佳）。<br />2. 環保關稅申報加徵環節，建議提前申報，減輕進口碳稅帶來的利潤拉低。</p>
                </div>
              </div>

              <div className="mt-6 flex justify-end">
                <button 
                  onClick={() => setShowDetailReport(false)}
                  className="px-5 py-2 bg-black hover:bg-neutral-800 text-white font-bold text-xs rounded-lg transition-all"
                >
                  確認並關閉
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
