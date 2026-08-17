import db from "../../../db/drizzle";
import { staticIps, users } from "../../../db/schema";
import { eq } from "drizzle-orm";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Plus, Database, MapPin, Globe, Loader2, ArrowRight } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

export default async function StaticIpPage() {
  const allStaticIps = await db.select({
      id: staticIps.id,
      ipAddress: staticIps.ipAddress,
      status: staticIps.status,
      userName: users.name,
      subnet: staticIps.subnet,
  })
  .from(staticIps)
  .leftJoin(users, eq(staticIps.userId, users.id));

  return (
    <div className="p-8 space-y-8 bg-[#0f172a] min-h-screen text-slate-100">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-white">Static IP Management</h1>
          <p className="text-slate-400">Configure and monitor dedicated IP assignments for business clients.</p>
        </div>
        <Button className="bg-blue-600 hover:bg-blue-700 text-white gap-2">
          <Plus size={16} />
          New Customer
        </Button>
      </div>

      <div className="grid gap-6 md:grid-cols-4">
        <Card className="bg-[#1e293b] border-slate-800">
            <CardHeader className="pb-2">
                <div className="flex justify-between items-center">
                    <CardTitle className="text-xs font-bold text-slate-500 uppercase">Online Now</CardTitle>
                    <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
                </div>
            </CardHeader>
            <CardContent>
                <div className="text-3xl font-bold text-white">0 / {allStaticIps.length}</div>
            </CardContent>
        </Card>
        <Card className="bg-[#1e293b] border-slate-800">
            <CardHeader className="pb-2">
                <CardTitle className="text-xs font-bold text-slate-500 uppercase">Active Subnets</CardTitle>
            </CardHeader>
            <CardContent>
                <div className="text-3xl font-bold text-blue-500">0</div>
            </CardContent>
        </Card>
        <Card className="bg-[#1e293b] border-slate-800">
            <CardHeader className="pb-2">
                <CardTitle className="text-xs font-bold text-slate-500 uppercase">Expiring Soon</CardTitle>
            </CardHeader>
            <CardContent>
                <div className="text-3xl font-bold text-orange-500">0</div>
            </CardContent>
        </Card>
        <Card className="bg-[#1e293b] border-slate-800">
            <CardHeader className="pb-2">
                <CardTitle className="text-xs font-bold text-slate-500 uppercase">Suspended</CardTitle>
            </CardHeader>
            <CardContent>
                <div className="text-3xl font-bold text-red-500">0</div>
            </CardContent>
        </Card>
      </div>

      <div className="flex gap-2">
        <Badge className="bg-blue-600 px-4 py-1">Customers ({allStaticIps.length})</Badge>
        <Badge variant="outline" className="text-slate-400 border-slate-800">Plans</Badge>
        <Badge variant="outline" className="text-slate-400 border-slate-800">Setup</Badge>
      </div>

      <Card className="bg-[#1e293b] border-slate-800 shadow-xl overflow-hidden">
        <CardHeader className="bg-slate-900/50 border-b border-slate-800 flex flex-row items-center justify-between">
            <CardTitle className="text-lg flex items-center gap-2">
                <Globe size={18} className="text-blue-500" />
                Dedicated Customers
            </CardTitle>
            <Button variant="ghost" size="sm" className="text-xs text-slate-400">Import CSV</Button>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader className="bg-slate-900/30">
              <TableRow className="hover:bg-transparent border-slate-800">
                <TableHead className="text-slate-400">Client</TableHead>
                <TableHead className="text-slate-400">IP Address</TableHead>
                <TableHead className="text-slate-400">Subnet</TableHead>
                <TableHead className="text-slate-400">Status</TableHead>
                <TableHead className="text-right text-slate-400">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {allStaticIps.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} className="text-center py-32">
                    <div className="flex flex-col items-center gap-4">
                        <div className="p-4 bg-slate-800 rounded-full">
                            <Database size={32} className="text-slate-500" />
                        </div>
                        <p className="text-slate-400 font-medium">No Static IP customers yet.</p>
                        <p className="text-xs text-slate-500 max-w-sm mx-auto">
                            Connect your first subnet in the Setup tab to start assigning dedicated IPs.
                        </p>
                    </div>
                  </TableCell>
                </TableRow>
              ) : (
                allStaticIps.map((ip) => (
                  <TableRow key={ip.id} className="border-slate-800 hover:bg-slate-800/30 transition-colors">
                    <TableCell className="font-medium text-white">{ip.userName}</TableCell>
                    <TableCell className="font-mono text-blue-400">{ip.ipAddress}</TableCell>
                    <TableCell className="text-slate-400 text-xs">{ip.subnet}</TableCell>
                    <TableCell>
                      <Badge variant="outline" className="border-green-500/30 text-green-500 bg-green-500/5">
                        {ip.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <Button variant="ghost" size="sm" className="text-slate-400 hover:text-white">
                        <ArrowRight size={14} />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
