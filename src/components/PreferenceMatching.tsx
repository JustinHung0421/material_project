import React, { useState } from "react";
import { Sparkles, Check, Verified, Landmark, Star, Brain, Cpu, TrendingUp } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

export default function PreferenceMatching() {
  const [cycle, setCycle] = useState<"月" | "季" | "年">("月");
  const [budget, setBudget] = useState(50000);
  const [qualityWeight, setQualityWeight] = useState(60);
  const [priceWeight, setPriceWeight] = useState(30);
  const [deliveryWeight, setDeliveryWeight] = useState(10);
  
  const [isLoading, setIsLoading] = useState(false);
  const [showResults, setShowResults] = useState(false);

  // Dynamically calculated insight based on actual weight sliders
  const getDynamicInsight = () => {
    const highestWeight = Math.max(qualityWeight, priceWeight, deliveryWeight);
    if (highestWeight === qualityWeight) {
      return `基於您所配置的最高品質權重 (${qualityWeight}%)，K-Means 演算法自動將「Global Steel Corp」歸類為您的首選戰略夥伴。其 4.9 分的履約評級與固定報價合約，能最大化對沖未來的原材料波動。建議優先分配 60% 採購預算。`;
    } else if (highestWeight === priceWeight) {
      return `檢測到您配置了較高的性價比權重 (${priceWeight}%)。K-Means 聚類將「Precision Alloys Ltd.」歸為最高效益集群。其浮動定價機制（Floating）提供最具彈性的批發報價。推薦在本輪採購中追加 40% 的額度。`;
    } else {
      return `鑑於交期時效權重 (${deliveryWeight}%) 優於其他項目，聚類結果將「Swift Logis Asia」匹配為核心。其 Spot 現貨合約配載 5 天的超快物流，能完美防範供應鏈中斷風險，降低缺貨帶來的停工成本。`;
    }
  };

  const handleStartMatching = () => {
    setIsLoading(true);
    setTimeout(() => {
      setIsLoading(false);
      setShowResults(true);
    }, 1800);
  };

  const resetMatching = () => {
    setShowResults(false);
  };

  return (
    <div className="space-y-6 animate-fade-in text-left">
      {/* Loading Overlay */}
      <AnimatePresence>
        {isLoading && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-slate-900/80 backdrop-blur-md z-[100] flex flex-col items-center justify-center p-4 text-center"
          >
            <div className="space-y-4">
              <div className="inline-block w-14 h-14 border-4 border-white border-t-transparent rounded-full animate-spin"></div>
              <p className="text-xl font-bold text-white tracking-wide">供應鏈智慧運作中...</p>
              <p className="text-xs text-blue-200 animate-pulse">
                正在執行 K-Means 聚類分析、商源風險評估與權重加權優化
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Step Indicator */}
      <div className="flex justify-between items-center bg-white p-4 rounded-xl border border-gray-100 shadow-xs">
        <div className="flex items-center gap-2">
          <div className={`w-7 h-7 rounded-full text-xs font-bold flex items-center justify-center transition-all ${
            showResults ? "bg-emerald-500 text-white" : "bg-black text-white"
          }`}>
            {showResults ? <Check className="h-4 w-4" /> : "1"}
          </div>
          <span className={`text-xs font-bold ${showResults ? "text-emerald-600" : "text-black"}`}>
            偏好配置
          </span>
        </div>
        <div className={`h-[1px] flex-grow mx-4 transition-all ${showResults ? "bg-emerald-500" : "bg-gray-200"}`} />
        <div className="flex items-center gap-2">
          <div className={`w-7 h-7 rounded-full text-xs font-bold flex items-center justify-center border transition-all ${
            showResults ? "bg-black text-white" : "border-gray-300 text-gray-400"
          }`}>
            2
          </div>
          <span className={`text-xs font-bold ${showResults ? "text-black" : "text-gray-400"}`}>
            方案生成
          </span>
        </div>
      </div>

      {!showResults ? (
        /* Configuration Inputs Form */
        <section className="bg-white rounded-xl p-6 border border-gray-200 shadow-sm space-y-6">
          <div className="space-y-1">
            <h2 className="text-xl md:text-2xl font-bold tracking-tight text-gray-900">
              採購偏好配置
            </h2>
            <p className="text-xs text-gray-500">
              透過先進的 K-Means 收斂集群演算法，我們將在海量供應鏈名錄中，精準篩選及推薦最安全與划算的簽約名單。
            </p>
          </div>

          <form className="space-y-6" onSubmit={(e) => e.preventDefault()}>
            {/* Step 1: Cycle Button select */}
            <div className="space-y-3">
              <label className="inline-block text-[10px] font-bold text-gray-100 bg-slate-900 px-2 py-0.5 rounded tracking-wide uppercase">
                步驟 01. 採購週期
              </label>
              <div className="grid grid-cols-3 gap-3">
                {(["月", "季", "年"] as const).map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setCycle(t)}
                    className={`py-3 text-center text-xs font-bold rounded-lg border transition-all cursor-pointer ${
                      cycle === t
                        ? "border-black bg-blue-50/50 text-black shadow-sm scale-98"
                        : "border-gray-200 text-gray-500 hover:bg-gray-50"
                    }`}
                  >
                    按{t}度
                  </button>
                ))}
              </div>
            </div>

            {/* Step 2: Budget Slider */}
            <div className="space-y-3">
              <div className="flex justify-between items-end">
                <label className="inline-block text-[10px] font-bold text-gray-100 bg-slate-900 px-2 py-0.5 rounded tracking-wide uppercase">
                  步驟 02. 單次預算規模 (USD)
                </label>
                <span className="font-mono text-base font-bold text-black bg-slate-50 border border-neutral-200 px-2.5 py-0.5 rounded">
                  ${budget.toLocaleString()}
                </span>
              </div>
              <input
                type="range"
                min="10000"
                max="1000000"
                step="5000"
                value={budget}
                onChange={(e) => setBudget(Number(e.target.value))}
                className="w-full h-1.5 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-black"
              />
              <div className="flex justify-between text-[10px] text-gray-400 font-mono">
                <span>$10k</span>
                <span>$500k</span>
                <span>$1M+</span>
              </div>
            </div>

            {/* Step 3: Weight sliders */}
            <div className="space-y-3">
              <label className="inline-block text-[10px] font-bold text-gray-100 bg-slate-900 px-2 py-0.5 rounded tracking-wide uppercase">
                步驟 03. 策略權重分配
              </label>

              <div className="bg-slate-50 p-4 rounded-xl border border-gray-150 space-y-4">
                {/* Quality */}
                <div className="space-y-1">
                  <div className="flex justify-between items-center text-xs">
                    <span className="font-bold flex items-center gap-1 text-gray-900">
                      <span className="material-symbols-outlined text-[16px]">verified</span>
                      品質優先
                    </span>
                    <span className="font-mono font-bold text-gray-900">{qualityWeight}%</span>
                  </div>
                  <input
                    type="range"
                    min="10"
                    max="80"
                    value={qualityWeight}
                    onChange={(e) => setQualityWeight(Number(e.target.value))}
                    className="w-full h-1 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-black"
                  />
                </div>

                {/* Price */}
                <div className="space-y-1">
                  <div className="flex justify-between items-center text-xs">
                    <span className="font-bold flex items-center gap-1 text-gray-900">
                      <span className="material-symbols-outlined text-[16px]">payments</span>
                      性價比
                    </span>
                    <span className="font-mono font-bold text-gray-900">{priceWeight}%</span>
                  </div>
                  <input
                    type="range"
                    min="10"
                    max="80"
                    value={priceWeight}
                    onChange={(e) => setPriceWeight(Number(e.target.value))}
                    className="w-full h-1 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-black"
                  />
                </div>

                {/* Delivery */}
                <div className="space-y-1">
                  <div className="flex justify-between items-center text-xs">
                    <span className="font-bold flex items-center gap-1 text-gray-900">
                      <span className="material-symbols-outlined text-[16px]">schedule</span>
                      交期時效
                    </span>
                    <span className="font-mono font-bold text-gray-900">{deliveryWeight}%</span>
                  </div>
                  <input
                    type="range"
                    min="10"
                    max="80"
                    value={deliveryWeight}
                    onChange={(e) => setDeliveryWeight(Number(e.target.value))}
                    className="w-full h-1 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-black"
                  />
                </div>
              </div>
            </div>

            {/* Run Button */}
            <button
              onClick={handleStartMatching}
              className="w-full py-4 bg-black text-white hover:bg-slate-900 font-bold text-sm tracking-wide rounded-lg flex items-center justify-center gap-2 cursor-pointer shadow-sm active:scale-98"
            >
              <Sparkles className="h-4 w-4 animate-spin" />
              <span>執行 AI 智能媒合</span>
            </button>
          </form>
        </section>
      ) : (
        /* Matching generated results */
        <section className="space-y-6">
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <h2 className="text-xl font-bold text-gray-900">精準媒合方案</h2>
              <p className="text-xs text-gray-500">基於設定：週期【{cycle}】/ 規模【${budget.toLocaleString()}】</p>
            </div>
            <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-100 px-3 py-1 rounded-full uppercase tracking-wider">
              K-Means 聚類運行成功
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Card 1 */}
            <div className="bg-white border border-gray-200 rounded-xl p-4 shadow-sm hover:shadow-md transition-all relative overflow-hidden flex flex-col justify-between">
              {/* Top rating badge */}
              <div className="absolute top-0 right-0 bg-black text-white text-[10px] px-2.5 py-1 rounded-bl-lg font-mono font-bold">
                98% Match
              </div>

              <div>
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-10 h-10 rounded-lg bg-cover bg-center border border-gray-150" 
                    style={{ backgroundImage: `url('https://lh3.googleusercontent.com/aida-public/AB6AXuC0UYj4zAWH3zvQxESvkKWhNlAYLbH_J-ClAbm1nImA4NAfF22b-UUUyRl1shX2OqN6DkSPUDP4jqthPY-f9-tqZ5bjmzG1EuvGkeTckhCRQ-vtBzkfvEZ7Hm0olTa7B31KCIkanXfwgT3oomlFo0-n4XTFHckyz5GCQa9y1ZsHqYgwmOqcxFTJoN--lJpKpNIe6sDNyxmEWyLPvcX33ZuuArLkTtW9Id1ti41I__RKaIMzxeRWe4aau3GUC-hyY0uYKPdcHPTZW9xv')` }}
                  />
                  <div>
                    <h3 className="font-extrabold text-sm text-gray-950">Global Steel Corp</h3>
                    <p className="text-[10px] font-bold text-blue-600 bg-blue-50 w-fit px-1 rounded">首選戰略夥伴</p>
                  </div>
                </div>

                <div className="space-y-1.5 text-xs border-t border-gray-100 pt-3">
                  <div className="flex justify-between">
                    <span className="text-gray-500">合約類型</span>
                    <span className="font-semibold text-gray-900">Fixed (固定長期)</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">物流週期</span>
                    <span className="font-semibold text-gray-900">14 Days</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-500">履約評分</span>
                    <span className="font-bold text-gray-900 flex items-center font-mono">
                      <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400 mr-0.5" />
                      4.9/5.0
                    </span>
                  </div>
                </div>
              </div>

              <button className="w-full mt-4 py-1.5 border border-black hover:bg-black hover:text-white text-black text-xs font-bold rounded transition-all cursor-pointer">
                快速詢價
              </button>
            </div>

            {/* Card 2 */}
            <div className="bg-white border border-gray-200 rounded-xl p-4 shadow-sm hover:shadow-md transition-all relative overflow-hidden flex flex-col justify-between">
              <div className="absolute top-0 right-0 bg-black text-white text-[10px] px-2.5 py-1 rounded-bl-lg font-mono font-bold">
                92% Match
              </div>

              <div>
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-10 h-10 rounded-lg bg-cover bg-center border border-gray-150" 
                    style={{ backgroundImage: `url('https://lh3.googleusercontent.com/aida-public/AB6AXuClaz9cXs796OlpEp1Kvzu2UVy56BocnsE2rSAQ0trmLpYQc9mylyqK4uCGVcBMRGBPuLShLmHHSmEJ9sof1ieSxOCER-D2cJmH6B-qnopr2BqUyKIELF-mfegTVWb622DmuEGqx-WWX1_sbK31FlygSS9FHo_mY3TNfpZ7uImaUs2XnNPvTiITxn8lhZ3d4-NbEadvptxS3qlFq0sNXNyiVb89xXXQuoRngQLxtRkN_uwCLoYSkLp6vZ_1jFQNSzIl988BmVvOWtBd')` }}
                  />
                  <div>
                    <h3 className="font-extrabold text-sm text-gray-950">Precision Alloys Ltd.</h3>
                    <p className="text-[10px] font-bold text-emerald-600 bg-emerald-50 w-fit px-1 rounded">性價比最優</p>
                  </div>
                </div>

                <div className="space-y-1.5 text-xs border-t border-gray-100 pt-3">
                  <div className="flex justify-between">
                    <span className="text-gray-500">合約類型</span>
                    <span className="font-semibold text-gray-900">Floating (浮動單價)</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">物流週期</span>
                    <span className="font-semibold text-gray-900">21 Days</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-500">履約評分</span>
                    <span className="font-bold text-gray-900 flex items-center font-mono">
                      <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400 mr-0.5" />
                      4.7/5.0
                    </span>
                  </div>
                </div>
              </div>

              <button className="w-full mt-4 py-1.5 border border-black hover:bg-black hover:text-white text-black text-xs font-bold rounded transition-all cursor-pointer">
                快速詢價
              </button>
            </div>

            {/* Card 3 */}
            <div className="bg-white border border-gray-200 rounded-xl p-4 shadow-sm hover:shadow-md transition-all relative overflow-hidden flex flex-col justify-between">
              <div className="absolute top-0 right-0 bg-black text-white text-[10px] px-2.5 py-1 rounded-bl-lg font-mono font-bold">
                85% Match
              </div>

              <div>
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-10 h-10 rounded-lg bg-cover bg-center border border-gray-150" 
                    style={{ backgroundImage: `url('https://lh3.googleusercontent.com/aida-public/AB6AXuB2VQOhMesat2Rw8gfpOLowrmU42_c2Oe0HuvTvxtAJnMPFoRVOwQv_Cfr89vRM9BRjrQgZ2SiMg9gr2jw1FI-iCJuRs32DA0LAeRNXTdE__WD-Fs5Oza5BMgPIupDG7HCZHkt78WCsgVym1TIxXTj-wNJYwPhc6U-H4xHnKKCQ9v0uMwgx3NkHQv1iYwpthYyERcJxjHcYfnxxMEELxcqitPvGrTaA37tFu1BPNqg_3riM0Y8YWyDrDEb_qaK4itUGoHCQlkUK5XCC')` }}
                  />
                  <div>
                    <h3 className="font-extrabold text-sm text-gray-950">Swift Logis Asia</h3>
                    <p className="text-[10px] font-bold text-amber-600 bg-amber-50 w-fit px-1 rounded">極速交期方案</p>
                  </div>
                </div>

                <div className="space-y-1.5 text-xs border-t border-gray-100 pt-3">
                  <div className="flex justify-between">
                    <span className="text-gray-500">合約類型</span>
                    <span className="font-semibold text-gray-900">Spot (現貨極速)</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">物流週期</span>
                    <span className="font-semibold text-gray-900">5 Days</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-500">履約評分</span>
                    <span className="font-bold text-gray-900 flex items-center font-mono">
                      <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400 mr-0.5" />
                      4.5/5.0
                    </span>
                  </div>
                </div>
              </div>

              <button className="w-full mt-4 py-1.5 border border-black hover:bg-black hover:text-white text-black text-xs font-bold rounded transition-all cursor-pointer">
                快速詢價
              </button>
            </div>
          </div>

          {/* AI Depth Insight Box */}
          <div className="bg-slate-900 text-white p-5 rounded-xl border border-slate-800 space-y-3 shadow-md relative overflow-hidden">
            <div className="flex items-start gap-3 z-10 relative">
              <div className="bg-white/10 p-2 rounded-lg text-blue-400">
                <Brain className="h-5 w-5 animate-pulse" />
              </div>
              <div className="space-y-1 text-left">
                <h4 className="text-sm font-bold text-white flex items-center gap-1.5">
                  <span>AI 供應鏈深度洞察</span>
                </h4>
                <p className="text-slate-300 text-xs leading-relaxed font-normal">
                  {getDynamicInsight()}
                </p>
              </div>
            </div>

            <div className="absolute top-0 right-0 pointer-events-none opacity-5">
              <span className="material-symbols-outlined text-[130px]">analytics</span>
            </div>
          </div>

          <div className="flex gap-3 justify-end pt-2">
            <button 
              onClick={resetMatching}
              className="px-5 py-2.5 bg-gray-150 hover:bg-gray-200 text-xs font-bold text-gray-700 rounded-lg transition-colors cursor-pointer"
            >
              重新配置偏好
            </button>
          </div>
        </section>
      )}
    </div>
  );
}
