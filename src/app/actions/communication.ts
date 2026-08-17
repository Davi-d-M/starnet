"use server";

import db from "../../../db/drizzle";
import { users, notifications } from "../../../db/schema";
import { sendSMS } from "@/lib/sms";
import { revalidatePath } from "next/cache";
import { eq, inArray } from "drizzle-orm";

export async function sendBroadcast(formData: FormData) {
  const message = formData.get("message") as string;
  const targetGroup = formData.get("targetGroup") as string; // 'all', 'pppoe', 'hotspot', 'router:[id]'

  try {
    let targetUsers = [];

    if (targetGroup === "all") {
      targetUsers = await db.select().from(users);
    } else if (targetGroup === "pppoe") {
      targetUsers = await db.select().from(users).where(eq(users.connectionType, "pppoe"));
    } else if (targetGroup === "hotspot") {
      targetUsers = await db.select().from(users).where(eq(users.connectionType, "hotspot"));
    } else if (targetGroup.startsWith("router:")) {
      const routerId = parseInt(targetGroup.split(":")[1]);
      targetUsers = await db.select().from(users).where(eq(users.routerId, routerId));
    }

    if (targetUsers.length === 0) {
      throw new Error("No users found in the selected group");
    }

    // Send SMS in batches or concurrently
    const results = await Promise.all(
      targetUsers.map(async (user) => {
        const res = await sendSMS(user.phone, message);

        // Log notification
        await db.insert(notifications).values({
          userId: user.id,
          message,
          type: "SMS",
          status: res.success ? "sent" : "failed",
          sentAt: new Date(),
        });

        return res.success;
      })
    );

    const sentCount = results.filter(r => r).length;

    revalidatePath("/communication/broadcast");
    return { success: true, sentCount };
  } catch (error: any) {
    console.error("Broadcast failed:", error);
    return { success: false, error: error.message };
  }
}
