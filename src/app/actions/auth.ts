"use server";

import db from "../../../db/drizzle";
import { admins } from "../../../db/schema";
import { eq } from "drizzle-orm";

export async function verifyAdminCredentials(formData: FormData) {
  const username = formData.get("username") as string;
  const password = formData.get("password") as string;

  try {
    const [admin] = await db
      .select()
      .from(admins)
      .where(eq(admins.username, username));

    if (!admin) {
      return { success: false, error: "Invalid username or password" };
    }

    // In a real app, use bcrypt to compare passwords
    if (admin.password !== password) {
      return { success: false, error: "Invalid username or password" };
    }

    // Trigger OTP send via the API or directly call the logic
    // For simplicity, we'll tell the client to request OTP for this admin's phone
    return {
      success: true,
      phone: admin.phone,
      needs2FA: true
    };
  } catch (error: any) {
    console.error("Admin Login Error:", error);
    return { success: false, error: "Authentication failed" };
  }
}
