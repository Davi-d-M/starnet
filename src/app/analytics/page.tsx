import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CreditCard, Users, TrendingUp, BarChart3, Clock, DollarSign, Activity } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { getDetailedRevenueStats, getARPU, getChannelMix, getDashboardStats } from "@/lib/analytics";
import { RevenueTrendChart, ChannelMixChart } from "@/components/analytics/AnalyticsCharts";

export default async function AnalyticsPage() {
  const stats = await getDashboardStats();
  const arpu = await getARPU();
  const revenueTrend = await getDetailedRevenueStats();
  const channelMix = await getChannelMix();

  return (
    <div className="p-8 space-y-8 bg-[#0f172a] min-h-screen text-slate-100">
      <div className="flex justify-between items-center border-b border-slate-800 pb-6">
        <h1 className="text-3xl font-bold tracking-tight text-white">Business Intelligence</h1>
        <div className="flex gap-4">
            <Select defaultValue="aug-2026">
                <SelectTrigger className="bg-slate-900 border-slate-700 text-white w-40">
                    <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-slate-900 border-slate-800 text-white">
                    <SelectItem value="aug-2026">August 2026</SelectItem>
                    <SelectItem value="july-2026">July 2026</SelectItem>
                </SelectContent>
            </Select>
            <Badge variant="outline" className="bg-slate-900 border-slate-700 text-slate-400 flex gap-2 items-center px-4">
                <Activity size={12} />
                Live Data
            </Badge>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        <Card className="bg-[#1e293b] border-slate-800 shadow-xl">
            <CardHeader className="pb-2">
                <CardTitle className="text-xs font-bold text-slate-500 uppercase">Total Revenue</CardTitle>
            </CardHeader>
            <CardContent>
                <div className="text-3xl font-bold text-green-400">
                    KSh {Number(stats.totalRevenue).toLocaleString()}
                </div>
            </CardContent>
        </Card>
        <Card className="bg-[#1e293b] border-slate-800 shadow-xl">
            <CardHeader className="pb-2">
                <CardTitle className="text-xs font-bold text-slate-500 uppercase">Active Subscribers</CardTitle>
            </CardHeader>
            <CardContent>
                <div className="text-3xl font-bold text-white">{stats.userCount}</div>
            </CardContent>
        </Card>
        <Card className="bg-[#1e293b] border-slate-800 shadow-xl">
            <CardHeader className="pb-2">
                <CardTitle className="text-xs font-bold text-slate-500 uppercase">ARPU (Avg Rev Per User)</CardTitle>
            </CardHeader>
            <CardContent>
                <div className="text-3xl font-bold text-blue-400">
                    KSh {arpu}
                </div>
            </CardContent>
        </Card>
      </div>

      <div className="grid gap-8 lg:grid-cols-2">
          <Card className="bg-[#1e293b] border-slate-800 shadow-xl overflow-hidden">
            <CardHeader className="bg-slate-900/50 border-b border-slate-800 py-4 flex flex-row items-center justify-between">
                <CardTitle className="text-sm font-bold text-slate-400 uppercase">Revenue Trend</CardTitle>
                <span className="text-[10px] text-slate-500 uppercase font-bold">last 6 months</span>
            </CardHeader>
            <CardContent className="h-[300px] pt-10 pb-8">
                <RevenueTrendChart data={revenueTrend} />
            </CardContent>
          </Card>

          <Card className="bg-[#1e293b] border-slate-800 shadow-xl">
            <CardHeader className="bg-slate-900/50 border-b border-slate-800 py-4">
                <CardTitle className="text-sm font-bold text-slate-400 uppercase">Revenue by Channel</CardTitle>
            </CardHeader>
            <CardContent className="h-[300px]">
                <ChannelMixChart data={channelMix} />
            </CardContent>
          </Card>
      </div>

      <Card className="bg-[#1e293b] border-slate-800 shadow-xl">
        <CardHeader className="bg-slate-900/50 border-b border-slate-800 py-4 flex flex-row items-center justify-between">
            <CardTitle className="text-sm font-bold text-slate-400 uppercase">Network Load Intensity</CardTitle>
            <span className="text-[10px] text-slate-500 uppercase font-bold">24-hour cycle estimate</span>
        </CardHeader>
        <CardContent className="h-[200px] flex items-center justify-center">
            <div className="w-full flex items-end gap-1 h-32 px-10">
                {Array.from({length: 24}).map((_, i) => (
                    <div
                        key={i}
                        className="flex-1 bg-slate-800/50 rounded-t-sm hover:bg-blue-600/50 transition-colors"
                        style={{ height: `${Math.random() * 100}%` }}
                    />
                ))}
            </div>
        </CardContent>
        <div className="px-10 pb-6 flex justify-between text-[10px] font-bold text-slate-600 uppercase tracking-widest">
            <span>12 AM</span>
            <span>6 AM</span>
            <span>12 PM</span>
            <span>6 PM</span>
            <span>11 PM</span>
        </div>
      </Card>
    </div>
  );
}
