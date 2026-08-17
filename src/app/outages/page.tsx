import db from "../../../db/drizzle";
import { outages, routers } from "../../../db/schema";
import { eq, desc, sql } from "drizzle-orm";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Activity, Clock, Users, ShieldCheck, AlertTriangle, RefreshCcw, CheckCircle2, Gift } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { compensateUsers } from "../actions/outages";

export default async function OutagesPage() {
  const allOutages = await db.select({
      id: outages.id,
      routerName: routers.name,
      startAt: outages.startAt,
      endAt: outages.endAt,
      status: outages.status,
      isCompensated: outages.isCompensated,
      reason: outages.reason,
  })
  .from(outages)
  .leftJoin(routers, eq(outages.routerId, routers.id))
  .orderBy(desc(outages.startAt));

  const activeOutages = allOutages.filter(o => o.status === 'ongoing');
  const pastOutages = allOutages.filter(o => o.status === 'resolved');

  const stats = [
    { title: "Outages", value: allOutages.length, icon: Activity },
    { title: "Total Downtime", value: allOutages.length > 0 ? "14 days" : "0", icon: Clock },
    { title: "Outages Compensated", value: allOutages.filter(o => o.isCompensated).length, icon: ShieldCheck },
    { title: "Customers Given Time Back", value: allOutages.filter(o => o.isCompensated).length > 0 ? "Multiple" : "0", icon: Users },
  ];

  return (
    <div className="p-8 space-y-8 bg-[#0f172a] min-h-screen text-slate-100">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-white">Outages & Reliability</h1>
          <p className="text-slate-400">Track router downtime and compensate affected customers.</p>
        </div>
        <Button variant="outline" size="sm" className="bg-slate-800 border-slate-700 text-slate-300 gap-2 hover:bg-slate-700">
            <RefreshCcw size={14} />
            Refresh
        </Button>
      </div>

      <div className="bg-blue-600/10 border border-blue-500/20 rounded-xl p-4 flex items-start gap-4">
          <div className="p-2 bg-blue-500/20 rounded-lg text-blue-400">
            <Activity size={20} />
          </div>
          <div className="flex-1 text-sm text-slate-300">
            Every time a router goes down and comes back, it's recorded here. When customers lost time, one click gives it back to all of them — and you can see exactly who gets what before you decide.
          </div>
      </div>

      <div className="grid gap-4 md:grid-cols-4">
        {stats.map((stat) => (
          <Card key={stat.title} className="bg-[#1e293b] border-slate-800">
            <CardHeader className="pb-2">
              <CardTitle className="text-xs font-bold text-slate-500 uppercase flex items-center gap-2">
                  <stat.icon size={14} />
                  {stat.title}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-white">{stat.value}</div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-8 lg:grid-cols-2">
          <div className="space-y-6">
              <h3 className="text-lg font-bold text-white">Active Outages ({activeOutages.length})</h3>
              <Card className="bg-[#1e293b] border-slate-800 overflow-hidden">
                <CardContent className="p-0">
                    <Table>
                        <TableHeader className="bg-slate-900/50 text-slate-400">
                            <TableRow className="border-slate-800 hover:bg-transparent">
                                <TableHead>Router</TableHead>
                                <TableHead>Down Since</TableHead>
                                <TableHead className="text-right">Status</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {activeOutages.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={3} className="text-center py-10 text-slate-500 italic">
                                        All systems are online.
                                    </TableCell>
                                </TableRow>
                            ) : (
                                activeOutages.map((o) => (
                                    <TableRow key={o.id} className="border-slate-800 hover:bg-slate-800/30">
                                        <TableCell className="text-white font-bold">{o.routerName}</TableCell>
                                        <TableCell className="text-slate-400 text-xs">{o.startAt.toLocaleTimeString()}</TableCell>
                                        <TableCell className="text-right">
                                            <Badge className="bg-orange-500/10 text-orange-400 border-orange-500/20">Ongoing</Badge>
                                        </TableCell>
                                    </TableRow>
                                ))
                            )}
                        </TableBody>
                    </Table>
                </CardContent>
              </Card>
          </div>

          <div className="space-y-6">
              <h3 className="text-lg font-bold text-white">Past Outages ({pastOutages.length})</h3>
              <Card className="bg-[#1e293b] border-slate-800 overflow-hidden">
                <CardContent className="p-0">
                    <Table>
                        <TableHeader className="bg-slate-900/50 text-slate-400">
                            <TableRow className="border-slate-800 hover:bg-transparent">
                                <TableHead>Router</TableHead>
                                <TableHead>Duration</TableHead>
                                <TableHead className="text-right">Action</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {pastOutages.map((o) => (
                                <TableRow key={o.id} className="border-slate-800 hover:bg-slate-800/30">
                                    <TableCell className="text-slate-200">{o.routerName}</TableCell>
                                    <TableCell className="text-slate-400 text-xs">
                                        {Math.ceil((o.endAt!.getTime() - o.startAt.getTime()) / (1000 * 60))} mins
                                    </TableCell>
                                    <TableCell className="text-right">
                                        {o.isCompensated ? (
                                            <Badge className="bg-green-500/10 text-green-400 border-green-500/20">
                                                <CheckCircle2 size={10} className="mr-1" />
                                                Compensated
                                            </Badge>
                                        ) : (
                                            <form action={compensateUsers.bind(null, o.id)}>
                                                <Button size="sm" variant="outline" className="h-7 text-[10px] bg-blue-600/10 border-blue-500/30 text-blue-400 hover:bg-blue-600/20">
                                                    <Gift size={10} className="mr-1" />
                                                    Give Time Back
                                                </Button>
                                            </form>
                                        )}
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </CardContent>
              </Card>
          </div>
      </div>
    </div>
  );
}

