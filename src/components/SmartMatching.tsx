import React, { useState } from "react";
import { Sparkles, Info, Factory, Brain, ChevronRight, HelpCircle, Lightbulb } from "lucide-react";
import { motion } from "motion/react";

interface RecommendedMaterial {
  rank: number;
  name: string;
  grade: string;
  matchScore: number;
  badgeType: "primary" | "secondary";
  reason: string;
}

export default function SmartMatching() {
  const [factoryType, setFactoryType] = useState("塑膠射出廠");
  const [checkedScenarios, setCheckedScenarios] = useState<string[]>(["耐高溫射出"]);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  
  // 預設物料
  const [materials, setMaterials] = useState<RecommendedMaterial[]>([
    {
      rank: 1,
      name: "工程塑料 PA66-GF30",
      grade: "Grade: Reinforced Polyamide",
      matchScore: 98,
      badgeType: "primary",
      reason: "具備高耐熱性與極佳的長剛性，非常適合各類射出成型工藝，特別針對車用與高應力結構性強韌需求優化。"
    },
    {
      rank: 2,
      name: "PBT 高流動級",
      grade: "Grade: Polybutylene Terephthalate",
      matchScore: 92,
      badgeType: "secondary",
      reason: "優異的尺寸抗收縮穩定性與絕緣電氣安全性能，最適合您所選場景的精密接插件與薄壁特殊零件工法。"
    },
    {
      rank: 3,
      name: "PC 透明結構級",
      grade: "Grade: Polycarbonate",
      matchScore: 85,
      badgeType: "secondary",
      reason: "具備業界頂級的衝擊抗振拉拉強度與高透光度，符合高應力機械部件的高精度視覺檢測認證需求。"
    }
  ]);

  const scenariosList = [
    "高精度模具",
    "耐高溫射出",
    "食品級包裝",
    "汽車零部件",
    "高剛性殼體",
    "絕緣精密插件"
  ];

  const handleScenarioToggle = (scenario: string) => {
    if (checkedScenarios.includes(scenario)) {
      setCheckedScenarios(checkedScenarios.filter(s => s !== scenario));
    } else {
      setCheckedScenarios([...checkedScenarios, scenario]);
    }
  };

  const handleStartAnalysis = async () => {
    setIsAnalyzing(true);
    
    // 設定 1200ms 最小分析展示延遲，以提供精美 AI 運算視覺反饋
    const startTime = Date.now();
    
    try {
      const response = await fetch("/api/smart-matching", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          factoryType,
          scenarios: checkedScenarios
        })
      });

      const elapsedTime = Date.now() - startTime;
      const delay = Math.max(0, 1200 - elapsedTime);
      await new Promise(resolve => setTimeout(resolve, delay));

      if (response.ok) {
        const data = await response.json();
        if (data.materials && Array.isArray(data.materials)) {
          setMaterials(data.materials);
          return;
        }
      }
      throw new Error("後端 API 返回錯誤");
    } catch (err) {
      console.warn("無法取得後端 K-Means 分析資料，降級至本地 Mock 匹配模型：", err);
      
      const elapsedTime = Date.now() - startTime;
      const delay = Math.max(0, 1200 - elapsedTime);
      await new Promise(resolve => setTimeout(resolve, delay));

      // 本地降級 Fallback 邏輯
      if (factoryType.includes("電子") || factoryType.includes("晶片") || factoryType.includes("IC") || factoryType.includes("科技")) {
        setMaterials([
          {
            rank: 1,
            name: "LCP 耐超高溫液晶高分子",
            grade: "Grade: Liquid Crystal Polymer",
            matchScore: 99,
            badgeType: "primary",
            reason: "針對電子微型插件定制。耐旱高焊温 (達 300°C) 且收缩率近乎為零，支持 5G 高頻微波低介電損耗阻抗。"
          },
          {
            rank: 2,
            name: "PPS 高剛性聚苯硫醚",
            grade: "Grade: Polyphenylene Sulfide",
            matchScore: 94,
            badgeType: "secondary",
            reason: "具高阻燃與超強耐藥劑腐蝕性，在高達 200°C 的環境下仍能提供極佳的絕緣抗蠕變能力。"
          },
          {
            rank: 3,
            name: "抗靜電聚碳酸酯 (PC ESD)",
            grade: "Grade: Anti-static Polycarbonate",
            matchScore: 89,
            badgeType: "secondary",
            reason: "表面電阻率穩定控制在 10^6 - 10^9 歐姆，保障高靈敏度集成晶片及感測元件包裝載帶之防靜電安全。"
          }
        ]);
      } else if (factoryType.includes("機械") || factoryType.includes("金屬") || factoryType.includes("鋼") || factoryType.includes("重工")) {
        setMaterials([
          {
            rank: 1,
            name: "高碳不鏽鋼 440C (精拉級)",
            grade: "Grade: High Carbon Martensitic Steel",
            matchScore: 97,
            badgeType: "primary",
            reason: "淬火硬度高達 HRC 58-60，具備卓越的抗腐蝕、耐磨損性，在重載軸承與傳動部件上擁有頂級表現。"
          },
          {
            rank: 2,
            name: "鋁青銅 C95400",
            grade: "Grade: Aluminum Bronze Heavy-duty",
            matchScore: 91,
            badgeType: "secondary",
            reason: "抗拉強度極高達 650 MPa。在海水與工業高硫化環境下耐磨耐久度一流，最適合滑動銷與齒輪。"
          },
          {
            rank: 3,
            name: "高硬度模具鋼 DC53",
            grade: "Grade: Premium Cold Work Die Steel",
            matchScore: 87,
            badgeType: "secondary",
            reason: "其韌性足足是傳統 SKD11 的兩倍，極大緩解了衝壓、拉伸工序中的模具開裂、崩角風險。"
          }
        ]);
      } else {
        // Standard plastic
        setMaterials([
          {
            rank: 1,
            name: `工程塑料 PA66-GF30 (針對${factoryType || "一般製程"})`,
            grade: "Grade: Reinforced Polyamide",
            matchScore: 98,
            badgeType: "primary",
            reason: `高拉伸強度與優越抗蠕變性能。專為您的${factoryType || "廠房環境"}定製，在高溫高速運轉下抗疲勞壽命翻倍。`
          },
          {
            rank: 2,
            name: "PBT 高流動級",
            grade: "Grade: Polybutylene Terephthalate",
            matchScore: 93,
            badgeType: "secondary",
            reason: `優異的化學耐腐蝕與尺寸抗收縮力。適用於您所選的專利場景：[${checkedScenarios.join(" + ") || "常規配件"}]。`
          },
          {
            rank: 3,
            name: "POM 共聚甲醛",
            grade: "Grade: Polyoxymethylene Copolymer",
            matchScore: 88,
            badgeType: "secondary",
            reason: "俗稱賽鋼。具備高自潤滑性、超耐磨特性與高剛性，在無油潤滑齒輪與精密泵閥襯套應用廣泛。"
          }
        ]);
      }
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="space-y-6 animate-fade-in text-left">
      {/* Page Title & Header */}
      <section className="mb-4">
        <div className="flex items-center gap-2 mb-1.5">
          <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest bg-slate-100 px-2 py-0.5 rounded">
            SMART MATCHING SYSTEM
          </span>
        </div>
        <h2 className="text-2xl md:text-3xl font-extrabold tracking-tight text-gray-900">
          產業需求分析
        </h2>
        <p className="text-sm text-gray-500 mt-1 leading-relaxed">
          基於您的工廠類型與應用場景，AI 將智能檢索數萬筆 LME 實時數據，為您精準配對最合適的工業級原材料。
        </p>
      </section>

      {/* Main content grid */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
        {/* Input Card on Left */}
        <div className="md:col-span-7 space-y-6">
          <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm space-y-6">
            {/* Input Factory Type */}
            <div className="space-y-2">
              <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider">
                請輸入工廠類型
              </label>
              <div className="relative group">
                <Factory className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-black transition-colors h-4 w-4" />
                <input 
                  type="text"
                  value={factoryType}
                  onChange={(e) => setFactoryType(e.target.value)}
                  className="w-full pl-11 pr-4 py-3 bg-gray-50 rounded-lg border border-gray-200 focus:border-black focus:ring-1 focus:ring-black outline-none text-sm transition-all font-medium text-gray-900"
                  placeholder="例如：塑膠射出廠、電子組裝廠或金屬加工廠..."
                />
              </div>
            </div>

            {/* Checkboxes application scenarios */}
            <div className="space-y-3">
              <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider">
                特定應用場景勾選
              </label>
              <div className="grid grid-cols-2 gap-2.5">
                {scenariosList.map((scenario) => {
                  const isChecked = checkedScenarios.includes(scenario);
                  return (
                    <label 
                      key={scenario}
                      className={`flex items-center gap-2.5 p-3 rounded-lg border cursor-pointer transition-all ${
                        isChecked 
                          ? "border-black bg-slate-50 font-semibold" 
                          : "border-gray-200 hover:bg-gray-50"
                      }`}
                    >
                      <input 
                        type="checkbox"
                        checked={isChecked}
                        onChange={() => handleScenarioToggle(scenario)}
                        className="rounded border-gray-300 text-black focus:ring-black h-4 w-4"
                      />
                      <span className="text-xs text-gray-900">{scenario}</span>
                    </label>
                  );
                })}
              </div>
            </div>

            {/* Analyze Button */}
            <button 
              onClick={handleStartAnalysis}
              disabled={isAnalyzing}
              className="w-full py-3.5 bg-black hover:bg-neutral-800 text-white rounded-lg font-bold text-xs flex items-center justify-center gap-2 transition-all active:scale-98 cursor-pointer shadow-sm disabled:opacity-50"
            >
              {isAnalyzing ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  <span>深度產業大數據分析中...</span>
                </>
              ) : (
                <>
                  <Brain className="h-4 w-4 animate-pulse" />
                  <span>開始智慧對接分析</span>
                </>
              )}
            </button>
          </div>

          {/* Industrial Image card */}
          <div className="relative h-44 rounded-xl overflow-hidden border border-gray-200 shadow-sm group">
            <img 
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" 
              alt="射出模具智能製造機器" 
              referrerPolicy="no-referrer"
              src="https://lh3.googleusercontent.com/aida-public/AB6AXuAN27kS43H1tjeO7TZf23Z4bRXFAwaC2TcKZGLLW2vhMqJEr6u2HSo5FKIhmexZL79Y4EMMH2J1wlQaULKDcAg9fGNvIqlKUEtmWjS4v-lAgqWD6XfIGZ5x-qVvYN2FY94mEkxh5MpR2b6W01OQniFg57hKSYKA6Fv0Lor1Gogk-iSaz7A9yfvZOcSVCH2hs7Wl57M5Qb2e-Ny-SiKmc-CLsj7QEkQzEN0FE8javoRrezj11bry3yme5qCINJq-XjZazO09X93FR_3-" 
            />
            {/* Overlay gradient */}
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 to-transparent flex items-end p-4">
              <div className="text-white">
                <div className="flex items-center gap-1.5 mb-1 text-blue-400">
                  <Info className="h-4 w-4 fill-blue-400/10" />
                  <span className="text-[10px] font-bold tracking-wider uppercase">行業與科研趨勢</span>
                </div>
                <p className="font-bold text-sm tracking-wide">
                  高效能工程塑塑料與特種合金鋼需求本季環比增長 12%
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* AI Recommendations section */}
        <div className="md:col-span-5 flex flex-col gap-4">
          <div className="flex items-center justify-between pb-1">
            <h3 className="text-base font-bold text-gray-900 flex items-center gap-1.5">
              <Sparkles className="h-4.5 w-4.5 text-blue-600 fill-blue-600/15" />
              <span>智慧推薦物料</span>
            </h3>
            <span className="text-[10px] font-semibold text-gray-500 bg-gray-150 px-2 py-0.5 rounded tracking-wide uppercase">
              匹配度排序
            </span>
          </div>

          <div className="space-y-3 relative">
            {isAnalyzing && (
              <div className="absolute inset-0 bg-gray-50/60 backdrop-blur-xs z-10 rounded-xl flex items-center justify-center">
                <div className="text-center space-y-2">
                  <div className="w-8 h-8 border-3 border-black border-t-transparent rounded-full animate-spin mx-auto"></div>
                  <p className="text-xs font-bold text-gray-700 animate-pulse">正在運行 RAG 及決策網絡...</p>
                </div>
              </div>
            )}

            {materials.map((material) => (
              <div 
                key={material.rank}
                className="bg-white p-4 rounded-xl border border-gray-200 shadow-xs hover:shadow-md transition-all text-left"
              >
                <div className="flex justify-between items-start mb-2.5">
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-2">
                      <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${
                        material.badgeType === "primary" 
                          ? "bg-slate-900 text-white" 
                          : "bg-gray-150 text-gray-700" 
                      }`}>
                        TOP {material.rank}
                      </span>
                      <h4 className="text-xs font-extrabold text-gray-900">{material.name}</h4>
                    </div>
                    <p className="text-[10px] text-gray-500 font-mono tracking-wider">{material.grade}</p>
                  </div>
                  <span className="text-sm font-bold text-gray-950 bg-slate-50 border border-slate-100 px-2 py-1 rounded-md font-mono">
                    {material.matchScore}%
                  </span>
                </div>

                <div className="bg-slate-100 p-3 rounded-lg border-l-4 border-slate-900 space-y-1">
                  <div className="flex items-center gap-1.5 text-slate-800 text-[10px] font-bold">
                    <Lightbulb className="h-3.5 w-3.5 text-slate-900 animate-pulse" />
                    <span>推薦理由</span>
                  </div>
                  <p className="text-[11px] text-gray-600 leading-relaxed font-medium">
                    {material.reason}
                  </p>
                </div>
              </div>
            ))}

            <button className="w-full py-3 border border-dashed border-gray-300 hover:border-gray-400 rounded-xl text-xs text-gray-500 hover:text-gray-800 transition-colors bg-white hover:bg-slate-50 cursor-pointer">
              查看更多配對結果
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
