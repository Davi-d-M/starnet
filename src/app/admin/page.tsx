import db from "../../db/drizzle";
import { users, routers, payments } from "../../db/schema";
import { count, sql } from "drizzle-orm";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Users as UsersIcon, Server, CreditCard, Activity, Wifi, ShieldCheck, Package } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { getDashboardStats, getRevenueData, getUserDistribution, getRecentActivity } from "@/lib/analytics";
import { RevenueChart } from "@/components/analytics/RevenueChart";
import { UserDistribution } from "@/components/analytics/UserDistribution";
import { RecentActivity } from "@/components/analytics/RecentActivity";

export default async function DashboardPage() {
  const stats = await getDashboardStats();
  const revenueData = await getRevenueData();
  const userDist = await getUserDistribution();
  const recentActivity = await getRecentActivity();

  const summaryStats = [
    {
      title: "Total Users",
      value: stats.userCount,
      icon: UsersIcon,
      description: "Active subscribers",
      color: "text-blue-600",
      href: "/users",
    },
    {
      title: "Active Routers",
      value: stats.routerCount,
      icon: Server,
      description: "Connected MikroTik devices",
      color: "text-green-600",
      href: "/routers",
    },
    {
      title: "Monthly Revenue",
      value: `Ksh ${stats.totalRevenue}`,
      icon: CreditCard,
      description: "Current month earnings",
      color: "text-purple-600",
      href: "#",
    },
    {
      title: "System Health",
      value: "98.2%",
      icon: Activity,
      description: "Uptime across all nodes",
      color: "text-orange-600",
      href: "#",
    },
  ];

  return (
    <div className="p-8 space-y-8">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">ISP Dashboard</h1>
          <p className="text-muted-foreground">Automating your Wi-Fi operations with MikroTik and M-Pesa.</p>
        </div>
        <div className="flex gap-2">
          <Link href="/users">
            <Button variant="outline" className="flex items-center gap-2">
              <UsersIcon size={16} />
              Users
            </Button>
          </Link>
          <Link href="/packages">
            <Button variant="outline" className="flex items-center gap-2">
              <Package size={16} />
              Packages
            </Button>
          </Link>
          <Link href="/routers">
            <Button variant="outline" className="flex items-center gap-2">
              <Wifi size={16} />
              Routers
            </Button>
          </Link>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {summaryStats.map((stat) => (
          <Link href={stat.href} key={stat.title}>
            <Card className="hover:bg-slate-50 transition-colors cursor-pointer">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">{stat.title}</CardTitle>
                <stat.icon size={20} className={stat.color} />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{stat.value}</div>
                <p className="text-xs text-muted-foreground">{stat.description}</p>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
        <Card className="col-span-4">
          <CardHeader>
            <CardTitle>Revenue Trends (Last 30 Days)</CardTitle>
          </CardHeader>
          <CardContent className="pl-2">
             {revenueData.length > 0 ? (
               <RevenueChart data={revenueData} />
             ) : (
               <div className="h-[300px] flex items-center justify-center text-muted-foreground italic">
                  No revenue data yet. Start processing payments to see trends.
               </div>
             )}
          </CardContent>
        </Card>
        <Card className="col-span-3">
          <CardHeader>
            <CardTitle>User Type Split</CardTitle>
          </CardHeader>
          <CardContent>
             {userDist.length > 0 ? (
               <UserDistribution data={userDist} />
             ) : (
               <div className="h-[300px] flex items-center justify-center text-muted-foreground italic">
                  No users to display.
               </div>
             )}
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
        <Card className="col-span-4">
          <CardHeader className="flex justify-between items-center">
            <CardTitle>Recent Activity</CardTitle>
            <Link href="/users" className="text-xs text-blue-600 hover:underline">View all</Link>
          </CardHeader>
          <CardContent>
             <RecentActivity data={recentActivity} />
          </CardContent>
        </Card>
        <Card className="col-span-3">
          <CardHeader>
            <CardTitle>Router Status Summary</CardTitle>
          </CardHeader>
          <CardContent>
             <div className="flex flex-col gap-4">
                <div className="flex justify-between items-center">
                   <span className="text-sm">Online Devices</span>
                   <span className="text-sm font-bold text-green-600">{stats.routerCount}</span>
                </div>
                <div className="flex justify-between items-center">
                   <span className="text-sm">Maintenance Mode</span>
                   <span className="text-sm font-bold text-orange-600">0</span>
                </div>
                <div className="flex justify-between items-center">
                   <span className="text-sm">Critical Alerts</span>
                   <span className="text-sm font-bold text-red-600">0</span>
                </div>
             </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
