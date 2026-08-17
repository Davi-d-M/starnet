"use server";

import db from "../../../db/drizzle";
import { tickets } from "../../../db/schema";
import { revalidatePath } from "next/cache";
import { eq } from "drizzle-orm";

export async function createTicket(formData: FormData) {
  const userId = parseInt(formData.get("userId") as string);
  const subject = formData.get("subject") as string;
  const description = formData.get("description") as string;
  const priority = formData.get("priority") as string || "medium";

  try {
    await db.insert(tickets).values({
      userId,
      subject,
      description,
      priority,
      status: "open",
    });

    revalidatePath("/portal");
    revalidatePath("/tickets");
    return { success: true };
  } catch (error: any) {
    console.error("Failed to create ticket:", error);
    return { success: false, error: error.message };
  }
}

export async function updateTicketStatus(ticketId: number, status: string) {
  try {
    await db.update(tickets)
      .set({
        status,
        updatedAt: new Date()
      })
      .where(eq(tickets.id, ticketId));

    revalidatePath("/tickets");
    revalidatePath("/portal");
    return { success: true };
  } catch (error: any) {
    console.error("Failed to update ticket:", error);
    return { success: false, error: error.message };
  }
}
