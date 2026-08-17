"use server";

import db from "../../../db/drizzle";
import { payments, users, systemLogs } from "../../../db/schema";
import { revalidatePath } from "next/cache";
import { eq } from "drizzle-orm";

export async function reconcilePayment(paymentId: number, userId: number) {
  try {
    const [payment] = await db.select().from(payments).where(eq(payments.id, paymentId));
    if (!payment) throw new Error("Payment not found");

    const [user] = await db.select().from(users).where(eq(users.id, userId));
    if (!user) throw new Error("User not found");

    // Update payment to link to the correct user
    await db.update(payments)
      .set({ userId: userId, status: 'completed' })
      .where(eq(payments.id, paymentId));

    // Log the manual reconciliation
    await db.insert(systemLogs).values({
      type: 'payment',
      message: `Manual reconciliation: Linked payment ${payment.transactionId} to user ${user.name}`,
      severity: 'success',
    });

    revalidatePath("/payments");
    return { success: true };
  } catch (error: any) {
    console.error("Reconciliation failed:", error);
    return { success: false, error: error.message };
  }
}
