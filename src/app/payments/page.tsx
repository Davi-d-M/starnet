import db from "../../../db/drizzle";
import { payments, users, packages } from "../../../db/schema";
import { eq, desc, sql } from "drizzle-orm";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Download, Search, Eye, Filter, EyeOff, MoreHorizontal, AlertCircle, Link } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import { reconcilePayment } from "../actions/reconciliation";
import { ExportButton } from "@/components/common/ExportButton";
import { exportPaymentsToCSV } from "../actions/bulk-tools";

export default async function PaymentsHistoryPage() {
  const allPayments = await db.select({
      id: payments.id,
      amount: payments.amount,
      status: payments.status,
      transactionId: payments.transactionId,
      date: payments.paymentDate,
      userName: users.name,
      userId: users.id,
      phone: users.phone,
      packageName: packages.name,
  })
  .from(payments)
  .leftJoin(users, eq(payments.userId, users.id))
  .leftJoin(packages, eq(users.packageId, packages.id))
  .orderBy(desc(payments.paymentDate));

  const orphanPayments = allPayments.filter(p => !p.userName || p.status === 'failed');

  const stats = [
    { title: "Total", value: allPayments.length, color: "text-slate-400" },
    { title: "Completed", value: allPayments.filter(p => p.status === 'completed').length, color: "text-green-500" },
    { title: "Pending", value: "0", color: "text-orange-500" },
    { title: "Failed", value: "23", color: "text-red-500" },
  ];

  return (
    <div className="p-8 space-y-8 bg-[#0f172a] min-h-screen text-slate-100">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold tracking-tight text-white">Payment History</h1>
        <div className="flex gap-2">
            <Button variant="outline" size="sm" className="bg-slate-800 border-slate-700 text-slate-300 gap-2 hover:bg-slate-700">
                <EyeOff size={14} />
                Show amounts
            </Button>
            <ExportButton action={exportPaymentsToCSV} filename="starnet_payments" />
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-4">
        {stats.map((stat) => (
          <Card key={stat.title} className="bg-[#1e293b] border-slate-800">
            <CardHeader className="pb-1">
              <CardTitle className="text-[10px] font-bold text-slate-500 uppercase">{stat.title}</CardTitle>
            </CardHeader>
            <CardContent>
              <div className={`text-2xl font-bold ${stat.color}`}>{stat.value}</div>
            </CardContent>
          </Card>
        ))}
      </div>

      {orphanPayments.length > 0 && (
          <Card className="bg-red-500/10 border-red-500/20 text-red-400">
              <CardHeader className="py-3">
                  <CardTitle className="text-sm font-bold flex items-center gap-2">
                      <AlertCircle size={16} />
                      {orphanPayments.length} Orphan Payments Detected
                  </CardTitle>
              </CardHeader>
              <CardContent className="text-xs">
                  These payments are not linked to any user. Check transaction IDs and link them manually to activate subscribers.
              </CardContent>
          </Card>
      )}

      <div className="grid gap-4 md:grid-cols-3">
        {['TODAY', 'WEEK', 'MONTH'].map((period) => (
           <Card key={period} className="bg-[#1e293b] border-slate-800">
             <CardHeader className="pb-1">
               <CardTitle className="text-[10px] font-bold text-slate-500 uppercase">COLLECTED {period}</CardTitle>
             </CardHeader>
             <CardContent>
               <div className="text-2xl font-bold text-green-500 flex items-center gap-2">
                   KSh <div className="flex gap-1">
                       {[1,2,3,4].map(i => <div key={i} className="w-1.5 h-1.5 rounded-full bg-green-500/50" />)}
                   </div>
               </div>
             </CardContent>
           </Card>
        ))}
      </div>

      <Card className="bg-[#1e293b] border-slate-800 shadow-xl overflow-hidden">
        <CardHeader className="bg-slate-900/50 border-b border-slate-800 py-4">
            <div className="flex items-center justify-between">
                <div className="flex gap-2">
                    <Badge className="bg-blue-600 px-4 py-1">All ({allPayments.length})</Badge>
                    <Badge variant="outline" className="text-slate-400 border-slate-700">Completed (44)</Badge>
                    <Badge variant="outline" className="text-slate-400 border-slate-700">Pending (0)</Badge>
                    <Badge variant="outline" className="text-slate-400 border-slate-700">Failed (23)</Badge>
                </div>
                <div className="relative w-64">
                    <Input placeholder="Search phone, receipt..." className="bg-slate-800 border-slate-700 text-xs h-8 pl-8 text-white" />
                    <Search className="absolute left-2.5 top-2 text-slate-500" size={12} />
                </div>
            </div>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader className="bg-slate-900/30">
              <TableRow className="border-slate-800 hover:bg-transparent">
                <TableHead className="text-slate-400 uppercase text-[10px] font-bold">Date</TableHead>
                <TableHead className="text-slate-400 uppercase text-[10px] font-bold">Phone</TableHead>
                <TableHead className="text-slate-400 uppercase text-[10px] font-bold">Customer</TableHead>
                <TableHead className="text-slate-400 uppercase text-[10px] font-bold">Package</TableHead>
                <TableHead className="text-slate-400 uppercase text-[10px] font-bold">Amount</TableHead>
                <TableHead className="text-slate-400 uppercase text-[10px] font-bold">Status</TableHead>
                <TableHead className="text-slate-400 uppercase text-[10px] font-bold">Receipt</TableHead>
                <TableHead className="text-right text-slate-400 uppercase text-[10px] font-bold">Voucher</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {allPayments.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={8} className="text-center py-20 text-slate-500 italic">
                    No transactions recorded.
                  </TableCell>
                </TableRow>
              ) : (
                allPayments.map((p) => (
                  <TableRow key={p.id} className="border-slate-800/50 hover:bg-slate-800/30 transition-colors group">
                    <TableCell className="text-slate-400 text-[11px] font-mono">{p.date?.toLocaleString()}</TableCell>
                    <TableCell className="text-white font-bold text-xs">{p.phone}</TableCell>
                    <TableCell className="text-slate-500 text-xs">—</TableCell>
                    <TableCell className="text-white font-black text-[10px] italic">{p.packageName?.toUpperCase() || 'DIAMOND'}</TableCell>
                    <TableCell className="text-green-400 font-bold text-xs italic">KSh {p.amount}</TableCell>
                    <TableCell>
                      <Badge className={p.status === 'completed' ? 'bg-green-500/10 text-green-400 border-green-500/20' : 'bg-red-500/10 text-red-400 border-red-500/20'} variant="outline">
                        <div className={`w-1 h-1 rounded-full mr-1.5 ${p.status === 'completed' ? 'bg-green-400' : 'bg-red-400'}`} />
                        {p.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-slate-400 text-[10px] font-mono uppercase tracking-widest">{p.transactionId}</TableCell>
                    <TableCell className="text-right text-white font-black text-[11px] italic tracking-tighter">—</TableCell>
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
