import db from "../../../db/drizzle";
import { notifications, users } from "../../../db/schema";
import { eq, desc } from "drizzle-orm";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { MessageSquare, RefreshCcw, Send, CreditCard, Filter, ChevronDown } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

export default async function CommunicationHub() {
  const allNotifications = await db.select({
      id: notifications.id,
      phone: users.phone,
      message: notifications.message,
      status: notifications.status,
      sentAt: notifications.sentAt,
  })
  .from(notifications)
  .leftJoin(users, eq(notifications.userId, users.id))
  .orderBy(desc(notifications.createdAt))
  .limit(10);

  const stats = [
    { title: "SMS Balance", value: "0", sub: "≈ Ksh 0 · 0.75/SMS", color: "text-slate-400" },
    { title: "Delivered", value: "0", color: "text-green-500" },
    { title: "Failed", value: "0", color: "text-red-500" },
    { title: "Sending", value: "0", color: "text-orange-500" },
  ];

  return (
    <div className="p-8 space-y-8 bg-[#0f172a] min-h-screen text-slate-100">
      <div className="flex justify-between items-center border-b border-slate-800 pb-6">
        <h1 className="text-3xl font-bold tracking-tight text-white">Communication</h1>
        <div className="flex gap-2">
            <Button variant="outline" size="sm" className="bg-slate-800 border-slate-700 text-slate-300 gap-2 hover:bg-slate-700">
                <RefreshCcw size={14} />
                Refresh
            </Button>
            <Button variant="outline" size="sm" className="bg-slate-800 border-slate-700 text-slate-300 gap-2 hover:bg-slate-700">
                <Send size={14} />
                Send announcement
            </Button>
            <Button className="bg-blue-600 hover:bg-blue-700 text-white gap-2">
                <CreditCard size={14} />
                Top up SMS
            </Button>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-4">
        {stats.map((stat) => (
          <Card key={stat.title} className="bg-[#1e293b] border-slate-800 shadow-xl">
            <CardHeader className="pb-1">
              <CardTitle className="text-[10px] font-bold text-slate-500 uppercase">{stat.title}</CardTitle>
            </CardHeader>
            <CardContent>
              <div className={`text-3xl font-bold ${stat.color}`}>{stat.value}</div>
              {stat.sub && <p className="text-[10px] text-slate-500 mt-1 font-bold">{stat.sub}</p>}
            </CardContent>
          </Card>
        ))}
      </div>

      <Card className="bg-[#1e293b] border-slate-800 shadow-xl overflow-hidden">
        <CardHeader className="bg-slate-900/50 border-b border-slate-800 py-4">
            <div className="flex items-center justify-between">
                <CardTitle className="text-lg font-bold text-white flex items-center gap-2">
                    <MessageSquare size={18} className="text-blue-500" />
                    All messages sent ({allNotifications.length})
                </CardTitle>
                <div className="flex gap-1.5 p-1 bg-slate-800 rounded-lg">
                    <Badge className="bg-blue-600 text-white px-3 py-1 cursor-pointer">All</Badge>
                    <Badge variant="ghost" className="text-slate-400 hover:text-white px-3 py-1 cursor-pointer">Delivered</Badge>
                    <Badge variant="ghost" className="text-slate-400 hover:text-white px-3 py-1 cursor-pointer">Failed</Badge>
                    <Badge variant="ghost" className="text-slate-400 hover:text-white px-3 py-1 cursor-pointer">Sending</Badge>
                </div>
            </div>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader className="bg-slate-900/30">
              <TableRow className="border-slate-800 hover:bg-transparent uppercase text-[10px] font-black tracking-widest text-slate-500">
                <TableHead>When</TableHead>
                <TableHead>Phone</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Message</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Cost</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {allNotifications.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-20 text-slate-500 italic">
                    No messages sent yet. Start communicating with your subscribers!
                  </TableCell>
                </TableRow>
              ) : (
                allNotifications.map((n) => (
                  <TableRow key={n.id} className="border-slate-800/50 hover:bg-slate-800/30 transition-colors group">
                    <TableCell className="text-slate-400 text-[11px] font-mono whitespace-nowrap">
                        {n.sentAt?.toLocaleDateString('en-GB', { day: '2-digit', month: 'short' })}, {n.sentAt?.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}
                    </TableCell>
                    <TableCell className="text-white font-bold text-xs">{n.phone}</TableCell>
                    <TableCell className="text-slate-400 text-[10px] font-bold uppercase">Voucher</TableCell>
                    <TableCell className="text-slate-300 text-xs max-w-md truncate font-medium">{n.message}</TableCell>
                    <TableCell>
                      <Badge className="bg-orange-500/10 text-orange-400 border-orange-500/20 text-[9px] uppercase font-bold" variant="outline">
                        <div className="w-1 h-1 rounded-full bg-orange-400 mr-1.5 animate-pulse" />
                        {n.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right text-slate-500 text-[10px] font-bold">KSh 0.35</TableCell>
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
