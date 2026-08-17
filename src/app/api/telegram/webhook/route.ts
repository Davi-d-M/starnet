import { NextResponse } from "next/server";
import db from "../../../../../../db/drizzle";
import { users, payments, routers } from "../../../../../../db/schema";
import { count, sql, eq } from "drizzle-orm";
import { sendTelegramAlert } from "@/lib/telegram";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { message } = body;

    if (!message || !message.text) {
      return NextResponse.json({ ok: true });
    }

    const chatId = message.chat.id;
    const text = message.text.toLowerCase();
    const adminChatId = process.env.TELEGRAM_ADMIN_CHAT_ID;

    // Security check: only respond to the authorized admin
    if (adminChatId && chatId.toString() !== adminChatId.toString()) {
      return NextResponse.json({ ok: true });
    }

    let responseText = "Unknown command. Use /stats, /status [phone], or /routers.";

    if (text === "/start" || text === "/help") {
      responseText = "🤖 *ISP Admin Bot Ready*\n\nCommands:\n/stats - Quick financial summary\n/status [phone] - Check user status\n/routers - List all router health";
    }

    else if (text === "/stats") {
      const [userCount] = await db.select({ value: count() }).from(users);
      const [paymentTotal] = await db.select({ sum: sql<string>`sum(${payments.amount})` }).from(payments);

      responseText = `📊 *ISP Statistics*\n\nActive Users: ${userCount.value}\nTotal Revenue: Ksh ${paymentTotal.sum || 0}\n\nKeep it up! 🚀`;
    }

    else if (text.startsWith("/status")) {
      const phone = text.split(" ")[1];
      if (!phone) {
        responseText = "⚠️ Please provide a phone number: `/status 2547...`";
      } else {
        const [user] = await db.select().from(users).where(eq(users.phone, phone));
        if (user) {
          responseText = `👤 *User Found*\n\nName: ${user.name}\nStatus: ${user.status?.toUpperCase()}\nExpires: ${user.nextDisconnectionDate?.toLocaleDateString()}\nRouter ID: ${user.routerId}`;
        } else {
          responseText = "❌ User not found with that phone number.";
        }
      }
    }

    else if (text === "/routers") {
      const allRouters = await db.select().from(routers);
      responseText = "*📡 Router Health Summary*\n\n" +
        allRouters.map(r => `${r.status === 'online' ? '✅' : '❌'} ${r.name} (${r.host})`).join("\n");
    }

    // Send reply back to Telegram
    const token = process.env.TELEGRAM_BOT_TOKEN;
    if (token) {
      await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          chat_id: chatId,
          text: responseText,
          parse_mode: "Markdown",
        }),
      });
    }

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Telegram Webhook Error:", error);
    return NextResponse.json({ ok: true }); // Always return 200 to Telegram
  }
}
