import { createClient } from "@supabase/supabase-js";

// 從 Vite 環境變數中讀取 Supabase 的連線資訊
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

// 檢查環境變數是否已正確配置
const isConfigured = 
  supabaseUrl && 
  supabaseAnonKey && 
  supabaseUrl !== "YOUR_SUPABASE_URL" && 
  supabaseAnonKey !== "YOUR_SUPABASE_ANON_KEY";

/**
 * 建立前端使用的 Supabase 客戶端實例。
 * 若環境變數尚未配置，會輸出警告並返回一個 null 代理，避免應用程式崩潰，
 * 以便開發者在本地未填寫 API Key 時仍能順利執行前端展示。
 */
export const supabase = isConfigured
  ? createClient(supabaseUrl, supabaseAnonKey)
  : (() => {
      console.warn(
        "【系統提醒】Supabase 環境變數未設定或仍為預設預留字。請於 .env.local 檔案中填入您的 VITE_SUPABASE_URL 與 VITE_SUPABASE_ANON_KEY 以啟用真實資料庫連線。"
      );
      return null;
    })();

/**
 * 檢查 Supabase 的連線與設定狀態。
 * @returns 包含連線狀態 (boolean) 與狀態描述文字的物件。
 */
export async function checkSupabaseConnection(): Promise<{ success: boolean; message: string }> {
  if (!isConfigured || !supabase) {
    return {
      success: false,
      message: "Supabase 尚未配置環境變數，目前處於模擬離線狀態。"
    };
  }

  try {
    // 透過發起一個輕量級的查詢來驗證連線是否正常運作（例如嘗試取得目前的 auth session，不需資料表權限）
    const { data, error } = await supabase.auth.getSession();
    
    if (error) {
      return {
        success: false,
        message: `Supabase 連線失敗：${error.message}`
      };
    }
    
    return {
      success: true,
      message: "Supabase 連線測試成功！已成功建立安全通道。"
    };
  } catch (err: any) {
    return {
      success: false,
      message: `Supabase 連線異常：${err.message || err}`
    };
  }
}
