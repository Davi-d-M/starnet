import db from "../../../db/drizzle";
import { routers } from "../../../db/schema";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Plus, Server, RefreshCw } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { addRouter, checkRouterStatus } from "../actions/routers";
import { TrafficGraph } from "@/components/routers/TrafficGraph";
import { scheduleMaintenance } from "../actions/maintenance";
import { pushSecurityHardening } from "../actions/security";
import { Textarea } from "@/components/ui/textarea";
import { Clock, ShieldCheck } from "lucide-react";

export default async function RoutersPage() {
  const allRouters = await db.select().from(routers);

  return (
    <div className="p-8 space-y-8">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">MikroTik Routers</h1>
          <p className="text-muted-foreground">Manage your network devices and connectivity status.</p>
        </div>

        <Dialog>
          {/* ... existing dialog ... */}
          <DialogTrigger asChild>
            <Button className="flex items-center gap-2">
              <Plus size={16} />
              Add Router
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Add New MikroTik Router</DialogTitle>
            </DialogHeader>
            <form action={addRouter} className="space-y-4 pt-4">
              <div className="grid gap-2">
                <Label htmlFor="name">Router Name</Label>
                <Input id="name" name="name" placeholder="Main Office" required />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="host">IP Address / Host</Label>
                <Input id="host" name="host" placeholder="192.168.88.1" required />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="grid gap-2">
                  <Label htmlFor="port">API Port</Label>
                  <Input id="port" name="port" defaultValue="8728" type="number" />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="username">Username</Label>
                  <Input id="username" name="username" defaultValue="admin" required />
                </div>
              </div>
              <div className="grid gap-2">
                <Label htmlFor="password">Password</Label>
                <Input id="password" name="password" type="password" />
              </div>
              <Button type="submit" className="w-full">Save Router</Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
          {allRouters.map(router => (
              <div key={router.id} className="space-y-4">
                  <Card>
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                        <CardTitle className="text-lg font-bold">{router.name}</CardTitle>
                        <Badge variant={router.status === 'online' ? 'default' : 'destructive'} className="uppercase text-[10px]">
                            {router.status}
                        </Badge>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="grid grid-cols-2 text-sm text-muted-foreground">
                            <div>IP: <span className="text-slate-900 font-mono">{router.host}</span></div>
                            <div>Port: <span className="text-slate-900">{router.port}</span></div>
                        </div>
                        <div className="flex justify-end gap-2 border-t pt-4">
                            <Dialog>
                                <DialogTrigger asChild>
                                    <Button variant="ghost" size="sm" className="text-orange-500 hover:text-orange-600 hover:bg-orange-50">
                                        <Clock size={14} className="mr-2" />
                                        Schedule
                                    </Button>
                                </DialogTrigger>
                                <DialogContent>
                                    <DialogHeader>
                                        <DialogTitle>Schedule Maintenance: {router.name}</DialogTitle>
                                    </DialogHeader>
                                    <form action={scheduleMaintenance} className="space-y-4 pt-4">
                                        <input type="hidden" name="routerId" value={router.id} />
                                        <div className="grid gap-2">
                                            <Label htmlFor="title">Reason / Title</Label>
                                            <Input id="title" name="title" placeholder="Firmware Upgrade" required />
                                        </div>
                                        <div className="grid gap-2">
                                            <Label htmlFor="description">Details (Optional)</Label>
                                            <Textarea id="description" name="description" placeholder="Short description for logs..." />
                                        </div>
                                        <div className="grid grid-cols-2 gap-4">
                                            <div className="grid gap-2">
                                                <Label htmlFor="startAt">Start Time</Label>
                                                <Input id="startAt" name="startAt" type="datetime-local" required />
                                            </div>
                                            <div className="grid gap-2">
                                                <Label htmlFor="endAt">End Time</Label>
                                                <Input id="endAt" name="endAt" type="datetime-local" required />
                                            </div>
                                        </div>
                                        <div className="bg-blue-50 p-3 rounded-lg text-[10px] text-blue-600 font-bold uppercase">
                                            ⚠️ This will automatically send an SMS alert to all subscribers connected to this router.
                                        </div>
                                        <Button type="submit" className="w-full bg-orange-600 hover:bg-orange-700 text-white">Confirm Schedule</Button>
                                    </form>
                                </DialogContent>
                            </Dialog>

                            <form action={pushSecurityHardening.bind(null, router.id)}>
                                <Button variant="ghost" size="sm" className="text-blue-500 hover:text-blue-600 hover:bg-blue-50" type="submit">
                                    <ShieldCheck size={14} className="mr-2" />
                                    Harden
                                </Button>
                            </form>

                            <form action={checkRouterStatus.bind(null, router.id)}>
                                <Button variant="outline" size="sm" type="submit">
                                    <RefreshCw size={14} className="mr-2" />
                                    Check Status
                                </Button>
                            </form>
                        </div>
                    </CardContent>
                  </Card>
                  {router.status === 'online' && <TrafficGraph routerId={router.id} />}
              </div>
          ))}
      </div>

      {allRouters.length === 0 && (
          <Card>
            <CardContent className="py-20 text-center text-muted-foreground">
                No routers configured yet. Add your first MikroTik router to start monitoring.
            </CardContent>
          </Card>
      )}
    </div>
  );
}

