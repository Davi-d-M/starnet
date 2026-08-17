/**
 * Telegram Notification Utility
 */

export async function sendTelegramAlert(message: string) {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;

  if (!token || !chatId) {
    console.warn("Telegram Bot Token or Chat ID is missing. Alert not sent.");
    return { success: false, error: "Missing configuration" };
  }

  try {
    const url = `https://api.telegram.org/bot${token}/sendMessage`;
    const response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        chat_id: chatId,
        text: `🚨 *ISP ALERT* 🚨\n\n${message}`,
        parse_mode: "Markdown",
      }),
    });

    const data = await response.json();
    return { success: data.ok, data };
  } catch (error) {
    console.error("Telegram Alert Failed:", error);
    return { success: false, error };
  }
}
