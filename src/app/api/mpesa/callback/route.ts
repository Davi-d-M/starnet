import { NextResponse } from "next/server";
import db from "../../../../../db/drizzle";
import { users, payments, routers } from "../../../../../db/schema";
import { eq } from "drizzle-orm";
import { MikroTikAPI } from "@/lib/mikrotik";
import { sendSMS } from "@/lib/sms";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { Body } = body;

    // Check if payment was successful
    if (Body.stkCallback.ResultCode === 0) {
      const metadata = Body.stkCallback.CallbackMetadata.Item;
      const amount = metadata.find((i: any) => i.Name === "Amount").Value;
      const receipt = metadata.find((i: any) => i.Name === "MpesaReceiptNumber").Value;
      const phone = metadata.find((i: any) => i.Name === "PhoneNumber").Value;

      // 1. Find user by phone (Safaricom format 254...)
      // We might need to handle different phone formats in DB vs M-Pesa
      const [user] = await db.select().from(users).where(eq(users.phone, phone.toString()));

      if (user) {
        // 2. Record payment
        await db.insert(payments).values({
          userId: user.id,
          amount: amount.toString(),
          transactionId: receipt,
          status: "completed",
        });

        // 3. Logic: If user is inactive, activate them. If active, add to wallet.
        if (user.status === 'inactive') {
            // Extend subscription (Add 30 days)
            const nextDate = new Date();
            nextDate.setDate(nextDate.getDate() + 30);

            await db.update(users).set({
              status: "active",
              nextDisconnectionDate: nextDate,
            }).where(eq(users.id, user.id));

            // Re-enable on MikroTik
            if (user.routerId) {
              const [router] = await db.select().from(routers).where(eq(routers.id, user.routerId));
              if (router) {
                const api = new MikroTikAPI({
                  host: router.host,
                  username: router.username,
                  password: router.password,
                });

                if (user.connectionType === "pppoe") {
                  await api.enablePPPoESecret(user.mikrotikUser!);
                } else {
                  await api.enableHotspotUser(user.mikrotikUser!);
                }
              }
            }
        } else {
            // User is already active, add the amount to their wallet
            const newBalance = (Number(user.walletBalance || 0) + Number(amount)).toFixed(2);
            await db.update(users)
                .set({ walletBalance: newBalance })
                .where(eq(users.id, user.id));
        }

        // 5. Send confirmation SMS
        await sendSMS(
          user.phone,
          `Payment of Ksh ${amount} received. Receipt: ${receipt}. ${user.status === 'inactive' ? 'Your internet has been restored.' : 'Added to your wallet balance.'} Thank you!`
        );
      }
    }

    return NextResponse.json({ ResultCode: 0, ResultDesc: "Success" });
  } catch (error) {
    console.error("M-Pesa Callback Error:", error);
    return NextResponse.json({ ResultCode: 1, ResultDesc: "Internal Error" });
  }
}
