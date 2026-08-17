import { NextResponse } from "next/server";
import db from "../../../../../../db/drizzle";
import { verificationCodes } from "../../../../../../db/schema";
import { eq, and, desc } from "drizzle-orm";

export async function POST(request: Request) {
  try {
    const { phone, code, type } = await request.json();

    if (!phone || !code || !type) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    // Find the latest code for this phone and type
    const [verification] = await db
      .select()
      .from(verificationCodes)
      .where(
        and(
          eq(verificationCodes.phone, phone),
          eq(verificationCodes.type, type),
          eq(verificationCodes.code, code)
        )
      )
      .orderBy(desc(verificationCodes.createdAt))
      .limit(1);

    if (!verification) {
      return NextResponse.json({ error: "Invalid verification code" }, { status: 401 });
    }

    // Check expiry
    if (new Date() > new Date(verification.expiresAt)) {
      return NextResponse.json({ error: "Verification code has expired" }, { status: 401 });
    }

    // Success!
    // In a real app, generate a JWT and set it in a secure cookie
    const response = NextResponse.json({ success: true, message: "Verified successfully" });

    // Set a dummy token for the middleware to pick up
    response.cookies.set("auth-token", "verified-session-" + phone, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      maxAge: 60 * 60 * 24, // 24 hours
      path: "/",
    });

    return response;
  } catch (error: any) {
    console.error("OTP Verify Error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
