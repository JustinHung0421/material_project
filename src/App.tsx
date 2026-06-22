import React, { useState, useEffect } from "react";
import { TrendingUp, Handshake, Brain, Package, UserCircle, Bell, Search, MessageSquare, X, HelpCircle, FileText } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

import MarketOverview from "./components/MarketOverview";
import SmartMatching from "./components/SmartMatching";
import PreferenceMatching from "./components/PreferenceMatching";
import ProductNavigator from "./components/ProductNavigator";
import MemberProfile from "./components/MemberProfile";
import AIAssistantChat from "./components/AIAssistantChat";
import { checkSupabaseConnection } from "./utils/supabase";

type TabId = "市場行情" | "智能媒合" | "AI助理" | "產品列表" | "會員中心";

export default function App() {
  const [activeTab, setActiveTab] = useState<TabId>("市場行情");
  const [selectedCategory, setSelectedCategory] = useState("金屬");
  const [isFloatingChatOpen, setIsFloatingChatOpen] = useState(false);
  const [alertsCount, setAlertsCount] = useState(1);
  const [aiAssistantSubTab, setAiAssistantSubTab] = useState<"chat" | "preference">("chat");

  // 於應用程式初始化時測試與 Supabase 的連線狀態
  useEffect(() => {
    const testConnection = async () => {
      const result = await checkSupabaseConnection();
      console.log(`%c[Supabase 連線測試] ${result.message}`, result.success ? "color: #10b981; font-weight: bold;" : "color: #ef4444; font-weight: bold;");
    };
    testConnection();
  }, []);

  // Helper to switch category on ProductNavigator view
  const handleSelectCategory = (cat: string) => {
    setSelectedCategory(cat);
  };

  const handleAlertClick = () => {
    setAlertsCount(0);
    alert(
      "【智慧警報通資】：因 LME 鋼鐵最近一週期攀升 18.5%，已成功觸發與「台塑重工」之合約第 12 條價格 renegotiate 重啟機制。建議您點選『AI助理』獲取智慧合約顧問的專屬對策。"
    );
  };

  return (
    <div className="min-h-screen bg-[#fcf8fa] text-[#1b1b1d] pb-28 antialiased selection:bg-slate-350 selection:text-black">
      {/* TopAppBar Navigation Header */}
      <header className="fixed top-0 left-0 right-0 h-16 bg-white border-b border-gray-200 z-40 shadow-xs flex items-center justify-between px-4 sm:px-6 md:px-8">
        <div 
          onClick={() => setActiveTab("市場行情")}
          className="flex items-center gap-2 cursor-pointer group"
        >
          <span className="material-symbols-outlined text-black text-[26px] group-hover:scale-110 transition-transform">
            precision_manufacturing
          </span>
          <h1 className="text-sm font-extrabold text-gray-950 uppercase tracking-tight sm:text-base">
            智慧供應鏈導航
          </h1>
        </div>

        {/* Global Toolbar */}
        <div className="flex items-center gap-2">
          {/* Notification Alert button */}
          <button 
            onClick={handleAlertClick}
            className="p-2 hover:bg-slate-50 transition-colors rounded-full relative cursor-pointer"
            title="查看智能預警"
          >
            <Bell className="h-4.5 w-4.5 text-gray-700" />
            {alertsCount > 0 && (
              <span className="absolute top-1.5 right-1.5 h-2 w-2 bg-red-600 rounded-full animate-bounce"></span>
            )}
          </button>

          {/* Quick links header headshot */}
          <div 
            onClick={() => setActiveTab("會員中心")}
            className="w-8 h-8 rounded-full overflow-hidden border border-gray-200 hover:border-black transition-all cursor-pointer shadow-3xs hover:scale-105 shrink-0"
            title="個人帳戶中心"
          >
            <img 
              className="w-full h-full object-cover" 
              alt="採購官" 
              referrerPolicy="no-referrer"
              src="https://lh3.googleusercontent.com/aida-public/AB6AXuCnFqoDZD6MbehmBCb6YEPfse7mNtwXrk2luAr3Uhe1Lh-5XPO3FDOyGkJyZ5hd_EgKCdENLaLLgdMfeTCzABXEhL_TsOSds5UXj7PUiLBf9e0WwOXI_49QmtK7h3sneJ4AR_NgpHKHoIz9oZjzu--26Lbp4kWcvP0pXcsG6lp-AlHHtZU79Dm1KS2rFZxwhVUB88_BlG5GRjrFpqmmzR0XU6--L3E_E_eb9LTGlegRnCRg_Ptx78GQqmM76YcTPrfaZD2IIcZ__3oE" 
            />
          </div>
        </div>
      </header>

      {/* Main Container Stage wrapper */}
      <main className="pt-24 px-4 sm:px-6 md:px-8 max-w-5xl mx-auto min-h-[calc(100vh-120px)]">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.25, ease: "easeOut" }}
          >
            {activeTab === "市場行情" && (
              <MarketOverview 
                onSwitchTab={(tabId) => setActiveTab(tabId as TabId)}
                onSelectCommodity={handleSelectCategory}
              />
            )}
            {activeTab === "智能媒合" && (
              <SmartMatching />
            )}
            {activeTab === "AI助理" && (
              <div className="space-y-4 animate-fade-in">
                {/* Segmented Sub-Tab Switch */}
                <div className="flex bg-slate-100 p-1 rounded-xl border border-gray-150 max-w-sm">
                  <button
                    onClick={() => setAiAssistantSubTab("chat")}
                    className={`flex-1 py-2 font-bold text-xs flex items-center justify-center gap-1.5 rounded-lg transition-all cursor-pointer ${
                      aiAssistantSubTab === "chat"
                        ? "bg-white text-black shadow-xs font-extrabold"
                        : "text-gray-500 hover:text-gray-800"
                    }`}
                  >
                    <span className="material-symbols-outlined text-[16px]">smart_toy</span>
                    <span>AI 智能諮詢</span>
                  </button>
                  <button
                    onClick={() => setAiAssistantSubTab("preference")}
                    className={`flex-1 py-2 font-bold text-xs flex items-center justify-center gap-1.5 rounded-lg transition-all cursor-pointer ${
                      aiAssistantSubTab === "preference"
                        ? "bg-white text-black shadow-xs font-extrabold"
                        : "text-gray-500 hover:text-gray-800"
                    }`}
                  >
                    <span className="material-symbols-outlined text-[16px]">tune</span>
                    <span>偏好契合配置</span>
                  </button>
                </div>

                {aiAssistantSubTab === "chat" ? (
                  <div className="h-[calc(100vh-240px)] min-h-[500px]">
                    <AIAssistantChat />
                  </div>
                ) : (
                  <PreferenceMatching />
                )}
              </div>
            )}
            {activeTab === "產品列表" && (
              <ProductNavigator initialCategory={selectedCategory} />
            )}
            {activeTab === "會員中心" && (
              <MemberProfile />
            )}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Corporate floating action chat box (RAG-activated chatbot) */}
      <AnimatePresence>
        {isFloatingChatOpen && (
          <div className="fixed bottom-24 right-4 sm:right-6 md:right-8 w-[92vw] sm:w-[420px] z-50 shadow-2xl animate-in slide-in-from-bottom-5">
            <div className="relative bg-white rounded-2xl border border-gray-200 overflow-hidden">
              {/* Header inside floating drawer */}
              <div className="bg-black text-white px-4 py-3 flex items-center justify-between shadow-xs">
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-white text-[18px]">smart_toy</span>
                  <span className="text-xs font-bold tracking-wide">詢問 AI 大宗行情助理</span>
                </div>
                <button 
                  onClick={() => setIsFloatingChatOpen(false)}
                  className="p-1 hover:bg-white/10 rounded-full text-gray-300 hover:text-white transition-colors cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <div className="h-[460px] overflow-hidden">
                <AIAssistantChat />
              </div>
            </div>
          </div>
        )}
      </AnimatePresence>

      {/* Floating consulting trigger button */}
      {!isFloatingChatOpen && (
        <button 
          onClick={() => setIsFloatingChatOpen(true)}
          className="fixed right-4 bottom-28 md:right-8 md:bottom-28 h-14 w-14 bg-black hover:bg-neutral-800 text-white rounded-full shadow-2xl flex items-center justify-center hover:scale-105 active:scale-95 transition-all z-40 cursor-pointer group"
          title="詢問 AI 行情助理"
        >
          <MessageSquare className="h-6 w-6 text-white group-hover:rotate-6 transition-transform" />
          <span className="absolute right-full mr-3 bg-black text-white px-3 py-1.5 rounded-lg text-[10px] font-bold whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none shadow-md">
            詢問 AI 行情助理
          </span>
        </button>
      )}

      {/* Universal Desktop & Mobile Footer Navigation bar */}
      <nav className="fixed bottom-0 left-0 right-0 z-40 bg-white border-t border-gray-200 h-20 shadow-lg flex justify-around items-center px-4 pb-safe">
        {/* Market Quote tab */}
        <button
          onClick={() => setActiveTab("市場行情")}
          className={`flex flex-col items-center justify-center gap-1.5 transition-all cursor-pointer ${
            activeTab === "市場行情"
              ? "text-black scale-100 font-extrabold"
              : "text-gray-400 hover:text-gray-700"
          }`}
          style={{ width: "70px" }}
        >
          <TrendingUp className={`h-5 w-5 ${activeTab === "市場行情" ? "stroke-[2.5]" : "stroke-[1.8]"}`} />
          <span className="text-[10px] uppercase tracking-wider font-bold">市場行情</span>
        </button>

        {/* Smart Matching tab */}
        <button
          onClick={() => setActiveTab("智能媒合")}
          className={`flex flex-col items-center justify-center gap-1.5 transition-all cursor-pointer ${
            activeTab === "智能媒合"
              ? "text-black scale-100 font-extrabold"
              : "text-gray-400 hover:text-gray-700"
          }`}
          style={{ width: "70px" }}
        >
          <Handshake className={`h-5 w-5 ${activeTab === "智能媒合" ? "stroke-[2.5]" : "stroke-[1.8]"}`} />
          <span className="text-[10px] uppercase tracking-wider font-bold">智能媒合</span>
        </button>

        {/* AI Assistant tab */}
        <button
          onClick={() => setActiveTab("AI助理")}
          className={`flex flex-col items-center justify-center gap-1.5 transition-all cursor-pointer ${
            activeTab === "AI助理"
              ? "text-black scale-100 font-extrabold bg-blue-50 border border-blue-100 py-1.5 px-3.5 rounded-xl text-blue-900 shadow-sm font-sans"
              : "text-gray-400 hover:text-gray-700"
          }`}
          style={{ width: activeTab === "AI助理" ? "95px" : "70px" }}
        >
          <Brain className={`h-5 w-5 ${activeTab === "AI助理" ? "stroke-[2.5]" : "stroke-[1.8]"}`} />
          <span className="text-[10px] uppercase tracking-wider font-bold">AI助理</span>
        </button>

        {/* Product Navigation tab */}
        <button
          onClick={() => setActiveTab("產品列表")}
          className={`flex flex-col items-center justify-center gap-1.5 transition-all cursor-pointer ${
            activeTab === "產品列表"
              ? "text-black scale-100 font-extrabold"
              : "text-gray-400 hover:text-gray-700"
          }`}
          style={{ width: "70px" }}
        >
          <Package className={`h-5 w-5 ${activeTab === "產品列表" ? "stroke-[2.5]" : "stroke-[1.8]"}`} />
          <span className="text-[10px] uppercase tracking-wider font-bold">產品列表</span>
        </button>

        {/* Member Profile tab */}
        <button
          onClick={() => setActiveTab("會員中心")}
          className={`flex flex-col items-center justify-center gap-1.5 transition-all cursor-pointer ${
            activeTab === "會員中心"
              ? "text-black scale-100 font-extrabold"
              : "text-gray-400 hover:text-gray-700"
          }`}
          style={{ width: "70px" }}
        >
          <UserCircle className={`h-5 w-5 ${activeTab === "會員中心" ? "stroke-[2.5]" : "stroke-[1.8]"}`} />
          <span className="text-[10px] uppercase tracking-wider font-bold">會員中心</span>
        </button>
      </nav>
    </div>
  );
}
