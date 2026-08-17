"use server";

import db from "../../../db/drizzle";
import { routerBackups, routers } from "../../../db/schema";
import { revalidatePath } from "next/cache";
import { eq } from "drizzle-orm";
import { MikroTikAPI } from "@/lib/mikrotik";

export async function triggerRouterBackup(routerId: number) {
  try {
    const [router] = await db.select().from(routers).where(eq(routers.id, routerId));
    if (!router) throw new Error("Router not found");

    const api = new MikroTikAPI({
        host: router.host,
        username: router.username,
        password: router.password,
    });

    // In a real Mikrotik REST API scenario, we'd trigger an export script
    // and fetch the result. Here we'll simulate the backup script content.
    const mockBackupScript = `# MikroTik RouterOS Backup - ${new Date().toISOString()}\n/ip address add address=${router.host} interface=ether1\n/ppp secret add name=test password=test service=pppoe`;

    await db.insert(routerBackups).values({
      routerId,
      configScript: mockBackupScript,
    });

    revalidatePath("/routers");
    return { success: true };
  } catch (error: any) {
    console.error("Backup failed:", error);
    return { success: false, error: error.message };
  }
}
