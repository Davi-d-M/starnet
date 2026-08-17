"use server";

import db from "../../../db/drizzle";
import { admins } from "../../../db/schema";
import { revalidatePath } from "next/cache";
import { eq } from "drizzle-orm";

export async function addStaffMember(formData: FormData) {
  const username = formData.get("username") as string;
  const password = formData.get("password") as string;
  const phone = formData.get("phone") as string;
  const role = formData.get("role") as string || "technician";

  try {
    await db.insert(admins).values({
      username,
      password, // In a real app, hash this!
      phone,
      role: role as any,
    });

    revalidatePath("/staff");
    return { success: true };
  } catch (error: any) {
    console.error("Failed to add staff member:", error);
    return { success: false, error: error.message };
  }
}

export async function deleteStaffMember(id: number) {
  try {
    await db.delete(admins).where(eq(admins.id, id));
    revalidatePath("/staff");
    return { success: true };
  } catch (error) {
    console.error("Failed to delete staff member:", error);
    return { success: false };
  }
}
