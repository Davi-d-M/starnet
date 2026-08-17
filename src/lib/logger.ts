import db from "../../db/drizzle";
import { systemLogs } from "../../db/schema";

export type LogType = 'router' | 'deploy' | 'payment' | 'system' | 'health';
export type LogSeverity = 'info' | 'success' | 'warning' | 'error';

export async function logEvent(type: LogType, message: string, severity: LogSeverity = 'info') {
  try {
    await db.insert(systemLogs).values({
      type,
      message,
      severity,
    });
    console.log(`[${type.toUpperCase()}] ${severity.toUpperCase()}: ${message}`);
  } catch (error) {
    console.error("Failed to log event:", error);
  }
}
