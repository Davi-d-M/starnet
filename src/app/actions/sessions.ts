"use server";

import db from "../../../db/drizzle";
import { routers } from "../../../db/schema";
import { MikroTikAPI } from "@/lib/mikrotik";

export async function getAllActiveSessions() {
  const allRouters = await db.select().from(routers);
  let allSessions: any[] = [];

  for (const router of allRouters) {
    try {
      const api = new MikroTikAPI({
        host: router.host,
        username: router.username,
        password: router.password,
        port: router.port || 8728
      });

      const pppoe = await api.getActivePPPoESessions();
      const hotspot = await api.getActiveHotspotSessions();

      const taggedPppoe = pppoe.map((s: any) => ({ ...s, type: 'PPPoE', routerName: router.name }));
      const taggedHotspot = hotspot.map((s: any) => ({ ...s, type: 'Hotspot', routerName: router.name }));

      allSessions = [...allSessions, ...taggedPppoe, ...taggedHotspot];
    } catch (err) {
      console.error(`Failed to fetch sessions for ${router.name}:`, err);
    }
  }

  return allSessions;
}

export async function detectSharedAccounts() {
  const sessions = await getAllActiveSessions();
  const sharingAlerts: any[] = [];

  // Group by name
  const userGroups = sessions.reduce((acc: any, session: any) => {
    if (!acc[session.name]) acc[session.name] = [];
    acc[session.name].push(session);
    return acc;
  }, {});

  for (const name in userGroups) {
    const userSessions = userGroups[name];
    if (userSessions.length > 1) {
      // Basic sharing detection: more than 1 active session
      sharingAlerts.push({
        name,
        sessions: userSessions.length,
        macs: userSessions.map((s: any) => s['caller-id'] || s['mac-address']),
        router: userSessions[0].routerName,
      });
    }
  }

  return sharingAlerts;
}

