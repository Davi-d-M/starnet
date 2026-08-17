import { NextResponse } from "next/server";
import db from "../../../../../../db/drizzle";
import { payments, users, packages } from "../../../../../../db/schema";
import { eq } from "drizzle-orm";

export async function GET(request: Request, { params }: { params: { id: string } }) {
  try {
    const paymentId = parseInt(params.id);
    const [payment] = await db.select().from(payments).where(eq(payments.id, paymentId));

    if (!payment) return NextResponse.json({ error: "Payment not found" }, { status: 404 });

    const [user] = await db.select().from(users).where(eq(users.id, payment.userId));
    if (!user) return NextResponse.json({ error: "User not found" }, { status: 404 });

    const [pkg] = await db.select().from(packages).where(eq(packages.id, user.packageId!));

    // Note: In production, use 'jspdf' or 'pdf-lib' here.
    // For now, we return a structured receipt HTML that the browser can print.

    const html = `
      <html>
        <head>
          <style>
            body { font-family: sans-serif; padding: 40px; }
            .header { display: flex; justify-content: space-between; border-bottom: 2px solid #eee; padding-bottom: 20px; }
            .company-info h1 { color: #3b82f6; margin: 0; }
            .invoice-details { text-align: right; }
            .billing-info { margin-top: 40px; display: grid; grid-template-cols: 1fr 1fr; gap: 40px; }
            table { width: 100%; margin-top: 40px; border-collapse: collapse; }
            th { text-align: left; background: #f8fafc; padding: 12px; }
            td { padding: 12px; border-bottom: 1px solid #eee; }
            .total { text-align: right; margin-top: 40px; font-size: 20px; font-weight: bold; }
          </style>
        </head>
        <body>
          <div class="header">
            <div class="company-info">
              <h1>ISP Solution</h1>
              <p>Your Reliable Connection</p>
            </div>
            <div class="invoice-details">
              <h2>INVOICE</h2>
              <p>Receipt #: ${payment.transactionId}</p>
              <p>Date: ${payment.paymentDate?.toLocaleDateString()}</p>
            </div>
          </div>

          <div class="billing-info">
            <div>
              <strong>Bill To:</strong>
              <p>${user.name}</p>
              <p>${user.phone}</p>
              <p>${user.email || ""}</p>
            </div>
          </div>

          <table>
            <thead>
              <tr>
                <th>Description</th>
                <th>Quantity</th>
                <th>Price</th>
                <th>Amount</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>${pkg?.name || "Internet Subscription"} Renewal - 30 Days</td>
                <td>1</td>
                <td>Ksh ${payment.amount}</td>
                <td>Ksh ${payment.amount}</td>
              </tr>
            </tbody>
          </table>

          <div class="total">
            Total: Ksh ${payment.amount}
          </div>

          <div style="margin-top: 100px; text-align: center; color: #94a3b8; font-size: 12px;">
            Thank you for your business! This is a computer-generated receipt.
          </div>
          <script>window.print();</script>
        </body>
      </html>
    `;

    return new Response(html, {
      headers: {
        "Content-Type": "text/html",
      },
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
