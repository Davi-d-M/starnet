import db from "../../db/drizzle";
import { users, payments, routers, packages } from "../../db/schema";
import { count, sql, desc, eq, gte } from "drizzle-orm";

export async function getDashboardStats() {
  const [userCount] = await db.select({ value: count() }).from(users);
  const [routerCount] = await db.select({ value: count() }).from(routers);
  const [paymentTotal] = await db.select({
    sum: sql<string>`sum(${payments.amount})`
  }).from(payments);

  return {
    userCount: userCount.value,
    routerCount: routerCount.value,
    totalRevenue: paymentTotal.sum || "0",
  };
}

export async function getRevenueData() {
  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

  const revenueData = await db.select({
    date: sql<string>`DATE(${payments.paymentDate})`,
    amount: sql<number>`SUM(${payments.amount})`
  })
  .from(payments)
  .where(gte(payments.paymentDate, thirtyDaysAgo))
  .groupBy(sql`DATE(${payments.paymentDate})`)
  .orderBy(sql`DATE(${payments.paymentDate})`);

  return revenueData;
}

export async function getUserDistribution() {
  const distribution = await db.select({
    type: users.connectionType,
    count: count()
  })
  .from(users)
  .groupBy(users.connectionType);

  return distribution.map(d => ({
    name: d.type.toUpperCase(),
    value: d.count
  }));
}

export async function getRecentActivity() {
  const recentPayments = await db.select({
    id: payments.id,
    amount: payments.amount,
    date: payments.paymentDate,
    userName: users.name,
    type: sql<string>`'payment'`
  })
  .from(payments)
  .innerJoin(users, eq(payments.userId, users.id))
  .orderBy(desc(payments.paymentDate))
  .limit(5);

  const recentUsers = await db.select({
    id: users.id,
    amount: sql<string>`'0'`,
    date: users.createdAt,
    userName: users.name,
    type: sql<string>`'signup'`
  })
  .from(users)
  .orderBy(desc(users.createdAt))
  .limit(5);

  return [...recentPayments, ...recentUsers]
    .sort((a, b) => new Date(b.date!).getTime() - new Date(a.date!).getTime())
    .slice(0, 5);
}

export async function getDetailedRevenueStats() {
  const sixMonthsAgo = new Date();
  sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

  const revenueData = await db.select({
    month: sql<string>`TO_CHAR(${payments.paymentDate}, 'Mon')`,
    amount: sql<number>`SUM(${payments.amount})`,
    sortKey: sql<string>`TO_CHAR(${payments.paymentDate}, 'YYYY-MM')`
  })
  .from(payments)
  .where(gte(payments.paymentDate, sixMonthsAgo))
  .groupBy(sql`TO_CHAR(${payments.paymentDate}, 'Mon'), TO_CHAR(${payments.paymentDate}, 'YYYY-MM')`)
  .orderBy(sql`TO_CHAR(${payments.paymentDate}, 'YYYY-MM')`);

  return revenueData;
}

export async function getARPU() {
  const [userCountResult] = await db.select({ value: count() }).from(users).where(eq(users.status, 'active'));
  const [totalRevenueResult] = await db.select({ sum: sql<string>`sum(${payments.amount})` }).from(payments);

  const userCount = userCountResult.value || 0;
  const totalRevenue = Number(totalRevenueResult.sum || 0);

  return userCount > 0 ? (totalRevenue / userCount).toFixed(2) : "0";
}

export async function getChannelMix() {
  const mix = await db.select({
    channel: users.connectionType,
    amount: sql<number>`SUM(${payments.amount})`
  })
  .from(payments)
  .innerJoin(users, eq(payments.userId, users.id))
  .groupBy(users.connectionType);

  return mix.map(m => ({
    name: m.channel.toUpperCase(),
    value: Number(m.amount)
  }));
}

