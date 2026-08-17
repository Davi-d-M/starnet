"use server";

import db from "../../../db/drizzle";
import { users, routers } from "../../../db/schema";
import { eq } from "drizzle-orm";
import { MikroTikAPI } from "@/lib/mikrotik";

export async function getLiveSessionStats(userId: number) {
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

    let sessionInfo = null;

    if (user.connectionType === "pppoe") {
      const activeSessions = await api.getActivePPPoESessions();
      sessionInfo = activeSessions.find((s: any) => s.name === user.mikrotikUser);
    } else {
      const activeSessions = await api.getActiveHotspotSessions();
      sessionInfo = activeSessions.find((s: any) => s.user === user.mikrotikUser);
    }

    if (!sessionInfo) {
      return { online: false };
    }

    return {
      online: true,
      uptime: sessionInfo.uptime || "N/A",
      address: sessionInfo.address || sessionInfo["remote-address"] || "N/A",
      bytesIn: sessionInfo["bytes-in"] || 0,
      bytesOut: sessionInfo["bytes-out"] || 0,
    };
  } catch (error) {
    console.error("Failed to fetch live stats:", error);
    return { error: "Failed to connect to router", online: false };
  }
}
