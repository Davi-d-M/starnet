import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { RefreshCcw, Wifi, ShieldAlert } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getAllActiveSessions } from "../actions/sessions";

export default async function SessionsPage() {
  const sessions = await getAllActiveSessions();

  return (
    <div className="p-8 space-y-8 bg-[#0f172a] min-h-screen text-slate-100">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-white">Active Sessions</h1>
          <p className="text-slate-400">{sessions.length} users online across all routers.</p>
        </div>
        <div className="flex items-center gap-6 bg-slate-900/50 p-4 rounded-xl border border-slate-800">
            <div className="flex items-center space-x-2">
                <ShieldAlert className="text-green-500" size={20} />
                <Label htmlFor="anti-sharing" className="text-sm font-medium">Anti-sharing</Label>
                <Switch id="anti-sharing" defaultChecked />
            </div>
            <Button variant="outline" size="sm" className="gap-2 bg-slate-800 border-slate-700 hover:bg-slate-700 text-white">
                <RefreshCcw size={14} />
                Refresh
            </Button>
        </div>
      </div>

      <div className="flex gap-2">
        <Badge className="bg-blue-600 text-white hover:bg-blue-700 px-4 py-1">Active ({sessions.length})</Badge>
        <Badge variant="outline" className="text-slate-400 border-slate-700">All Users (0)</Badge>
        <Badge variant="outline" className="text-slate-400 border-slate-700">Blocked (0)</Badge>
      </div>

      <Card className="bg-[#1e293b] border-slate-800 shadow-xl overflow-hidden">
        <CardContent className="p-0">
          <Table>
            <TableHeader className="bg-slate-900/50 border-b border-slate-800">
              <TableRow className="hover:bg-transparent border-none">
                <TableHead className="text-slate-400 font-bold">Client</TableHead>
                <TableHead className="text-slate-400 font-bold">Address</TableHead>
                <TableHead className="text-slate-400 font-bold">Type</TableHead>
                <TableHead className="text-slate-400 font-bold">Router</TableHead>
                <TableHead className="text-slate-400 font-bold">Uptime</TableHead>
                <TableHead className="text-slate-400 font-bold text-right">MAC/ID</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {sessions.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-20 text-slate-500 italic">
                    No active sessions found. Refreshing...
                  </TableCell>
                </TableRow>
              ) : (
                sessions.map((session, index) => (
                  <TableRow key={index} className="border-b border-slate-800/50 hover:bg-slate-800/30 transition-colors">
                    <TableCell className="font-medium text-white">
                        <div className="flex items-center gap-2">
                            <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                            {session.name}
                        </div>
                    </TableCell>
                    <TableCell className="text-slate-300 font-mono text-xs">{session.address || session['ip-address']}</TableCell>
                    <TableCell>
                      <Badge variant="outline" className="border-blue-500/50 text-blue-400 bg-blue-500/10 text-[10px]">
                        {session.type}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-slate-400 text-xs">
                        <div className="flex items-center gap-1">
                            <Wifi size={12} />
                            {session.routerName}
                        </div>
                    </TableCell>
                    <TableCell className="text-slate-300 text-xs">{session.uptime}</TableCell>
                    <TableCell className="text-right text-slate-500 font-mono text-[10px]">
                        {session['caller-id'] || session['mac-address'] || 'N/A'}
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
