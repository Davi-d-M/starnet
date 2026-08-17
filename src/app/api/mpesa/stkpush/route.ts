import { NextResponse } from "next/server";
import { initiateSTKPush } from "@/lib/mpesa";
import db from "../../../../../db/drizzle";
import { users, packages } from "../../../../../db/schema";
import { eq } from "drizzle-orm";

export async function POST(request: Request) {
  try {
    const { userId } = await request.json();

    // 1. Get user and package info
    const [user] = await db.select().from(users).where(eq(users.id, userId));
    if (!user) return NextResponse.json({ error: "User not found" }, { status: 404 });

    if (!user.packageId) return NextResponse.json({ error: "User has no package assigned" }, { status: 400 });

    const [userPkg] = await db.select().from(packages).where(eq(packages.id, user.packageId));
    if (!userPkg) return NextResponse.json({ error: "Package not found" }, { status: 404 });

    // 2. Initiate STK Push
    const result = await initiateSTKPush(user.phone, Number(userPkg.price), user.name);

    return NextResponse.json(result);
  } catch (error: any) {
    console.error("STK Push API Error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
