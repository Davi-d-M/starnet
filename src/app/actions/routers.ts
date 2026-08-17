"use server";

import db from "../../../db/drizzle";
import { routers } from "../../../db/schema";
import { revalidatePath } from "next/cache";
import { eq } from "drizzle-orm";
import { MikroTikAPI } from "@/lib/mikrotik";

export async function addRouter(formData: FormData) {
  const name = formData.get("name") as string;
  const host = formData.get("host") as string;
  const port = parseInt(formData.get("port") as string) || 8728;
  const username = formData.get("username") as string;
  const password = formData.get("password") as string;

  try {
    await db.insert(routers).values({
      name,
      host,
      port,
      username,
      password,
      status: "offline",
    });

    revalidatePath("/routers");
    return { success: true };
  } catch (error) {
    console.error("Failed to add router:", error);
    return { success: false, error: "Failed to add router" };
  }
}

export async function checkRouterStatus(routerId: number) {
  try {
    const [router] = await db.select().from(routers).where(eq(routers.id, routerId));
    if (!router) throw new Error("Router not found");

    const api = new MikroTikAPI({
      host: router.host,
      port: router.port || 8728,
      username: router.username,
      password: router.password,
    });

    let status = "offline";
    try {
      await api.getSystemResource();
      status = "online";
    } catch (err) {
      console.error(`Router ${router.name} check failed:`, err);
    }

    await db.update(routers).set({
      status,
      updatedAt: new Date()
    }).where(eq(routers.id, routerId));

    revalidatePath("/routers");
    return { success: true, status };
  } catch (error: any) {
    console.error("Router status check failed:", error);
    return { success: false, error: error.message };
  }
}
