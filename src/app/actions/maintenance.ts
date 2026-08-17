"use server";

import db from "../../../db/drizzle";
import { routers, maintenanceLogs, users } from "../../../db/schema";
import { revalidatePath } from "next/cache";
import { eq } from "drizzle-orm";
import { sendSMS } from "@/lib/sms";

export async function scheduleMaintenance(formData: FormData) {
  const routerId = parseInt(formData.get("routerId") as string);
  const title = formData.get("title") as string;
  const description = formData.get("description") as string;
  const startAt = new Date(formData.get("startAt") as string);
  const endAt = new Date(formData.get("endAt") as string);

  try {
    const [router] = await db.select().from(routers).where(eq(routers.id, routerId));
    if (!router) throw new Error("Router not found");

    // 1. Log maintenance
    await db.insert(maintenanceLogs).values({
      routerId,
      title,
      description,
      scheduledStart: startAt,
      scheduledEnd: endAt,
      status: 'scheduled',
    });

    // 2. Update router status (optional, maybe set a flag)
    await db.update(routers)
        .set({
            maintenanceStart: startAt,
            maintenanceEnd: endAt,
            updatedAt: new Date()
        })
        .where(eq(routers.id, routerId));

    // 3. Notify users on this router
    const affectedUsers = await db.select().from(users).where(eq(users.routerId, routerId));

    const message = `NOTICE: Scheduled maintenance for ${router.name} on ${startAt.toLocaleString()}. Expect temporary downtime. We apologize for any inconvenience.`;

    await Promise.all(
        affectedUsers.map(u => sendSMS(u.phone, message))
    );

    revalidatePath("/routers");
    revalidatePath("/outages");
    return { success: true };
  } catch (error: any) {
    console.error("Failed to schedule maintenance:", error);
    return { success: false, error: error.message };
  }
}
