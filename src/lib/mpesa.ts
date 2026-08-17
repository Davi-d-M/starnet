/**
 * M-Pesa Daraja API Utility
 */

export async function getAccessToken() {
  const key = process.env.MPESA_CONSUMER_KEY;
  const secret = process.env.MPESA_CONSUMER_SECRET;

  if (!key || !secret) {
    throw new Error("M-Pesa Consumer Key or Secret is missing in environment variables");
  }

  const auth = Buffer.from(`${key}:${secret}`).toString("base64");

  try {
    const res = await fetch(
      "https://sandbox.safaricom.co.ke/oauth/v1/generate?grant_type=client_credentials",
      {
        headers: { Authorization: `Basic ${auth}` },
      }
    );

    const data = await res.json();
    return data.access_token;
  } catch (error) {
    console.error("Failed to get M-Pesa access token:", error);
    throw error;
  }
}

export async function initiateSTKPush(phone: string, amount: number, accountRef: string) {
  const token = await getAccessToken();

  // Format phone to 2547XXXXXXXX
  const formattedPhone = phone.startsWith("0") ? `254${phone.substring(1)}` : phone.replace("+", "");

  const timestamp = new Date().toISOString().replace(/[-:T.Z]/g, "").slice(0, 14);
  const password = Buffer.from(
    (process.env.MPESA_SHORTCODE || "174379") +
    (process.env.MPESA_PASSKEY || "") +
    timestamp
  ).toString("base64");

  const payload = {
    BusinessShortCode: process.env.MPESA_SHORTCODE || "174379",
    Password: password,
    Timestamp: timestamp,
    TransactionType: "CustomerPayBillOnline",
    Amount: Math.round(amount),
    PartyA: formattedPhone,
    PartyB: process.env.MPESA_SHORTCODE || "174379",
    PhoneNumber: formattedPhone,
    CallBackURL: process.env.MPESA_CALLBACK_URL,
    AccountReference: accountRef,
    TransactionDesc: `Payment for Internet Service - ${accountRef}`,
  };

  try {
    const response = await fetch(
      "https://sandbox.safaricom.co.ke/mpesa/stkpush/v1/processrequest",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      }
    );

    return await response.json();
  } catch (error) {
    console.error("STK Push failed:", error);
    throw error;
  }
}
