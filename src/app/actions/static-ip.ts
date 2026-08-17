"use server";

import db from "../../../db/drizzle";
import { staticIps, users, routers } from "../../../db/schema";
import { revalidatePath } from "next/cache";
import { eq } from "drizzle-orm";
import { MikroTikAPI } from "@/lib/mikrotik";

export async function assignStaticIp(formData: FormData) {
  const userId = parseInt(formData.get("userId") as string);
  const ipAddress = formData.get("ipAddress") as string;
  const subnet = formData.get("subnet") as string;
  const gateway = formData.get("gateway") as string;

  try {
    const [user] = await db.select().from(users).where(eq(users.id, userId));
    if (!user || !user.routerId) throw new Error("User or Router not found");

    const [router] = await db.select().from(routers).where(eq(routers.id, user.routerId));
    if (!router) throw new Error("Router not found");

    // Sync to MikroTik (Optional: depends on if you use Address Lists or Static Leases)
    // For PPPoE, we usually set 'remote-address' on the secret.
    const api = new MikroTikAPI({
        host: router.host,
        username: router.username,
        password: router.password,
    });

    // In a real scenario, you'd update the PPPoE secret or Hotspot user
    // await api.updatePPPoESecret(user.mikrotikUser, { "remote-address": ipAddress });

    await db.insert(staticIps).values({
      userId,
      ipAddress,
      subnet,
      gateway,
      status: "active",
    });

    revalidatePath("/static-ip");
    return { success: true };
  } catch (error: any) {
    console.error("Static IP Assignment Failed:", error);
    return { success: false, error: error.message };
  }
}
