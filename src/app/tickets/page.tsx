import db from "../../../db/drizzle";
import { tickets, users } from "../../../db/schema";
import { eq, desc } from "drizzle-orm";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Plus, MessageSquare, Filter, Export, Download, MoreHorizontal } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

export default async function TicketsPage() {
  const allTickets = await db.select({
      id: tickets.id,
      subject: tickets.subject,
      status: tickets.status,
      priority: tickets.priority,
      userName: users.name,
      createdAt: tickets.createdAt,
  })
  .from(tickets)
  .leftJoin(users, eq(tickets.userId, users.id))
  .orderBy(desc(tickets.createdAt));

  const statusFilters = [
      { name: "All", count: allTickets.length, active: true },
      { name: "Open", count: allTickets.filter(t => t.status === 'open').length, active: false },
      { name: "In progress", count: allTickets.filter(t => t.status === 'in-progress').length, active: false },
      { name: "Waiting on customer", count: 0, active: false },
      { name: "Resolved", count: allTickets.filter(t => t.status === 'resolved').length, active: false },
      { name: "Closed", count: 0, active: false },
  ];

  return (
    <div className="p-8 space-y-8 bg-[#0f172a] min-h-screen text-slate-100">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold tracking-tight text-white">Tickets</h1>
        <div className="flex gap-2">
            <Button variant="outline" size="sm" className="bg-slate-800 border-slate-700 text-slate-300 gap-2 hover:bg-slate-700">
                <Download size={14} />
                Export CSV
            </Button>
            <Button className="bg-blue-600 hover:bg-blue-700 text-white gap-2">
                <Plus size={16} />
                New ticket
            </Button>
        </div>
      </div>

      <div className="flex flex-wrap gap-2 overflow-x-auto pb-2 scrollbar-hide">
        {statusFilters.map((filter) => (
            <Badge
                key={filter.name}
                className={filter.active
                    ? "bg-blue-600/20 text-blue-400 border-blue-500/50 hover:bg-blue-600/30 cursor-pointer px-4 py-1.5"
                    : "bg-slate-800/50 text-slate-400 border-slate-700 hover:bg-slate-800 cursor-pointer px-4 py-1.5"
                }
                variant="outline"
            >
                {filter.name} ({filter.count})
            </Badge>
        ))}
      </div>

      <Card className="bg-[#1e293b] border-slate-800 shadow-xl overflow-hidden min-h-[400px]">
        <CardContent className="p-0 flex flex-col items-center justify-center min-h-[400px]">
            {allTickets.length === 0 ? (
                <div className="text-center space-y-4 max-w-md mx-auto">
                    <div className="p-6 bg-slate-800/50 rounded-2xl inline-block">
                        <MessageSquare size={48} className="text-slate-600" />
                    </div>
                    <h3 className="text-xl font-semibold text-white">No tickets here.</h3>
                    <p className="text-slate-500 text-sm">
                        Customer tickets from the portal and issues you log yourself will show up here.
                    </p>
                </div>
            ) : (
                <Table>
                    <TableHeader className="bg-slate-900/30">
                        <TableRow className="border-slate-800 hover:bg-transparent">
                            <TableHead className="text-slate-400">Subject</TableHead>
                            <TableHead className="text-slate-400">Customer</TableHead>
                            <TableHead className="text-slate-400">Status</TableHead>
                            <TableHead className="text-slate-400">Priority</TableHead>
                            <TableHead className="text-slate-400">Created</TableHead>
                            <TableHead className="text-right text-slate-400">Actions</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {allTickets.map((ticket) => (
                            <TableRow key={ticket.id} className="border-slate-800 hover:bg-slate-800/30 transition-colors group">
                                <TableCell className="font-medium text-white">{ticket.subject}</TableCell>
                                <TableCell className="text-slate-400 text-xs">{ticket.userName || 'System'}</TableCell>
                                <TableCell>
                                    <Badge variant="outline" className="text-[10px] uppercase border-blue-500/30 text-blue-400 bg-blue-500/5">
                                        {ticket.status}
                                    </Badge>
                                </TableCell>
                                <TableCell>
                                    <span className={`text-[10px] font-bold uppercase ${
                                        ticket.priority === 'high' ? 'text-red-400' : 'text-slate-500'
                                    }`}>
                                        {ticket.priority}
                                    </span>
                                </TableCell>
                                <TableCell className="text-slate-500 text-xs font-mono">
                                    {ticket.createdAt?.toLocaleDateString()}
                                </TableCell>
                                <TableCell className="text-right">
                                    <Button variant="ghost" size="sm" className="text-slate-500 hover:text-white group-hover:bg-slate-700">
                                        <MoreHorizontal size={14} />
                                    </Button>
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            )}
        </CardContent>
      </Card>
    </div>
  );
}
