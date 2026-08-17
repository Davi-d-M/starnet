"use server";

import db from "../../../db/drizzle";
import { users, routers, packages } from "../../../db/schema";
import { revalidatePath } from "next/cache";
import { eq } from "drizzle-orm";
import { MikroTikAPI } from "@/lib/mikrotik";

export async function createUser(formData: FormData) {
  const name = formData.get("name") as string;
  const phone = formData.get("phone") as string;
  const email = formData.get("email") as string;
  const connectionType = formData.get("connectionType") as "pppoe" | "hotspot";
  const routerId = parseInt(formData.get("routerId") as string);
  const packageId = parseInt(formData.get("packageId") as string);
  const mikrotikUser = formData.get("mikrotikUser") as string;
  const mikrotikPassword = formData.get("mikrotikPassword") as string;

  try {
    // 1. Get Router and Package info
    const [router] = await db.select().from(routers).where(eq(routers.id, routerId));
    const [pkg] = await db.select().from(packages).where(eq(packages.id, packageId));

    if (!router) throw new Error("Router not found");
    if (!pkg) throw new Error("Package not found");

    // 2. Sync with MikroTik
    const api = new MikroTikAPI({
      host: router.host,
      port: router.port || 443,
      username: router.username,
      password: router.password,
    });

    if (connectionType === "pppoe") {
      await api.addPPPoESecret(mikrotikUser, mikrotikPassword, "default"); // In real use, map profile to pkg.bandwidthLimit
    } else {
      await api.addHotspotUser(mikrotikUser, mikrotikPassword, "default");
    }

    // 3. Save to DB
    await db.insert(users).values({
      name,
      phone,
      email,
      connectionType,
      routerId,
      packageId,
      mikrotikUser,
      mikrotikPassword,
      status: "active",
    });

    revalidatePath("/users");
    return { success: true };
  } catch (error: any) {
    console.error("Failed to create user:", error);
    return { success: false, error: error.message || "Failed to create user" };
  }
}

export async function toggleUserStatus(userId: number, currentStatus: string) {
  try {
    const [user] = await db.select().from(users).where(eq(users.id, userId));
    if (!user || !user.routerId) throw new Error("User or Router not found");

    const [router] = await db.select().from(routers).where(eq(routers.id, user.routerId));
    if (!router) throw new Error("Router not found");

    const api = new MikroTikAPI({
      host: router.host,
      username: router.username,
      password: router.password,
    });

    const newStatus = currentStatus === "active" ? "inactive" : "active";

    // Update MikroTik
    if (user.connectionType === "pppoe") {
      if (newStatus === "inactive") await api.disablePPPoESecret(user.mikrotikUser!);
      else await api.enablePPPoESecret(user.mikrotikUser!);
    } else {
      if (newStatus === "inactive") await api.disableHotspotUser(user.mikrotikUser!);
      else await api.enableHotspotUser(user.mikrotikUser!);
    }

    // Update DB
    await db.update(users).set({ status: newStatus as any }).where(eq(users.id, userId));

    revalidatePath("/users");
    return { success: true };
  } catch (error) {
    console.error("Toggle status failed:", error);
    return { success: false };
  }
}
