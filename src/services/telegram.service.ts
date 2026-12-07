import { env } from "../config/env.js";

/**
 * 有人付款時傳一則 Telegram 訊息給站長。
 * 設了 TELEGRAM_BOT_TOKEN 和 TELEGRAM_CHAT_ID 才會送；沒設就什麼都不做。
 * 訊息不放付款人姓名、Email 等個資（完整內容看 Email 通知）。
 * 送不出去不能影響付款流程，所以錯誤只記 log、不往外丟。
 */
export async function notifyOwner(text: string): Promise<void> {
  const token = env.TELEGRAM_BOT_TOKEN;
  const chat = env.TELEGRAM_CHAT_ID;
  if (!token || !chat) return;
  try {
    const res = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ chat_id: chat, text }),
      signal: AbortSignal.timeout(4000)
    });
    if (!res.ok) console.warn(`[telegram] 通知失敗：HTTP ${res.status}`);
  } catch (error) {
    // 只記錯誤類型：完整錯誤訊息可能帶有含 token 的網址
    console.warn(`[telegram] 通知失敗：${error instanceof Error ? error.name : "unknown"}`);
  }
}
