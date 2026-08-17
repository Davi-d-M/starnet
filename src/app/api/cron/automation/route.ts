import { NextResponse } from "next/server";
import db from "../../../../../../db/drizzle";
import { users, routers, outages } from "../../../../../../db/schema";
import { eq, lte, and, gte, isNull } from "drizzle-orm";
import { MikroTikAPI } from "@/lib/mikrotik";
import { sendSMS } from "@/lib/sms";
import { sendTelegramAlert } from "@/lib/telegram";

export async function GET() {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // 0. ROUTER HEALTH CHECK & AUTOMATIC OUTAGE LOGGING
    const allRouters = await db.select().from(routers);
    for (const router of allRouters) {
      try {
        const api = new MikroTikAPI({
          host: router.host,
          username: router.username,
          password: router.password,
        });
        await api.getSystemResource();

        if (router.status !== "online") {
          await db.update(routers).set({ status: "online", updatedAt: new Date() }).where(eq(routers.id, router.id));

          // Close active outage record if it exists
          await db.update(outages)
            .set({
              endAt: new Date(),
              status: "resolved"
            })
            .where(and(eq(outages.routerId, router.id), eq(outages.status, "ongoing")));

          await sendTelegramAlert(`✅ Router *${router.name}* is back ONLINE.`);
        }
      } catch (err) {
        if (router.status !== "offline") {
          await db.update(routers).set({ status: "offline", updatedAt: new Date() }).where(eq(routers.id, router.id));

          // Log new outage
          await db.insert(outages).values({
            routerId: router.id,
            startAt: new Date(),
            status: "ongoing",
            reason: "Automatic detection: Health check failed",
          });

          await sendTelegramAlert(`❌ Router *${router.name}* is OFFLINE! Please check connectivity.`);
        }
      }
    }

    // 1. DISCONNECTIONS (Users whose date is today or earlier and are still active)
    const expiringUsers = await db.select().from(users).where(
      and(
        eq(users.status, "active"),
        lte(users.nextDisconnectionDate, today)
      )
    );

    for (const user of expiringUsers) {
      // Disable on MikroTik
      if (user.routerId) {
        const [router] = await db.select().from(routers).where(eq(routers.id, user.routerId));
        if (router) {
          const api = new MikroTikAPI({
            host: router.host,
            username: router.username,
            password: router.password,
          });

          if (user.connectionType === "pppoe") {
            await api.disablePPPoESecret(user.mikrotikUser!);
          } else {
            await api.disableHotspotUser(user.mikrotikUser!);
          }
        }
      }

      // Update DB status
      await db.update(users).set({ status: "inactive" }).where(eq(users.id, user.id));

      // Send Disconnection SMS
      await sendSMS(
        user.phone,
        `Your internet service has been suspended due to non-payment. Please pay to restore connection. Account: ${user.name}`
      );
    }

    // 2. REMINDERS (1 day and 2 days before)
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const twoDaysTime = new Date(today);
    twoDaysTime.setDate(twoDaysTime.getDate() + 2);

    // 1-day reminders
    const oneDayReminderUsers = await db.select().from(users).where(
      and(
        eq(users.status, "active"),
        eq(users.nextDisconnectionDate, tomorrow)
      )
    );

    for (const user of oneDayReminderUsers) {
      await sendSMS(
        user.phone,
        `REMINDER: Your internet subscription expires tomorrow. Please pay to avoid disconnection. Account: ${user.name}`
      );
    }

    // 2-day reminders
    const twoDayReminderUsers = await db.select().from(users).where(
      and(
        eq(users.status, "active"),
        eq(users.nextDisconnectionDate, twoDaysTime)
      )
    );

    for (const user of twoDayReminderUsers) {
      await sendSMS(
        user.phone,
        `REMINDER: Your internet subscription expires in 2 days. Please pay to ensure continuous service. Account: ${user.name}`
      );
    }

    // 3. FAIR USAGE POLICY (FUP) CHECKS
    const usersWithLimits = await db.select({
      id: users.id,
      name: users.name,
      phone: users.phone,
      mikrotikUser: users.mikrotikUser,
      routerId: users.routerId,
      connectionType: users.connectionType,
      usageLimit: packages.usageLimit,
    })
    .from(users)
    .innerJoin(packages, eq(users.packageId, packages.id))
    .where(and(eq(users.status, "active"), gte(packages.usageLimit, 1)));

    for (const user of usersWithLimits) {
      if (user.routerId) {
        const [router] = await db.select().from(routers).where(eq(routers.id, user.routerId));
        if (router) {
          const api = new MikroTikAPI({
            host: router.host,
            username: router.username,
            password: router.password,
          });

          // In real production, you fetch real usage from /ppp/active or /ip/hotspot/active
          // Here we simulate a check
          const mockUsageGB = Math.random() * 600; // Simulated usage

          if (mockUsageGB > user.usageLimit!) {
            // Apply throttling (assume "throttled" profile exists on router)
            if (user.connectionType === "pppoe") {
              await api.updatePPPoEProfile(user.mikrotikUser!, "throttled");
            } else {
              await api.updateHotspotProfile(user.mikrotikUser!, "throttled");
            }

            await sendSMS(
              user.phone,
              `FUP ALERT: You have exceeded your monthly data limit of ${user.usageLimit}GB. Your speed has been reduced until the next billing cycle.`
            );
          }
        }
      }
    }

    return NextResponse.json({
      success: true,
      disconnected: expiringUsers.length,
      reminders: oneDayReminderUsers.length + twoDayReminderUsers.length,
      fupChecks: usersWithLimits.length
    });
  } catch (error) {
    console.error("Automation Cron Error:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
