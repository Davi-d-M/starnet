"use server";

import db from "../../../db/drizzle";
import { portalConfigs } from "../../../db/schema";
import { revalidatePath } from "next/cache";
import { eq } from "drizzle-orm";

export async function savePortalConfig(data: any) {
  try {
    // For simplicity, we assume there's only one global config or we update the first one
    const [existing] = await db.select().from(portalConfigs).limit(1);

    if (existing) {
      await db
        .update(portalConfigs)
        .set({
          ...data,
          updatedAt: new Date(),
        })
        .where(eq(portalConfigs.id, existing.id));
    } else {
      await db.insert(portalConfigs).values(data);
    }

    revalidatePath("/portal-designer");
    revalidatePath("/portal");
    return { success: true };
  } catch (error: any) {
    console.error("Failed to save portal config:", error);
    return { success: false, error: error.message };
  }
}

export async function getPortalConfig() {
  try {
    const [config] = await db.select().from(portalConfigs).limit(1);
    return config || null;
  } catch (error) {
    console.error("Failed to fetch portal config:", error);
    return null;
  }
}
