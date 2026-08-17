import { NextResponse } from "next/server";
import db from "../../../../../db/drizzle";
import { payments, users } from "../../../../../db/schema";
import { desc, eq } from "drizzle-orm";

export async function GET() {
  try {
    const [latest] = await db.select({
      id: payments.id,
      amount: payments.amount,
      phone: users.phone,
    })
    .from(payments)
    .leftJoin(users, eq(payments.userId, users.id))
    .orderBy(desc(payments.id))
    .limit(1);

    if (!latest) return NextResponse.json({ id: 0 });

    return NextResponse.json(latest);
  } catch (error) {
    return NextResponse.json({ error: "Failed to fetch latest payment" }, { status: 500 });
  }
}
