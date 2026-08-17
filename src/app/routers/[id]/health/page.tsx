import db from "../../../../../db/drizzle";
import { routers } from "../../../../../db/schema";
import { eq } from "drizzle-orm";
import { MikroTikAPI } from "@/lib/mikrotik";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Cpu, Database, Clock, Activity, Users, ShieldCheck } from "lucide-react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

export default async function RouterHealthPage({ params }: { params: { id: string } }) {
  const routerId = parseInt(params.id);
  const [router] = await db.select().from(routers).where(eq(routers.id, routerId));

  if (!router) return <div className="p-8">Router not found.</div>;

  let health = null;
  let resources = null;
  let activePPPoE = [];
  let error = null;

  try {
    const api = new MikroTikAPI({
      host: router.host,
      username: router.username,
      password: router.password,
      port: router.port || 8728
    });

    // In a real environment, these would be separate calls
    resources = await api.getSystemResource();
    activePPPoE = await api.getActivePPPoESessions();
  } catch (e: any) {
    error = e.message;
  }

  return (
    <div className="p-8 space-y-8">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">{router.name} Monitoring</h1>
          <p className="text-muted-foreground">Real-time health and active session data from RouterOS.</p>
        </div>
        <Badge variant={error ? "destructive" : "default"} className="flex gap-1 items-center">
          {error ? "Offline" : "Online"}
          <Activity size={12} className={error ? "" : "animate-pulse"} />
        </Badge>
      </div>

      {error ? (
        <Card className="border-destructive">
          <CardContent className="pt-6">
            <p className="text-destructive font-semibold">Failed to connect to MikroTik API:</p>
            <p className="text-sm text-muted-foreground">{error}</p>
          </CardContent>
        </Card>
      ) : (
        <>
          <div className="grid gap-6 md:grid-cols-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium">CPU Usage</CardTitle>
                <Cpu size={16} className="text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{resources?.[0]?.["cpu-load"]}%</div>
                <p className="text-xs text-muted-foreground">{resources?.[0]?.["cpu"]} cores</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium">Free Memory</CardTitle>
                <Database size={16} className="text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                    {Math.round((resources?.[0]?.["free-memory"] || 0) / (1024 * 1024))} MB
                </div>
                <p className="text-xs text-muted-foreground">
                    of {Math.round((resources?.[0]?.["total-memory"] || 0) / (1024 * 1024))} MB total
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium">Uptime</CardTitle>
                <Clock size={16} className="text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{resources?.[0]?.["uptime"]}</div>
                <p className="text-xs text-muted-foreground">Version: {resources?.[0]?.["version"]}</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium">Active Clients</CardTitle>
                <Users size={16} className="text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{activePPPoE.length}</div>
                <p className="text-xs text-muted-foreground">Connected right now</p>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
                <CardTitle className="flex items-center gap-2">
                    <ShieldCheck size={20} />
                    Active PPPoE Sessions
                </CardTitle>
            </CardHeader>
            <CardContent>
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>User</TableHead>
                            <TableHead>Address</TableHead>
                            <TableHead>Service</TableHead>
                            <TableHead>Uptime</TableHead>
                            <TableHead>MAC Address</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {activePPPoE.length === 0 ? (
                            <TableRow>
                                <TableCell colSpan={5} className="text-center py-10 text-muted-foreground">
                                    No active sessions found.
                                </TableCell>
                            </TableRow>
                        ) : (
                            activePPPoE.map((session: any) => (
                                <TableRow key={session[".id"]}>
                                    <TableCell className="font-medium">{session.name}</TableCell>
                                    <TableCell>{session.address}</TableCell>
                                    <TableCell>{session.service}</TableCell>
                                    <TableCell>{session.uptime}</TableCell>
                                    <TableCell className="font-mono text-xs">{session["caller-id"]}</TableCell>
                                </TableRow>
                            ))
                        )}
                    </TableBody>
                </Table>
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}
