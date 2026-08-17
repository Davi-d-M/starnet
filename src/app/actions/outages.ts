"use server";

import db from "../../../db/drizzle";
import { outages, users } from "../../../db/schema";
import { revalidatePath } from "next/cache";
import { eq, and, sql } from "drizzle-orm";

export async function compensateUsers(outageId: number) {
  try {
    const [outage] = await db.select().from(outages).where(eq(outages.id, outageId));
    if (!outage || outage.status !== "resolved") throw new Error("Outage not found or still ongoing");

    // Calculate downtime in hours
    const downtimeMs = outage.endAt!.getTime() - outage.startAt.getTime();
    const downtimeHours = Math.max(1, Math.ceil(downtimeMs / (1000 * 60 * 60)));

    // For simplicity, we add 1 day if downtime was > 4 hours, else we add hours (rounded to day for subscription)
    // Professional approach: If outage > 2 hours, give 24 hours back.
    const compensationDays = downtimeHours >= 2 ? 1 : 0;

    if (compensationDays > 0) {
      // Find users on this router
      const affectedUsers = await db.select().from(users).where(eq(users.routerId, outage.routerId!));

      for (const user of affectedUsers) {
        if (user.nextDisconnectionDate) {
          const newDate = new Date(user.nextDisconnectionDate);
          newDate.setDate(newDate.getDate() + compensationDays);

          await db.update(users)
            .set({ nextDisconnectionDate: newDate })
            .where(eq(users.id, user.id));
        }
      }
    }

    await db.update(outages)
      .set({ isCompensated: true })
      .where(eq(outages.id, outageId));

    revalidatePath("/outages");
    return { success: true, compensationDays };
  } catch (error: any) {
    console.error("Compensation Failed:", error);
    return { success: false, error: error.message };
  }
}
