"use server";

import db from "../../../db/drizzle";
import { packages } from "../../../db/schema";
import { revalidatePath } from "next/cache";
import { eq } from "drizzle-orm";

export async function addPackage(formData: FormData) {
  const name = formData.get("name") as string;
  const type = formData.get("type") as "pppoe" | "hotspot";
  const bandwidthLimit = formData.get("bandwidthLimit") as string;
  const price = formData.get("price") as string;

  try {
    await db.insert(packages).values({
      name,
      type,
      bandwidthLimit,
      price,
    });

    revalidatePath("/packages");
    return { success: true };
  } catch (error) {
    console.error("Failed to add package:", error);
    return { success: false, error: "Failed to add package" };
  }
}

export async function updatePackage(id: number, formData: FormData) {
  const name = formData.get("name") as string;
  const type = formData.get("type") as "pppoe" | "hotspot";
  const bandwidthLimit = formData.get("bandwidthLimit") as string;
  const price = formData.get("price") as string;

  try {
    await db.update(packages)
      .set({
        name,
        type,
        bandwidthLimit,
        price,
      })
      .where(eq(packages.id, id));

    revalidatePath("/packages");
    return { success: true };
  } catch (error) {
    console.error("Failed to update package:", error);
    return { success: false, error: "Failed to update package" };
  }
}

export async function deletePackage(id: number) {
  try {
    await db.delete(packages).where(eq(packages.id, id));
    revalidatePath("/packages");
    return { success: true };
  } catch (error) {
    console.error("Failed to delete package:", error);
    return { success: false };
  }
}
