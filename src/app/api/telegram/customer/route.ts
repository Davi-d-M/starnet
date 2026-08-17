import { NextResponse } from "next/server";
import db from "../../../../../../db/drizzle";
import { users, packages } from "../../../../../../db/schema";
import { eq } from "drizzle-orm";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { message } = body;

    if (!message || !message.text) {
      return NextResponse.json({ ok: true });
    }

    const chatId = message.chat.id;
    const text = message.text.toLowerCase();

    // For customers, we might need to map their Telegram ID to their phone
    // or ask them to authenticate once. For now, we'll assume a command like /start [phone]

    let responseText = "Welcome to the Starlink Net Customer Bot! 🚀\n\nUse /balance to check your expiry or /pay to renew.";

    if (text.startsWith("/start")) {
        responseText = "Welcome! Use /balance to check your internet status.";
    }

    else if (text === "/balance") {
        // In a real app, you'd lookup the user by their Telegram ID
        // Here we'll simulate finding them
        responseText = "Please link your account first by typing: /link [your_phone_number]";
    }

    else if (text.startsWith("/link")) {
        const phone = text.split(" ")[1];
        if (!phone) {
            responseText = "Usage: /link 2547XXXXXXXX";
        } else {
            const [user] = await db.select().from(users).where(eq(users.phone, phone));
            if (user) {
                responseText = `✅ Account linked!\n\nName: ${user.name}\nExpiry: ${user.nextDisconnectionDate?.toLocaleDateString()}\nStatus: ${user.status}`;
            } else {
                responseText = "❌ Phone number not found in our system.";
            }
        }
    }

    // Send reply
    const token = process.env.TELEGRAM_CUSTOMER_BOT_TOKEN;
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
    console.error("Customer Bot Webhook Error:", error);
    return NextResponse.json({ ok: true });
  }
}
