import React, { useState } from "react";
import { Search, Info, TrendingUp, TrendingDown, Star, ShoppingCart, ShieldCheck, ArrowUpRight, HelpCircle, UserCheck } from "lucide-react";
import { motion } from "motion/react";

interface ProductSelectorProps {
  initialCategory: string;
}

export default function ProductNavigator({ initialCategory }: ProductSelectorProps) {
  const [selectedCategory, setSelectedCategory] = useState(initialCategory || "金屬");
  const [selectedSubTab, setSelectedSubTab] = useState("不鏽鋼");
  const [searchQuery, setSearchQuery] = useState("");
  const [showOrderPanel, setShowOrderPanel] = useState(false);
  const [orderedItem, setOrderedItem] = useState("");

  const categories = ["農產", "金屬", "塑料", "電子", "化工"];
  const subTabs: Record<string, string[]> = {
    "金屬": ["不鏽鋼", "鋁合金", "銅材"],
    "農產": ["大豆", "玉米", "小麥"],
    "塑料": ["PC 工程塑料", "PBT 高流動", "PET 薄膜級"],
    "電子": ["DRAM 晶片", "NAND 模組", "PCB 多層板"],
    "化工": ["苯乙烯", "聚乙烯", "環氧樹脂"]
  };

  const handleCategoryChange = (cat: string) => {
    setSelectedCategory(cat);
    const subs = subTabs[cat] || [];
    if (subs.length > 0) {
      setSelectedSubTab(subs[0]);
    }
  };

  // Click on Buy triggers order placing modal
  const handleBuyNow = (name: string, price: string) => {
    setOrderedItem(name);
    setShowOrderPanel(true);
  };

  // Dynamic values tailored based on category & sub tab
  const getProductData = () => {
    if (selectedCategory === "金屬" && selectedSubTab === "不鏽鋼") {
      return {
        item1: {
          name: "304 不鏽鋼板 (3mm)",
          price: "$4,280",
          change: "+2.4%",
          isUp: true,
          chartPath: "M0,80 Q50,70 100,85 T200,60 T300,40 T400,20",
          desc: "常用於食品加工、醫療器械高溫耐腐蝕結構部件。"
        },
        item2: {
          name: "不鏽鋼 316 捲帶",
          price: "$5,150",
          change: "-0.8%",
          isUp: false,
          desc: "添加 Mo 元素，對氯化物大氣具優秀之抗腐蝕，屬海洋高鹽霧規格。"
        },
        suppliers: [
          { id: "J", name: "巨鋼實業", rating: 4.9, status: "充足" as const, price: 4250, avatarLetter: "J" },
          { id: "L", name: "利華金屬", rating: 4.7, status: "緊張" as const, price: 4310, avatarLetter: "L" }
        ],
        shipping: "14.2 噸",
        queries: "32 筆"
      };
    } else if (selectedCategory === "金屬" && selectedSubTab === "鋁合金") {
      return {
        item1: {
          name: "6061-T6 精密鋁合金板",
          price: "$2,890",
          change: "+1.9%",
          isUp: true,
          chartPath: "M0,90 Q50,80 100,70 T200,85 T300,50 T400,30",
          desc: "高強度、優越可焊接性，航天及自動化精密模具首選。"
        },
        item2: {
          name: "鋁捲 5052 防鏽級",
          price: "$3,120",
          change: "-1.2%",
          isUp: false,
          desc: "對海水環境防鏽力卓越，適合常規殼體拉伸及折彎件。"
        },
        suppliers: [
          { id: "S", name: "上合鋁業", rating: 4.8, status: "充足" as const, price: 2850, avatarLetter: "S" },
          { id: "H", name: "華陽精密", rating: 4.6, status: "緊張" as const, price: 2900, avatarLetter: "H" }
        ],
        shipping: "8.5 噸",
        queries: "18 筆"
      };
    } else if (selectedCategory === "金屬" && selectedSubTab === "銅材") {
      return {
        item1: {
          name: "C1100 紅銅排 (純銅)",
          price: "$8,450",
          change: "+3.6%",
          isUp: true,
          chartPath: "M0,95 Q50,60 100,80 T200,50 T300,35 T400,10",
          desc: "高電導率與熱導率。專用於配電箱匯流排、散熱鰭片。"
        },
        item2: {
          name: "HPb59-1 黃銅棒",
          price: "$6,220",
          change: "+0.5%",
          isUp: true,
          desc: "優異切削加工性，適用於氣動閥體、高精密螺牙水暖銅件。"
        },
        suppliers: [
          { id: "F", name: "富山銅業", rating: 4.9, status: "充足" as const, price: 8400, avatarLetter: "F" },
          { id: "D", name: "大亞金屬", rating: 4.5, status: "缺貨" as const, price: 8600, avatarLetter: "D" }
        ],
        shipping: "5.4 噸",
        queries: "11 筆"
      };
    } else {
      // General fallbacks for categories like Agriculture or Plastics
      return {
        item1: {
          name: `${selectedSubTab} 精選優級`,
          price: "$1,350",
          change: "-0.5%",
          isUp: false,
          chartPath: "M0,50 Q50,60 100,55 T200,70 T300,60 T400,50",
          desc: "經 AI 安全檢驗篩選，符合國家一級工業或食用材料指標。"
        },
        item2: {
          name: `${selectedSubTab} 次級配方`,
          price: "$890",
          change: "+1.2%",
          isUp: true,
          desc: "兼顧預算與基礎物理機械耐久性，符合高韌性高性價比需求。"
        },
        suppliers: [
          { id: "M", name: "茂達實業", rating: 4.8, status: "充足" as const, price: 1320, avatarLetter: "M" },
          { id: "K", name: "科達大宗", rating: 4.6, status: "充足" as const, price: 1360, avatarLetter: "K" }
        ],
        shipping: "22.8 噸",
        queries: "45 筆"
      };
    }
  };

  const data = getProductData();

  // Search filter check
  const isSearchMatch = (name: string) => {
    if (!searchQuery) return true;
    return name.toLowerCase().includes(searchQuery.toLowerCase());
  };

  return (
    <div className="space-y-6 animate-fade-in text-left">
      {/* Title & Search Option */}
      <section className="space-y-4">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-2">
          <div>
            <span className="text-xs font-bold text-gray-500 tracking-widest uppercase mb-1 block">
              REAL-TIME DATA
            </span>
            <h2 className="text-2xl md:text-3xl font-extrabold tracking-tight text-gray-900">
              品項導覽與報價
            </h2>
          </div>
          <div className="flex items-center gap-2 text-slate-800 bg-slate-100 hover:bg-slate-200 px-3.5 py-1.5 rounded-full text-xs font-bold w-fit shadow-xs">
            <span className="material-symbols-outlined text-[16px]">verified</span>
            <span>VIP 尊榮行情數據</span>
          </div>
        </div>

        {/* Search input bar */}
        <div className="relative group">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-black transition-colors h-5 w-5" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-12 pr-28 py-3.5 bg-white border border-gray-250 rounded-xl focus:border-black focus:ring-1 focus:ring-black outline-none text-sm transition-all text-gray-900 font-medium"
            placeholder="請輸入欲導航的原料品項，例如：不鏽鋼板、鋁合金、PBT..."
          />
          <button 
            onClick={() => setSearchQuery(searchQuery)}
            className="absolute right-3 top-1/2 -translate-y-1/2 bg-black hover:bg-neutral-800 text-white font-bold text-xs px-5 py-2 rounded-lg cursor-pointer transition-colors"
          >
            搜尋
          </button>
        </div>
      </section>

      {/* Level 1 Horizontal categories slider */}
      <nav className="flex overflow-x-auto gap-2 py-1 scrollbar-none tracking-wide">
        {categories.map((cat) => {
          const isSelected = selectedCategory === cat;
          return (
            <button
              key={cat}
              onClick={() => handleCategoryChange(cat)}
              className={`flex-shrink-0 px-6 py-3 rounded-lg text-xs font-bold transition-all border cursor-pointer ${
                isSelected
                  ? "bg-black text-white border-black shadow-sm"
                  : "bg-white text-gray-600 border-gray-200 hover:bg-gray-50"
              }`}
            >
              {cat}
            </button>
          );
        })}
      </nav>

      {/* Level 2 Sub sections */}
      <div className="flex gap-4 border-b border-gray-200 pb-0.5 scrollbar-none overflow-x-auto">
        {(subTabs[selectedCategory] || []).map((sub) => {
          const isSelected = selectedSubTab === sub;
          return (
            <button
              key={sub}
              onClick={() => setSelectedSubTab(sub)}
              className={`pb-3 text-xs font-bold transition-all border-b-2 cursor-pointer ${
                isSelected
                  ? "border-black text-black"
                  : "border-transparent text-gray-500 hover:text-gray-900"
              }`}
            >
              {sub}
            </button>
          );
        })}
      </div>

      {/* Bento Grid main content */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
        {/* VIP Level Card on Left */}
        <div className="md:col-span-4 bg-white p-6 rounded-2xl border border-gray-200 flex flex-col justify-between shadow-xs border-l-4 border-l-black">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold text-gray-500 tracking-wider">帳戶權益</span>
              <span className="text-[10px] font-extrabold text-white bg-slate-950 px-2 py-0.5 rounded shadow-xs uppercase">
                PRO
              </span>
            </div>
            
            <div className="space-y-1">
              <h3 className="text-base font-bold text-gray-950">VIP 升遷路徑</h3>
              <p className="text-xs text-gray-500">當前等級：金級會員</p>
            </div>

            <div className="space-y-2 pt-2">
              <div className="w-full bg-gray-100 h-2.5 rounded-full overflow-hidden">
                <div className="bg-slate-900 h-full rounded-full transition-all duration-1000" style={{ width: "72%" }}></div>
              </div>
              <p className="text-xs font-extrabold text-black">再採購 5 噸即升等，享 5% 專屬折扣</p>
            </div>
          </div>

          <div className="pt-6">
            <button 
              onClick={() => handleBuyNow("VIP 升等保障方案", "$0")}
              className="w-full py-2.5 bg-gray-50 hover:bg-gray-100 border border-gray-200 text-xs font-bold text-gray-900 hover:text-black rounded-lg flex items-center justify-center gap-1 cursor-pointer transition-colors"
            >
              <span>查看完整特權體系</span>
              <span className="material-symbols-outlined text-[16px]">chevron_right</span>
            </button>
          </div>
        </div>

        {/* Detailed Material Card 1 on Right */}
        <div className="md:col-span-8 bg-white p-6 rounded-xl border border-gray-200 shadow-xs">
          {isSearchMatch(data.item1.name) ? (
            <div className="flex flex-col justify-between h-full space-y-4 animate-fade-in animate-duration-300">
              <div className="flex flex-col sm:flex-row justify-between gap-4">
                <div className="space-y-1 text-left">
                  <div className="flex items-center gap-2">
                    <h3 className="text-base font-bold text-gray-950">{data.item1.name}</h3>
                    <Info className="h-4 w-4 text-gray-400 cursor-pointer hover:text-gray-900" />
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-xl font-bold font-mono text-gray-950">
                      {data.item1.price}
                      <span className="text-xs font-medium text-gray-500">/ton</span>
                    </span>
                    <span className={`text-xs font-bold font-mono px-1.5 py-0.5 rounded flex items-center gap-0.5 ${
                      data.item1.isUp ? "text-red-700 bg-red-50" : "text-emerald-700 bg-emerald-50"
                    }`}>
                      {data.item1.isUp ? <TrendingUp className="h-3 w-3" /> : <TrendingDown className="h-3 w-3" />}
                      {data.item1.change}
                    </span>
                  </div>
                </div>

                <div className="flex gap-2 shrink-0 h-fit">
                  <button 
                    onClick={() => handleBuyNow(data.item1.name + " (詢價業務)", data.item1.price)}
                    className="px-4 py-2 border border-gray-250 hover:border-gray-500 rounded-lg text-xs font-bold transition-colors cursor-pointer"
                  >
                    詢價
                  </button>
                  <button 
                    onClick={() => handleBuyNow(data.item1.name, data.item1.price)}
                    className="px-4 py-2 bg-black hover:bg-neutral-800 text-white rounded-lg text-xs font-bold transition-all cursor-pointer shadow-xs active:scale-97"
                  >
                    直接採購
                  </button>
                </div>
              </div>

              {/* Vector SVG Price Trend Chart */}
              <div className="h-44 w-full bg-slate-50 border border-slate-100 rounded-xl relative overflow-hidden flex items-end p-2 group shadow-inner">
                <svg className="absolute inset-x-0 bottom-4 w-full h-[70%]" preserveAspectRatio="none" viewBox="0 0 400 100">
                  <path d={data.item1.chartPath} fill="none" stroke="#1e293b" strokeWidth="2.5" className="transition-all duration-1000"></path>
                  <path d={`${data.item1.chartPath} V100 H0 Z`} fill="rgba(15,23,42,0.03)" className="transition-all duration-1000"></path>
                </svg>

                <div className="absolute bottom-2 left-4 flex gap-8 text-[9px] font-mono font-bold text-gray-400">
                  <span>OCT</span>
                  <span>NOV</span>
                  <span>DEC</span>
                  <span className="text-slate-900">JAN (NOW)</span>
                </div>

                <div className="absolute top-3 right-3 bg-white/90 backdrop-blur-md px-2.5 py-1 rounded border border-gray-200 text-[9px] font-bold text-slate-800 shadow-sm uppercase tracking-wide">
                  週價格趨勢 (LME 數據)
                </div>
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center h-52 text-gray-400 text-xs">
              查無匹配的預選物料品項。請更換搜尋詞彙！
            </div>
          )}
        </div>

        {/* Compact Material Card 2 */}
        <div className="md:col-span-6 bg-white p-5 rounded-2xl border border-gray-200 flex flex-col justify-between shadow-xs">
          <div className="space-y-4">
            <div className="flex justify-between items-start">
              <div>
                <h3 className="text-sm font-extrabold text-gray-950">{data.item2.name}</h3>
                <p className="text-[10px] text-gray-500 mt-0.5 leading-relaxed">{data.item2.desc}</p>
              </div>
              <span className="text-[10px] font-bold text-slate-800 bg-slate-100 px-2 py-0.5 rounded">
                即時報價
              </span>
            </div>

            <div className="flex items-baseline gap-2">
              <span className="text-lg font-bold font-mono text-gray-950">{data.item2.price}</span>
              <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded font-mono">
                -0.8%
              </span>
            </div>
          </div>

          <div className="h-20 bg-slate-50 rounded-xl border border-slate-100 mt-4 flex items-center justify-center p-3">
            <div className="w-full h-full flex items-end justify-around gap-2.5">
              <div className="w-2.5 h-[40%] bg-gray-200 rounded-full transition-all duration-500"></div>
              <div className="w-2.5 h-[65%] bg-gray-200 rounded-full transition-all duration-500"></div>
              <div className="w-2.5 h-[35%] bg-gray-200 rounded-full transition-all duration-500"></div>
              <div className="w-2.5 h-[80%] bg-slate-900 rounded-full transition-all duration-500"></div>
              <div className="w-2.5 h-[50%] bg-gray-200 rounded-full transition-all duration-500"></div>
            </div>
          </div>
        </div>

        {/* Dynamic Stats indicator Cards Grid */}
        <div className="md:col-span-6 grid grid-cols-2 gap-4">
          <div className="bg-slate-900 text-white p-6 rounded-2xl flex flex-col justify-center items-center text-center shadow-md relative overflow-hidden group">
            <div className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center mb-2.5 border border-white/5">
              <span className="material-symbols-outlined text-[20px]">local_shipping</span>
            </div>
            <span className="text-[10px] font-bold opacity-60 uppercase tracking-widest">在途物流</span>
            <span className="text-base font-bold mt-1 text-emerald-400">{data.shipping}</span>
          </div>

          <div className="bg-white border border-gray-200 p-6 rounded-2xl flex flex-col justify-center items-center text-center shadow-xs">
            <div className="w-10 h-10 rounded-full bg-slate-50 flex items-center justify-center mb-2.5 border border-gray-150">
              <span className="material-symbols-outlined text-[20px] text-gray-500">history</span>
            </div>
            <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">歷史詢價數</span>
            <span className="text-base font-extrabold mt-1 text-gray-950">{data.queries}</span>
          </div>
        </div>
      </div>

      {/* Supplier Directory List Section */}
      <section className="space-y-4">
        <h3 className="text-sm font-bold text-gray-950 flex items-center gap-1.5">
          <span className="material-symbols-outlined text-black">handshake</span>
          <span>優選供應商 ({selectedSubTab})</span>
        </h3>

        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-gray-150 text-gray-500 uppercase font-bold text-[10px] tracking-wider">
                <tr>
                  <th className="px-6 py-4">供應商名稱</th>
                  <th className="px-6 py-4">交付評分</th>
                  <th className="px-6 py-4">庫存狀態</th>
                  <th className="px-6 py-4 text-right">即時基價</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 font-medium">
                {data.suppliers.map((supplier) => (
                  <tr 
                    key={supplier.id}
                    onClick={() => handleBuyNow(supplier.name, `$${supplier.price.toLocaleString()}`)}
                    className="hover:bg-slate-50/70 transition-colors cursor-pointer"
                  >
                    <td className="px-6 py-3.5">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-slate-900 text-white flex items-center justify-center font-bold text-xs shadow-xs">
                          {supplier.avatarLetter}
                        </div>
                        <span className="font-bold text-gray-900">{supplier.name}</span>
                      </div>
                    </td>
                    <td className="px-6 py-3.5">
                      <div className="flex items-center text-amber-500">
                        <Star className="h-4.5 w-4.5 fill-amber-400 text-amber-400 mr-1" />
                        <span className="font-bold font-mono text-gray-700">{supplier.rating}</span>
                      </div>
                    </td>
                    <td className="px-6 py-3.5">
                      <span className={`inline-block px-2.5 py-0.5 rounded text-[10px] font-bold ${
                        supplier.status === "充足" 
                          ? "bg-emerald-50 text-emerald-700 border border-emerald-100" 
                          : supplier.status === "緊張" 
                          ? "bg-amber-50 text-amber-700 border border-amber-100" 
                          : "bg-red-50 text-red-700 border border-red-100"
                      }`}>
                        {supplier.status}
                      </span>
                    </td>
                    <td className="px-6 py-3.5 text-right font-mono font-bold text-gray-900 text-sm">
                      ${supplier.price.toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Dynamic Placed Order Confirmation panel */}
      {showOrderPanel && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div 
            className="absolute inset-0 bg-black/50 backdrop-blur-xs" 
            onClick={() => setShowOrderPanel(false)}
          />
          <div className="relative bg-white border border-gray-200 rounded-xl p-6 max-w-sm w-full text-center shadow-xl z-10 space-y-4">
            <div className="w-12 h-12 bg-slate-900 text-white rounded-full flex items-center justify-center mx-auto shadow-sm">
              <ShieldCheck className="h-6 w-6" />
            </div>
            
            <div className="space-y-1">
              <h4 className="text-base font-bold text-gray-950">確認加入詢價籃或發起採購</h4>
              <p className="text-xs text-gray-500">
                您選中的項目為：<span className="font-bold text-black">{orderedItem}</span>
              </p>
            </div>

            <p className="text-xs text-gray-600 leading-relaxed">
              系統將會自動檢索《台塑重工 2024 年度合約》與《關稅法規 P.45》之碳稅減免資格。我們的 AI 助理正在為您草擬最優採購意向書。
            </p>

            <div className="flex gap-2">
              <button 
                onClick={() => setShowOrderPanel(false)}
                className="flex-1 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs font-bold rounded-lg transition-colors cursor-pointer"
              >
                取消
              </button>
              <button 
                onClick={() => {
                  alert(`採購/意向書已成功生成，代碼：B2B-PO-${Math.floor(Math.random() * 950000 + 50000)}！`);
                  setShowOrderPanel(false);
                }}
                className="flex-1 py-2 bg-black hover:bg-neutral-800 text-white text-xs font-bold rounded-lg transition-all cursor-pointer shadow-sm"
              >
                確認送出
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
