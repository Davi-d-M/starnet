"use server";

import db from "../../../db/drizzle";
import { users, payments } from "../../../db/schema";

export async function exportUsersToCSV() {
  try {
    const allUsers = await db.select().from(users);

    if (allUsers.length === 0) return { success: false, error: "No users to export" };

    const headers = Object.keys(allUsers[0]).join(",");
    const rows = allUsers.map(u => Object.values(u).join(",")).join("\n");
    const csvContent = `${headers}\n${rows}`;

    return { success: true, csv: csvContent };
  } catch (error: any) {
    console.error("Export failed:", error);
    return { success: false, error: error.message };
  }
}

export async function exportPaymentsToCSV() {
  try {
    const allPayments = await db.select().from(payments);

    if (allPayments.length === 0) return { success: false, error: "No payments to export" };

    const headers = Object.keys(allPayments[0]).join(",");
    const rows = allPayments.map(p => Object.values(p).join(",")).join("\n");
    const csvContent = `${headers}\n${rows}`;

    return { success: true, csv: csvContent };
  } catch (error: any) {
    console.error("Export failed:", error);
    return { success: false, error: error.message };
  }
}
