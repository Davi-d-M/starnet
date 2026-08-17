"use server";

import db from "../../../db/drizzle";
import { leads } from "../../../db/schema";
import { revalidatePath } from "next/cache";
import { eq } from "drizzle-orm";

export async function createLead(formData: FormData) {
  const name = formData.get("name") as string;
  const phone = formData.get("phone") as string;
  const location = formData.get("location") as string;
  const notes = formData.get("notes") as string;

  try {
    await db.insert(leads).values({
      name,
      phone,
      location,
      notes,
      status: "new",
    });

    revalidatePath("/leads");
    return { success: true };
  } catch (error: any) {
    console.error("Failed to create lead:", error);
    return { success: false, error: error.message };
  }
}

export async function updateLeadStatus(leadId: number, newStatus: string) {
  try {
    await db.update(leads)
      .set({
        status: newStatus,
        updatedAt: new Date()
      })
      .where(eq(leads.id, leadId));

    revalidatePath("/leads");
    return { success: true };
  } catch (error: any) {
    console.error("Failed to update lead status:", error);
    return { success: false, error: error.message };
  }
}
