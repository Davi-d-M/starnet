import { NextResponse } from "next/server";
import db from "../../../../../../db/drizzle";
import { verificationCodes, admins, users } from "../../../../../../db/schema";
import { eq, and } from "drizzle-orm";
import { sendSMS } from "@/lib/sms";

export async function POST(request: Request) {
  try {
    const { phone, type } = await request.json();

    if (!phone) {
      return NextResponse.json({ error: "Phone number is required" }, { status: 400 });
    }

    // Verify if the phone belongs to an admin or user based on type
    if (type === "2FA") {
      const [admin] = await db.select().from(admins).where(eq(admins.phone, phone));
      if (!admin) return NextResponse.json({ error: "Admin not found with this phone" }, { status: 404 });
    } else if (type === "PORTAL") {
      const [user] = await db.select().from(users).where(eq(users.phone, phone));
      if (!user) return NextResponse.json({ error: "Subscriber not found with this phone" }, { status: 404 });
    }

    // Generate a 6-digit code
    const code = Math.floor(100000 + Math.random() * 900000).toString();
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes expiry

    // Save to DB
    await db.insert(verificationCodes).values({
      phone,
      code,
      type,
      expiresAt,
    });

    // Send via SMS
    const message = `Your Wi-Fi Management ${type} verification code is: ${code}. Valid for 10 minutes.`;
    await sendSMS(phone, message);

    return NextResponse.json({ success: true, message: "Verification code sent" });
  } catch (error: any) {
    console.error("OTP Send Error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
