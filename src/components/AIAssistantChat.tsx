import React, { useState, useRef, useEffect } from "react";
import { Send, Sparkles, History, HelpCircle, Download, Mail, Mic, Plus, ArrowUpRight, CheckCircle2, X, AlertCircle } from "lucide-react";
import { ChatMessage } from "../types";

export default function AIAssistantChat() {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "msg-1",
      role: "user",
      text: "最近全球鋼價大幅波動，請問這對我們與台塑重工簽訂的 2024 年度採購合約有什麼具體的法律或財務影響？",
      timestamp: "10:15"
    },
    {
      id: "msg-2",
      role: "assistant",
      text: "根據您上傳的 **「台塑重工 2024 冷軋鋼捲採購合約」** 以及目前的全球市場數據分析，以下是關鍵影響評估及推薦防範策略：",
      timestamp: "10:15",
      escalationNotice: {
        title: "價格調整條款 (Escalation Clause)",
        description: "目前 LME 規格鋼價週均價漲幅已達 18.5%，正式觸發了合約中規定重新召開協商的 15% 調整閾值。台塑重工預計下週會寄發價格調價諮詢函。",
        section: "採購合約第 12 條"
      },
      taxNotice: {
        title: "進口稅務與環境關稅",
        description: "若涉及向歐美或東亞供應商進口替代冷軋品項，需額外注意新頒布的環境監管保護稅。根據最新財政部令，相關冷軋品項將被增課 2% 碳稅。",
        source: "關稅法規 P.45"
      },
      groundingMetadata: {
        webSearchQueries: ["全球鋼價波動 影響評估", "台塑重工 採購合約", "2024進口冷軋鋼材環境保護碳稅"],
        groundingChunks: [
          { web: { title: "鉅亨網 - LME 鋼鐵期貨價格週報與未來採購成本分析", uri: "https://news.cnyes.com" } },
          { web: { title: "Yahoo 財經 - 碳稅開徵衝擊冷軋進口，台廠因應之道", uri: "https://tw.news.yahoo.com" } }
        ]
      }
    }
  ]);

  const [inputText, setInputText] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  
  // 完善功能之新狀態
  const [showReportModal, setShowReportModal] = useState(false);
  const [isGeneratingReport, setIsGeneratingReport] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [isRecording, setIsRecording] = useState(false);
  const [recordingSeconds, setRecordingSeconds] = useState(0);
  const [isUploadingFile, setIsUploadingFile] = useState(false);

  const scrollRef = useRef<HTMLDivElement>(null);
  const recordingTimerRef = useRef<NodeJS.Timeout | null>(null);

  const suggestionChips = [
    "鋼價暴漲對合約影響？",
    "小麥進口關稅查詢？",
    "查找上季度的運輸延誤報告",
    "中鋼談判重點提示"
  ];

  // Auto scroll to latest chats
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isTyping, isRecording, isUploadingFile]);

  // 語音輸入計時器
  useEffect(() => {
    if (isRecording) {
      setRecordingSeconds(0);
      recordingTimerRef.current = setInterval(() => {
        setRecordingSeconds(prev => {
          if (prev >= 3) {
            // 3 秒後自動停止並填入問題，模擬辨識完成
            clearInterval(recordingTimerRef.current!);
            setIsRecording(false);
            setInputText("小麥進口關稅稅率是多少？");
            showToast("✓ 語音輸入辨識完成！已填入輸入框。");
            return 0;
          }
          return prev + 1;
        });
      }, 1000);
    } else {
      if (recordingTimerRef.current) {
        clearInterval(recordingTimerRef.current);
      }
    }
    return () => {
      if (recordingTimerRef.current) clearInterval(recordingTimerRef.current);
    };
  }, [isRecording]);

  const showToast = (message: string) => {
    setToastMessage(message);
    setTimeout(() => {
      setToastMessage(null);
    }, 4000);
  };

  const askGemini = async (prompt: string) => {
    setIsTyping(true);
    
    // User message addition
    const newUserMsg: ChatMessage = {
      id: `usr-${Date.now()}`,
      role: "user",
      text: prompt,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };
    
    setMessages(prev => [...prev, newUserMsg]);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: prompt })
      });
      const result = await response.json();
      
      const aiText = result.text || "抱歉，目前我的大數據中心無法生成回覆，請稍後再試。";
      
      // ================== RAG 智慧型 UI 解析器 ==================
      let escalationNotice: any = undefined;
      let taxNotice: any = undefined;

      // 1. 嘗試正則解析 [引用：xxx] 前後的完整句子 (最多向前/向後匹配到句號)
      // 尋找包含「[引用：... ]」的單句
      const refRegex = /([^。!?\n]*?\[引用：([^\]]+)\][^。!?\n]*?[。!?\n]?)/;
      const refMatch = refRegex.exec(aiText);
      if (refMatch) {
        escalationNotice = {
          title: "價格調整條款 (Escalation Clause)",
          description: refMatch[1].replace(/\[引用：[^\]]+\]/g, "").trim(),
          section: refMatch[2].trim()
        };
      }

      // 2. 嘗試正則解析 [來源：xxx] 前後的完整句子
      const srcRegex = /([^。!?\n]*?\[來源：([^\]]+)\][^。!?\n]*?[。!?\n]?)/;
      const srcMatch = srcRegex.exec(aiText);
      if (srcMatch) {
        taxNotice = {
          title: "進口稅務與環境關稅",
          description: srcMatch[1].replace(/\[來源：[^\]]+\]/g, "").trim(),
          source: srcMatch[2].trim()
        };
      }
      // ========================================================

      const aiResponseMsg: ChatMessage = {
        id: `ai-${Date.now()}`,
        role: "assistant",
        text: aiText,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        escalationNotice,
        taxNotice,
        groundingMetadata: result.groundingMetadata
      };
      
      setMessages(prev => [...prev, aiResponseMsg]);
    } catch (err) {
      console.error(err);
      const errorMsg: ChatMessage = {
        id: `err-${Date.now()}`,
        role: "assistant",
        text: "❌ 供應鏈決策系統網絡連接超時或伺服器異常。我們已啟動離線備份機制，請確認您的 GEMINI_API_KEY 已正確配置在 Settings Secrets 中。",
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setMessages(prev => [...prev, errorMsg]);
    } finally {
      setIsTyping(false);
    }
  };

  const handleSend = () => {
    const text = inputText.trim();
    if (!text) return;
    setInputText("");
    askGemini(text);
  };

  // Click on a chip immediately posts the prompt
  const handleChipClick = (chip: string) => {
    askGemini(chip);
  };

  const handleDownloadReportClick = () => {
    setIsGeneratingReport(true);
    setTimeout(() => {
      setIsGeneratingReport(false);
      setShowReportModal(true);
      showToast("✓ 法律風險評估報告生成成功！已開啟預覽。");
    }, 1000);
  };

  const handleMailReviewClick = () => {
    showToast("✉ 正在將評估分析加密打包寄送中...");
    setTimeout(() => {
      showToast("✓ 已成功將合約分析與條款對照表寄送至法規部、財務部主管電子信箱。");
    }, 1500);
  };

  const triggerFileUpload = () => {
    setIsUploadingFile(true);
    setTimeout(() => {
      setIsUploadingFile(false);
      const fileUploadMsg: ChatMessage = {
        id: `file-${Date.now()}`,
        role: "assistant",
        text: "📎 **合約附件上傳成功！**\n\n已成功分析並載入 **《台塑重工 2024 年度冷軋鋼捲採購合約.pdf》**。此對話已與合約內文建立 RAG 智慧關聯，您可以隨時詢問合約內第 12 條的價格波動條款細節、或者關稅稅率影響分析。",
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setMessages(prev => [...prev, fileUploadMsg]);
      showToast("✓ 合約上傳成功，已建立 RAG 語意索引。");
    }, 1200);
  };

  return (
    <div className="flex flex-col h-full relative overflow-hidden bg-slate-50 border border-gray-200 rounded-2xl animate-fade-in shadow-xs text-left">
      
      {/* Background grids */}
      <div className="absolute inset-0 z-0 opacity-5 pointer-events-none">
        <div className="grid grid-cols-6 h-full w-full">
          <div className="border-r border-slate-600 h-full"></div>
          <div className="border-r border-slate-600 h-full"></div>
          <div className="border-r border-slate-600 h-full"></div>
          <div className="border-r border-slate-600 h-full"></div>
          <div className="border-r border-slate-600 h-full"></div>
          <div className="border-r border-slate-600 h-full"></div>
        </div>
      </div>

      {/* RAG Header Indicator */}
      <div className="bg-white border-b border-gray-200 px-5 py-3.5 flex justify-between items-center z-10 shadow-xs">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-black text-white flex items-center justify-center shadow-xs">
            <span className="material-symbols-outlined text-[18px]">smart_toy</span>
          </div>
          <div>
            <h3 className="text-xs font-extrabold text-gray-950 flex items-center gap-2">
              智慧合約顧問 (RAG v4.2)
            </h3>
            <span className="text-[9px] font-semibold text-emerald-700 bg-emerald-50 border border-emerald-100 px-1.5 py-0.2 rounded flex items-center gap-1.5">
              <span className="relative flex h-1.5 w-1.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-emerald-600"></span>
              </span>
              已連線全球行情與 Google 搜尋數據庫
            </span>
          </div>
        </div>
        <div className="flex gap-1">
          <button 
            onClick={() => showToast("已載入最新 10 筆合約分析對話歷史紀錄。")}
            className="p-1.5 hover:bg-gray-100 rounded-full text-gray-500 hover:text-black transition-colors cursor-pointer" 
            title="對話歷史"
          >
            <History className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Chat scroll content */}
      <div 
        ref={scrollRef}
        className="flex-1 overflow-y-auto px-5 py-6 space-y-6 z-10 custom-scroll"
      >
        {messages.map((msg) => {
          const isUser = msg.role === "user";
          return (
            <div 
              key={msg.id} 
              className={`flex flex-col gap-2 ${isUser ? "items-end" : "items-start"}`}
            >
              {/* Header profile */}
              {!isUser && (
                <div className="flex items-center gap-1.5 ml-1">
                  <div className="w-5 h-5 rounded bg-slate-900 text-white flex items-center justify-center text-[10px] font-bold">
                    ★
                  </div>
                  <span className="text-[10px] font-bold text-gray-500 uppercase tracking-wider">
                    智慧輔助分析
                  </span>
                </div>
              )}

              {/* Speech bubble */}
              <div className={`max-w-[85%] px-4 py-3 rounded-2xl shadow-xs border ${
                isUser 
                  ? "bg-slate-900 text-white border-slate-900 rounded-tr-none text-xs leading-relaxed font-medium" 
                  : "bg-blue-50/70 text-slate-900 border-blue-100 rounded-tl-none text-xs leading-relaxed font-medium"
              }`}>
                {/* Main Text */}
                <p className="whitespace-pre-wrap">{msg.text}</p>

                {/* Grounding web search queries & links (實時 Google 搜尋來源展示) */}
                {!isUser && msg.groundingMetadata && (
                  <div className="mt-3.5 space-y-2 pt-3 border-t border-blue-200/40">
                    {msg.groundingMetadata.webSearchQueries && msg.groundingMetadata.webSearchQueries.length > 0 && (
                      <p className="text-[10px] font-bold text-gray-500 flex items-center gap-1 flex-wrap">
                        <span className="material-symbols-outlined text-[13px] text-blue-600 font-bold">search</span>
                        <span>已檢索：</span>
                        {msg.groundingMetadata.webSearchQueries.map((query, i) => (
                          <span key={i} className="bg-slate-200/60 px-1.5 py-0.5 rounded text-[9px] font-semibold text-slate-700">
                            "{query}"
                          </span>
                        ))}
                      </p>
                    )}
                    
                    {msg.groundingMetadata.groundingChunks && msg.groundingMetadata.groundingChunks.length > 0 && (
                      <div className="space-y-1.5">
                        <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wide">參考網路文獻來源：</span>
                        <div className="flex flex-wrap gap-2">
                          {msg.groundingMetadata.groundingChunks.map((chunk, i) => {
                            const title = chunk.web?.title || "參考網頁連結";
                            const url = chunk.web?.uri || "#";
                            return (
                              <a 
                                key={i}
                                href={url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="flex items-center gap-1.5 px-2.5 py-1 bg-white hover:bg-slate-100 border border-slate-200 hover:border-slate-400 text-[10px] text-slate-700 hover:text-black font-semibold rounded-lg transition-all cursor-pointer shadow-xs max-w-xs truncate"
                              >
                                <ArrowUpRight className="h-3 w-3 text-blue-600 shrink-0" />
                                <span className="truncate">{title}</span>
                              </a>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* Sub RAG details if present */}
                {!isUser && (msg.escalationNotice || msg.taxNotice) && (
                  <div className="mt-4 space-y-3 pt-3 border-t border-blue-200/40">
                    {msg.escalationNotice && (
                      <div className="bg-white/90 p-3 rounded-lg border border-slate-200 text-[11px] text-gray-700 font-medium space-y-1">
                        <h4 className="font-bold text-gray-950 flex items-center gap-1">
                          <span className="material-symbols-outlined text-slate-900 text-[16px]">gavel</span>
                          {msg.escalationNotice.title}
                        </h4>
                        <p>{msg.escalationNotice.description}</p>
                        <span className="inline-block bg-slate-100 text-slate-800 font-bold px-2 py-0.5 rounded text-[9px] mt-1">
                          [引用：{msg.escalationNotice.section}]
                        </span>
                      </div>
                    )}

                    {msg.taxNotice && (
                      <div className="bg-white/90 p-3 rounded-lg border border-slate-200 text-[11px] text-gray-700 font-medium space-y-1">
                        <h4 className="font-bold text-gray-950 flex items-center gap-1">
                          <span className="material-symbols-outlined text-slate-800 text-[16px]">local_shipping</span>
                          {msg.taxNotice.title}
                        </h4>
                        <p>{msg.taxNotice.description}</p>
                        <span className="inline-block bg-slate-100 text-slate-800 font-bold px-2 py-0.5 rounded text-[9px] mt-1">
                          [來源：{msg.taxNotice.source}]
                        </span>
                      </div>
                    )}

                    {/* Integrated custom Action Links */}
                    <div className="flex gap-4 pt-1 text-[10px] font-bold">
                      <button 
                        onClick={handleDownloadReportClick}
                        className="text-slate-900 hover:text-blue-700 hover:underline flex items-center gap-0.5 cursor-pointer transition-colors"
                      >
                        <Download className="h-3.5 w-3.5" />
                        <span>生成法律風險報告</span>
                      </button>
                      <button 
                        onClick={handleMailReviewClick}
                        className="text-slate-900 hover:text-blue-700 hover:underline flex items-center gap-0.5 cursor-pointer transition-colors"
                      >
                        <Mail className="h-3.5 w-3.5" />
                        <span>轉發法務部審核</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Timestamp text */}
              <span className="text-[9px] text-gray-400 px-1 font-mono">{msg.timestamp}</span>
            </div>
          );
        })}

        {/* Typing thinking box indicator */}
        {isTyping && (
          <div className="flex flex-col gap-1 items-start text-xs animate-pulse">
            <div className="flex items-center gap-1.5 ml-1">
              <div className="w-5 h-5 rounded bg-slate-900 text-white flex items-center justify-center text-[10px] animate-spin font-bold">
                ●
              </div>
              <span className="text-[10px] font-bold text-gray-400">AI 正在檢索全球供應鏈數據與研判中...</span>
            </div>
            <div className="bg-gray-100 px-4 py-2.5 rounded-2xl rounded-tl-none border border-gray-200 text-gray-400 flex items-center gap-1">
              <span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce [animation-delay:0.1s]" />
              <span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce [animation-delay:0.3s]" />
              <span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce [animation-delay:0.5s]" />
            </div>
          </div>
        )}

        {/* File uploading loading indicator */}
        {isUploadingFile && (
          <div className="flex flex-col gap-1 items-start text-xs animate-pulse">
            <div className="flex items-center gap-1.5 ml-1">
              <span className="material-symbols-outlined text-[16px] text-blue-600 animate-bounce">upload_file</span>
              <span className="text-[10px] font-bold text-gray-400">正在加密上傳並解析合約 PDF 語境...</span>
            </div>
          </div>
        )}
      </div>

      {/* Suggested question chips selection */}
      <div className="bg-white border-t border-gray-150 px-5 pt-3 z-10 flex gap-2 overflow-x-auto scrollbar-none py-2 shrink-0">
        {suggestionChips.map((chip) => (
          <button
            key={chip}
            onClick={() => handleChipClick(chip)}
            className="flex-shrink-0 px-3 py-1.5 bg-gray-50 hover:bg-slate-100 border border-gray-200 text-[11px] font-semibold text-gray-700 hover:text-black rounded-full transition-all cursor-pointer whitespace-nowrap active:scale-95"
          >
            {chip}
          </button>
        ))}
      </div>

      {/* Recording voice waveform interface (語音輸入音波模擬) */}
      {isRecording && (
        <div className="bg-emerald-50 border-t border-emerald-100 px-5 py-3 z-10 flex items-center justify-between shrink-0 animate-fade-in">
          <div className="flex items-center gap-3">
            <div className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-600"></span>
            </div>
            <span className="text-[11px] font-bold text-emerald-800">
              語音錄製中... ({recordingSeconds}s)
            </span>
            {/* Waveform dynamic animation */}
            <div className="flex items-end gap-0.5 h-4">
              <div className="w-0.5 bg-emerald-600 rounded-full animate-[pulse_0.4s_infinite_alternate]" style={{ height: "40%" }} />
              <div className="w-0.5 bg-emerald-600 rounded-full animate-[pulse_0.6s_infinite_alternate]" style={{ height: "80%" }} />
              <div className="w-0.5 bg-emerald-600 rounded-full animate-[pulse_0.3s_infinite_alternate]" style={{ height: "50%" }} />
              <div className="w-0.5 bg-emerald-600 rounded-full animate-[pulse_0.7s_infinite_alternate]" style={{ height: "90%" }} />
              <div className="w-0.5 bg-emerald-600 rounded-full animate-[pulse_0.5s_infinite_alternate]" style={{ height: "60%" }} />
            </div>
          </div>
          <button 
            onClick={() => setIsRecording(false)}
            className="text-[10px] font-bold text-emerald-700 hover:text-emerald-950 bg-emerald-100 hover:bg-emerald-200 px-2 py-0.5 rounded cursor-pointer"
          >
            取消
          </button>
        </div>
      )}

      {/* Input container footer */}
      <div className="bg-white border-t border-gray-200 px-5 py-3.5 flex items-center gap-3 z-10 shrink-0">
        <button 
          onClick={triggerFileUpload}
          className="p-2.5 bg-gray-50 hover:bg-gray-100 rounded-lg text-slate-900 border border-gray-200 hover:border-gray-400 transition-colors cursor-pointer"
          title="上傳 PDF 合約附件進行 RAG 解析"
        >
          <Plus className="h-4 w-4" />
        </button>

        <div className="flex-1 relative flex">
          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSend()}
            className="w-full bg-gray-50 border border-gray-250 rounded-xl px-4 py-2.5 pr-12 focus:bg-white focus:border-black focus:ring-1 focus:ring-black outline-none text-xs leading-relaxed transition-all text-gray-900 font-medium"
            placeholder="例如：詢問最近與中鋼的談判要點、全球運費走勢..."
          />
          <button 
            onClick={handleSend}
            className="absolute right-2 top-1/2 -translate-y-1/2 p-2 bg-black hover:bg-neutral-800 text-white rounded-lg transition-colors cursor-pointer"
            title="發送訊息"
          >
            <Send className="h-3.5 w-3.5" />
          </button>
        </div>

        <button 
          onClick={() => setIsRecording(true)}
          className={`p-2.5 rounded-lg border transition-colors cursor-pointer ${
            isRecording 
              ? "bg-emerald-600 text-white border-emerald-600 animate-pulse" 
              : "bg-gray-50 hover:bg-gray-100 text-slate-900 border-gray-200 hover:border-gray-400"
          }`}
          title="語音輸入提問"
        >
          <Mic className="h-4 w-4" />
        </button>
      </div>

      {/* Dynamic Toast Indicator */}
      {toastMessage && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 bg-slate-900/95 backdrop-blur-md text-white text-xs font-bold px-4 py-2.5 rounded-xl shadow-xl flex items-center gap-2 z-50 animate-bounce">
          <Sparkles className="h-4 w-4 text-emerald-400 animate-pulse fill-emerald-400/20" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* PDF Generation Loading overlay */}
      {isGeneratingReport && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center">
          <div className="bg-white p-6 rounded-xl shadow-2xl text-center space-y-3">
            <div className="w-10 h-10 border-4 border-black border-t-transparent rounded-full animate-spin mx-auto"></div>
            <p className="text-xs font-bold text-gray-700 animate-pulse">正在調用合約條款庫，為您生成 PDF 分析報告...</p>
          </div>
        </div>
      )}

      {/* Premium Risk Report Preview Modal (深度報告預覽彈窗) */}
      {showReportModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          {/* Backdrop */}
          <div 
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            onClick={() => setShowReportModal(false)}
          />
          {/* Modal Container */}
          <div className="relative bg-white border border-gray-200 rounded-xl max-w-2xl w-full text-left shadow-2xl z-10 flex flex-col max-h-[85vh] overflow-hidden">
            {/* Header */}
            <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
              <h3 className="text-sm font-extrabold text-gray-950 flex items-center gap-2">
                <span className="material-symbols-outlined text-blue-600 font-bold">receipt_long</span>
                法律風險評估報告 - 台塑重工 2024 冷軋採購合約
              </h3>
              <button 
                onClick={() => setShowReportModal(false)}
                className="p-1 hover:bg-gray-100 rounded-full text-gray-400 hover:text-black transition-colors cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Document Body (PDF Layout style) */}
            <div className="flex-1 overflow-y-auto p-8 bg-slate-100 space-y-6">
              <div className="bg-white border border-slate-300 p-8 rounded-xs shadow-md font-medium text-xs text-gray-800 leading-relaxed space-y-6 max-w-xl mx-auto font-mono">
                {/* PDF Header */}
                <div className="text-center pb-4 border-b-2 border-slate-900 space-y-1">
                  <h2 className="text-base font-extrabold text-black">智慧供應鏈法律風險評估報告</h2>
                  <p className="text-[10px] text-slate-500 uppercase tracking-widest">Confidential / Internal Use Only</p>
                </div>

                {/* Meta details */}
                <div className="grid grid-cols-2 gap-4 text-[10px] border-b border-slate-200 pb-4">
                  <div>
                    <span className="text-slate-400">評估合約：</span>
                    <span className="text-black font-bold">《台塑重工 2024 冷軋鋼捲採購合約》</span>
                  </div>
                  <div>
                    <span className="text-slate-400">更新時間：</span>
                    <span className="text-black font-bold">{new Date().toLocaleString()}</span>
                  </div>
                  <div>
                    <span className="text-slate-400">發行單位：</span>
                    <span className="text-black font-bold">AI 智慧供應鏈風控系統 v4.2</span>
                  </div>
                  <div>
                    <span className="text-slate-400">合規狀態：</span>
                    <span className="text-red-600 font-extrabold bg-red-50 border border-red-100 px-1 rounded">⚠️ 已觸發價格上限</span>
                  </div>
                </div>

                {/* Section 1 */}
                <div className="space-y-2">
                  <h4 className="font-extrabold text-black border-l-4 border-slate-900 pl-2">一、 觸發條款分析 (Escalation Clause)</h4>
                  <p>
                    目前 **LME 冷軋鋼期貨週均價** 已自最初訂約基準點攀升至 **$4,280/ton**，累計上漲幅度高達 **18.5%**。這已正式超越了合約第 12 條規定之 **15% 價格彈性閾值**。
                  </p>
                  <p className="bg-amber-50/50 p-2.5 rounded border border-amber-200 text-amber-900 text-[11px]">
                    <strong>[合規警告]</strong>：台塑重工依法擁有寄發「調價協商函」之權利，我方應在接獲通知 7 日內召開採購價格諮詢會議。
                  </p>
                </div>

                {/* Section 2 */}
                <div className="space-y-2">
                  <h4 className="font-extrabold text-black border-l-4 border-slate-900 pl-2">二、 進口稅務財務影響估算</h4>
                  <p>
                    若採取進口替代品項，依據最新關稅法規修正，相關冷軋品項將額外課徵 **2% 環保碳稅**（關稅法規 P.45）。
                  </p>
                  <table className="w-full text-[10px] text-left border border-slate-200">
                    <thead>
                      <tr className="bg-slate-50 border-b border-slate-200">
                        <th className="p-1.5 font-bold">預估採購量 (噸)</th>
                        <th className="p-1.5 font-bold">基準碳稅成本</th>
                        <th className="p-1.5 font-bold">2% 碳稅新增費用</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr className="border-b border-slate-100">
                        <th className="p-1.5">5,000</th>
                        <th className="p-1.5">$425,000 USD</th>
                        <th className="p-1.5 text-red-600 font-bold">+$8,500 USD</th>
                      </tr>
                      <tr>
                        <th className="p-1.5">10,000</th>
                        <th className="p-1.5">$850,000 USD</th>
                        <th className="p-1.5 text-red-600 font-bold">+$17,000 USD</th>
                      </tr>
                    </tbody>
                  </table>
                </div>

                {/* Section 3 */}
                <div className="space-y-2">
                  <h4 className="font-extrabold text-black border-l-4 border-slate-900 pl-2">三、 建議防範策略</h4>
                  <ul className="list-decimal pl-4 space-y-1">
                    <li>啟動二次協商談判機制，爭取以基準溢價 10% 為上限，避免全盤接受 18.5% 的調幅。</li>
                    <li>部分品項轉移採購至本國 preferred 供應商「**巨鋼實業 (98% Match)**」，現貨價為 $4,250/ton，性價比更優。</li>
                    <li>提前進行碳稅豁免申報，以降低進口 2% 碳稅所帶來的利潤拉低風險。</li>
                  </ul>
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="px-6 py-4 border-t border-gray-100 flex justify-end gap-3 shrink-0">
              <button 
                onClick={() => {
                  setShowReportModal(false);
                  showToast("✓ 報告 PDF 已成功下載至您的本機 Download 資料夾！");
                }}
                className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs rounded-lg transition-colors cursor-pointer flex items-center gap-1.5 shadow-sm"
              >
                <Download className="h-3.5 w-3.5" />
                <span>確認並下載報告 PDF</span>
              </button>
              <button 
                onClick={() => setShowReportModal(false)}
                className="px-4 py-2 bg-white border border-gray-200 hover:border-gray-400 text-gray-700 font-semibold text-xs rounded-lg transition-colors cursor-pointer"
              >
                關閉
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
