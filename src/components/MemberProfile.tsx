import React, { useState } from "react";
import { User, Shield, CreditCard, Award, FileText, Bell, Check, Sparkles } from "lucide-react";

export default function MemberProfile() {
  const [notifEnabled, setNotifEnabled] = useState(true);
  const [carbonTaxAudit, setCarbonTaxAudit] = useState(true);

  const activeContracts = [
    { title: "「台塑重工 2024 冷軋鋼捲採購合約」", status: "已啟動 AI 合規審查", date: "2024-12-31 屆期" },
    { title: "「中鋼高碳鋼板批量承銷常規框架協議」", status: "品質高優先對接中", date: "2025-06-30 屆期" }
  ];

  const handleSaveSettings = () => {
    alert("✓ 會員採購設定偏好已順利更新且同步至 AI 運算模型！");
  };

  return (
    <div className="space-y-6 animate-fade-in text-left">
      {/* Title block */}
      <section className="mb-4">
        <span className="text-[10px] font-bold text-gray-500 uppercase tracking-widest bg-gray-100 px-2 py-0.5 rounded">
          MEMBER SYSTEM
        </span>
        <h2 className="text-2xl md:text-3xl font-extrabold tracking-tight text-gray-900 mt-1">
          會員中心
        </h2>
        <p className="text-sm text-gray-500 mt-1 leading-relaxed">
          管理您的大宗採購帳戶權益、合規執照與歷史 K-Means 自動匹配之模型紀錄。
        </p>
      </section>

      {/* Profile Header Card */}
      <div className="bg-white border border-gray-200 rounded-xl p-6 shadow-xs flex flex-col sm:flex-row items-center gap-6">
        <div className="w-16 h-16 rounded-full overflow-hidden border-2 border-slate-900 shadow-sm shrink-0">
          <img 
            className="w-full h-full object-cover" 
            alt="採購經理頭像" 
            referrerPolicy="no-referrer"
            src="https://lh3.googleusercontent.com/aida-public/AB6AXuCnFqoDZD6MbehmBCb6YEPfse7mNtwXrk2luAr3Uhe1Lh-5XPO3FDOyGkJyZ5hd_EgKCdENLaLLgdMfeTCzABXEhL_TsOSds5UXj7PUiLBf9e0WwOXI_49QmtK7h3sneJ4AR_NgpHKHoIz9oZjzu--26Lbp4kWcvP0pXcsG6lp-AlHHtZU79Dm1KS2rFZxwhVUB88_BlG5GRjrFpqmmzR0XU6--L3E_E_eb9LTGlegRnCRg_Ptx78GQqmM76YcTPrfaZD2IIcZ__3oE" 
          />
        </div>
        <div className="space-y-1 text-center sm:text-left flex-1">
          <div className="flex flex-col sm:flex-row sm:items-center gap-2">
            <h3 className="text-base font-extrabold text-gray-900">陳雅婷 (Procurement Manager)</h3>
            <span className="text-[9px] font-bold text-slate-800 bg-slate-100 px-2 py-0.5 rounded-full w-fit mx-auto sm:mx-0 uppercase border border-slate-200 shadow-3xs flex items-center gap-0.5">
              <Award className="h-2.5 w-2.5 fill-slate-800" />
              金級會員 (Gold level)
            </span>
          </div>
          <p className="text-xs text-gray-500">大宗採購管理部 • 協理首席採購官官</p>
          <p className="text-[10px] text-gray-400 font-mono">帳號識別碼：B2B-GOLD-958430</p>
        </div>
      </div>

      {/* Grid of details */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Active documents tracker */}
        <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-xs space-y-4">
          <h4 className="text-sm font-extrabold text-gray-950 flex items-center gap-2">
            <FileText className="h-4 w-4" />
            <span>運行中的採購合約 ({activeContracts.length})</span>
          </h4>

          <div className="space-y-3">
            {activeContracts.map((contract, i) => (
              <div key={i} className="p-3 bg-slate-50 rounded-lg border border-gray-150 text-xs text-slate-800 space-y-1.5 hover:bg-slate-100 transition-colors">
                <div className="font-bold text-gray-900">{contract.title}</div>
                <div className="flex justify-between text-[10px] font-semibold">
                  <span className="text-blue-700 bg-blue-50/50 px-1.5 py-0.2 rounded">{contract.status}</span>
                  <span className="text-gray-400">{contract.date}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Premium Settings Preferences */}
        <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-xs space-y-5">
          <h4 className="text-sm font-extrabold text-gray-950 flex items-center gap-2">
            <Bell className="h-4 w-4" />
            <span>採購警報與合規設定</span>
          </h4>

          <div className="space-y-4 text-xs">
            {/* Toggle 1 */}
            <div className="flex items-center justify-between">
              <div className="space-y-0.5 pr-4 text-left">
                <span className="font-bold block text-gray-900">市場大波動實時警告</span>
                <span className="text-[10px] text-gray-500">當冷軋鋼、鋁等原材料 LME 下上振幅大於 10% 時，自動傳送 AI 合規重新估價警報。</span>
              </div>
              <button
                type="button"
                onClick={() => setNotifEnabled(!notifEnabled)}
                className={`w-11 h-6 rounded-full transition-colors relative cursor-pointer ${
                  notifEnabled ? "bg-slate-900" : "bg-gray-200"
                }`}
              >
                <span className={`absolute top-1 bg-white h-4 w-4 rounded-full transition-transform ${
                  notifEnabled ? "translate-x-6" : "translate-x-1"
                }`} />
              </button>
            </div>

            {/* Toggle 2 */}
            <div className="flex items-center justify-between border-t border-gray-100 pt-4">
              <div className="space-y-0.5 pr-4 text-left">
                <span className="font-bold block text-gray-900">環境碳稅自動審核</span>
                <span className="text-[10px] text-gray-500">導入「關稅法規 P.45」之 2% 進口碳稅自動化折抵申報提示。</span>
              </div>
              <button
                type="button"
                onClick={() => setCarbonTaxAudit(!carbonTaxAudit)}
                className={`w-11 h-6 rounded-full transition-colors relative cursor-pointer ${
                  carbonTaxAudit ? "bg-slate-900" : "bg-gray-200"
                }`}
              >
                <span className={`absolute top-1 bg-white h-4 w-4 rounded-full transition-transform ${
                  carbonTaxAudit ? "translate-x-6" : "translate-x-1"
                }`} />
              </button>
            </div>

            {/* Save Button */}
            <div className="pt-2">
              <button
                onClick={handleSaveSettings}
                className="w-full py-2.5 bg-black hover:bg-neutral-800 text-white font-bold text-xs rounded-lg transition-all cursor-pointer shadow-3xs"
              >
                保存對策配置
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
