"use server";

import db from "../../../db/drizzle";
import { expenses } from "../../../db/schema";
import { revalidatePath } from "next/cache";

export async function addExpense(formData: FormData) {
  const category = formData.get("category") as string;
  const description = formData.get("description") as string;
  const amount = formData.get("amount") as string;
  const dateStr = formData.get("date") as string;

  try {
    await db.insert(expenses).values({
      category,
      description,
      amount,
      date: dateStr ? new Date(dateStr) : new Date(),
    });

    revalidatePath("/expenses");
    return { success: true };
  } catch (error: any) {
    console.error("Failed to add expense:", error);
    return { success: false, error: error.message };
  }
}
