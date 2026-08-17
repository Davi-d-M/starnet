"use server";

import db from "../../../db/drizzle";
import { vouchers, packages, routers } from "../../../db/schema";
import { revalidatePath } from "next/cache";
import { eq } from "drizzle-orm";
import { MikroTikAPI } from "@/lib/mikrotik";

export async function generateVouchers(formData: FormData) {
  const packageId = parseInt(formData.get("packageId") as string);
  const count = parseInt(formData.get("count") as string) || 10;

  try {
    const [pkg] = await db.select().from(packages).where(eq(packages.id, packageId));
    if (!pkg) throw new Error("Package not found");

    const newVouchers = [];
    for (let i = 0; i < count; i++) {
      // Generate a unique 8-character code
      const code = Math.random().toString(36).substring(2, 10).toUpperCase();
      newVouchers.push({
        code,
        packageId,
        status: "available",
      });
    }

    await db.insert(vouchers).values(newVouchers);

    revalidatePath("/vouchers");
    return { success: true, count: newVouchers.length };
  } catch (error: any) {
    console.error("Voucher Generation Failed:", error);
    return { success: false, error: error.message };
  }
}

export async function deleteVoucher(id: number) {
  try {
    await db.delete(vouchers).where(eq(vouchers.id, id));
    revalidatePath("/vouchers");
    return { success: true };
  } catch (error) {
    console.error("Failed to delete voucher:", error);
    return { success: false };
  }
}
