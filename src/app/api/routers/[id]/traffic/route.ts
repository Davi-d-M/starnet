import { NextResponse } from "next/server";
import db from "../../../../../../db/drizzle";
import { routers } from "../../../../../../db/schema";
import { eq } from "drizzle-orm";
import { MikroTikAPI } from "@/lib/mikrotik";

export async function GET(
  request: Request,
  { params }: { params: { id: string } }
) {
  try {
    const routerId = parseInt(params.id);
    const [router] = await db.select().from(routers).where(eq(routers.id, routerId));

    if (!router) {
      return NextResponse.json({ error: "Router not found" }, { status: 404 });
    }

    const api = new MikroTikAPI({
      host: router.host,
      port: router.port || 8728,
      username: router.username,
      password: router.password,
    });

    // Fetch interface monitor-traffic (simulated for RouterOS 7 REST API)
    // Note: In real Mikrotik REST API, we'd query /interface/monitor-traffic
    const stats = await api.getInterfaceStats();

    // Transform into a graphable format
    return NextResponse.json({
      timestamp: new Date().toISOString(),
      rx: stats[0]?.["rx-bits-per-second"] || 0,
      tx: stats[0]?.["tx-bits-per-second"] || 0,
    });
  } catch (error: any) {
    console.error("Traffic API Error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
