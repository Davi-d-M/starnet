import db from "../../../../db/drizzle";
import { routers, notifications, users } from "../../../../db/schema";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Megaphone, Users, MessageSquare, Send, History, Info } from "lucide-react";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { desc, eq } from "drizzle-orm";
import { sendBroadcast } from "../../actions/communication";
import { Badge } from "@/components/ui/badge";

export default async function BroadcastPage() {
  const allRouters = await db.select().from(routers);
  const recentLogs = await db.select({
      id: notifications.id,
      message: notifications.message,
      status: notifications.status,
      sentAt: notifications.sentAt,
      userName: users.name,
  })
  .from(notifications)
  .leftJoin(users, eq(notifications.userId, users.id))
  .orderBy(desc(notifications.createdAt))
  .limit(10);

  return (
    <div className="p-8 space-y-8 bg-slate-50 min-h-screen">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Message Broadcast</h1>
          <p className="text-muted-foreground">Send SMS alerts and notifications to your customers in bulk.</p>
        </div>
      </div>

      <div className="grid gap-8 lg:grid-cols-3">
        {/* Composer */}
        <div className="lg:col-span-2 space-y-6">
            <Card className="border-blue-200 shadow-sm overflow-hidden">
                <div className="h-2 bg-blue-600 w-full" />
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <Megaphone className="text-blue-600" size={20} />
                        New Broadcast
                    </CardTitle>
                    <CardDescription>Compose a message to send to a specific group of subscribers.</CardDescription>
                </CardHeader>
                <CardContent>
                    <form action={sendBroadcast} className="space-y-6">
                        <div className="space-y-4">
                            <div className="grid gap-2">
                                <Label htmlFor="targetGroup">Target Audience</Label>
                                <Select name="targetGroup" defaultValue="all" required>
                                    <SelectTrigger className="bg-white">
                                        <SelectValue placeholder="Choose who to message" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="all">All Active Users</SelectItem>
                                        <SelectItem value="pppoe">PPPoE Subscribers Only</SelectItem>
                                        <SelectItem value="hotspot">Hotspot Users Only</SelectItem>
                                        {allRouters.map(router => (
                                            <SelectItem key={router.id} value={`router:${router.id}`}>
                                                Users on {router.name}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>

                            <div className="grid gap-2">
                                <Label htmlFor="message">Message Content</Label>
                                <Textarea
                                    id="message"
                                    name="message"
                                    placeholder="e.g. Dear customer, we have scheduled maintenance tonight from 12 AM to 4 AM..."
                                    className="min-h-[150px] bg-white text-lg"
                                    required
                                />
                                <div className="flex justify-between text-[10px] text-muted-foreground uppercase font-bold">
                                    <span>Cost: ~Ksh 0.40 per user</span>
                                    <span>Max 160 chars for single SMS</span>
                                </div>
                            </div>
                        </div>

                        <Button type="submit" className="w-full bg-blue-600 hover:bg-blue-700 text-lg py-6 gap-2">
                            <Send size={18} />
                            Launch Broadcast
                        </Button>
                    </form>
                </CardContent>
            </Card>

            <div className="bg-white border rounded-xl p-6 flex items-start gap-4 shadow-sm">
                <div className="p-3 bg-blue-50 rounded-2xl text-blue-600">
                    <Info size={24} />
                </div>
                <div className="space-y-1">
                    <h4 className="font-bold text-slate-900">Broadcasting Tips</h4>
                    <p className="text-sm text-slate-500">
                        Broadcasting to all users can take up to 2 minutes depending on your SMS provider's throughput. Always include your business name at the end of the message for brand recognition.
                    </p>
                </div>
            </div>
        </div>

        {/* Recent History */}
        <div className="space-y-6">
            <Card className="border-slate-200 shadow-sm h-full">
                <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-sm uppercase text-slate-500 font-bold">
                        <History size={16} />
                        Recent Deliveries
                    </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                    {recentLogs.length === 0 ? (
                        <div className="text-center py-20 text-slate-300">
                            <MessageSquare size={32} className="mx-auto mb-2 opacity-20" />
                            <p className="text-xs">No recent broadcasts.</p>
                        </div>
                    ) : (
                        recentLogs.map((log) => (
                            <div key={log.id} className="p-3 border rounded-lg bg-slate-50 space-y-2">
                                <div className="flex justify-between items-start">
                                    <span className="text-[10px] font-bold text-slate-400 uppercase">{new Date(log.sentAt!).toLocaleTimeString()}</span>
                                    <Badge variant={log.status === 'sent' ? 'default' : 'destructive'} className="text-[8px] h-4">
                                        {log.status}
                                    </Badge>
                                </div>
                                <p className="text-xs text-slate-600 line-clamp-2 italic">"{log.message}"</p>
                                <p className="text-[10px] text-slate-400">To: {log.userName}</p>
                            </div>
                        ))
                    )}

                    <Button variant="ghost" className="w-full text-blue-600 text-xs mt-4">View Full History</Button>
                </CardContent>
            </Card>
        </div>
      </div>
    </div>
  );
}
