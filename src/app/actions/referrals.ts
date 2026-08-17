"use server";

import db from "../../../db/drizzle";
import { users, referrals } from "../../../db/schema";
import { revalidatePath } from "next/cache";
import { eq, and } from "drizzle-orm";

export async function processReferral(referrerCode: string, newUserId: number) {
  try {
    const [referrer] = await db.select().from(users).where(eq(users.referralCode, referrerCode));

    if (referrer) {
      await db.insert(referrals).values({
        referrerId: referrer.id,
        referredId: newUserId,
        rewardStatus: "pending",
      });

      // Automatically award 3 days to the referrer
      if (referrer.nextDisconnectionDate) {
        const newDate = new Date(referrer.nextDisconnectionDate);
        newDate.setDate(newDate.getDate() + 3);

        await db.update(users)
          .set({ nextDisconnectionDate: newDate })
          .where(eq(users.id, referrer.id));

        await db.update(referrals)
          .set({ rewardStatus: "claimed" })
          .where(and(eq(referrals.referrerId, referrer.id), eq(referrals.referredId, newUserId)));
      }
    }

    return { success: true };
  } catch (error) {
    console.error("Referral process failed:", error);
    return { success: false };
  }
}
