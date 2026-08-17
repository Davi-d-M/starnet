"use server";

import db from "../../../db/drizzle";
import { inventoryItems, hardwareAssignments } from "../../../db/schema";
import { revalidatePath } from "next/cache";
import { eq } from "drizzle-orm";

export async function addInventoryItem(formData: FormData) {
  const serialNumber = formData.get("serialNumber") as string;
  const model = formData.get("model") as string;
  const type = formData.get("type") as string;
  const notes = formData.get("notes") as string;

  try {
    await db.insert(inventoryItems).values({
      serialNumber,
      model,
      type,
      notes,
      status: "in-stock",
    });

    revalidatePath("/inventory");
    return { success: true };
  } catch (error: any) {
    console.error("Failed to add inventory item:", error);
    return { success: false, error: error.message };
  }
}

export async function assignHardware(formData: FormData) {
  const userId = parseInt(formData.get("userId") as string);
  const itemId = parseInt(formData.get("itemId") as string);

  try {
    // 1. Check if item is available
    const [item] = await db.select().from(inventoryItems).where(eq(inventoryItems.id, itemId));
    if (!item || item.status !== "in-stock") {
      throw new Error("Item is not available for assignment");
    }

    // 2. Create assignment
    await db.insert(hardwareAssignments).values({
      userId,
      itemId,
      status: "active",
    });

    // 3. Update item status
    await db.update(inventoryItems)
      .set({ status: "deployed", updatedAt: new Date() })
      .where(eq(inventoryItems.id, itemId));

    revalidatePath("/inventory");
    revalidatePath("/users");
    return { success: true };
  } catch (error: any) {
    console.error("Hardware assignment failed:", error);
    return { success: false, error: error.message };
  }
}
