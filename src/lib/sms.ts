/**
 * Africa's Talking SMS Utility
 */

export async function sendSMS(to: string, message: string) {
  const username = process.env.AT_USERNAME || "sandbox";
  const apiKey = process.env.AT_API_KEY;
  const from = process.env.AT_SENDER_ID || "Sandbox";

  if (!apiKey) {
    console.warn("Africa's Talking API Key is missing. SMS not sent.");
    return { success: false, error: "API Key missing" };
  }

  // Format phone to international format if needed (+254...)
  const formattedPhone = to.startsWith("0") ? `+254${to.substring(1)}` : (to.startsWith("+") ? to : `+${to}`);

  try {
    const params = new URLSearchParams();
    params.append("username", username);
    params.append("to", formattedPhone);
    params.append("message", message);
    if (from) params.append("from", from);

    const response = await fetch(
      username === "sandbox"
        ? "https://api.sandbox.africastalking.com/version1/messaging"
        : "https://api.africastalking.com/version1/messaging",
      {
        method: "POST",
        headers: {
          "Accept": "application/json",
          "Content-Type": "application/x-www-form-urlencoded",
          "apiKey": apiKey,
        },
        body: params.toString(),
      }
    );

    const data = await response.json();
    console.log("SMS Response:", data);
    return { success: true, data };
  } catch (error) {
    console.error("SMS failed:", error);
    return { success: false, error };
  }
}
