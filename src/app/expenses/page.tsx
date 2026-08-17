import db from "../../../db/drizzle";
import { expenses } from "../../../db/schema";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Plus, Wallet, PieChart, ArrowUpRight, TrendingDown } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { desc, sql } from "drizzle-orm";
import { payments } from "../../../db/schema";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { addExpense } from "../actions/expenses";

export default async function ExpensesPage() {
  const allExpenses = await db.select().from(expenses).orderBy(desc(expenses.date));

  const [totalExpense] = await db.select({
    sum: sql<string>`sum(${expenses.amount})`
  }).from(expenses);

  const [totalRevenue] = await db.select({
    sum: sql<string>`sum(${payments.amount})`
  }).from(payments);

  const rev = Number(totalRevenue.sum || 0);
  const exp = Number(totalExpense.sum || 0);
  const profit = rev - exp;
  const roi = rev > 0 ? ((profit / rev) * 100).toFixed(1) : "0";

  return (
    <div className="p-8 space-y-8 bg-slate-50 min-h-screen">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Financial Tracking</h1>
          <p className="text-muted-foreground">Manage ISP expenses and track business profitability.</p>
        </div>

        <Dialog>
          <DialogTrigger asChild>
            <Button className="gap-2 bg-slate-900 hover:bg-slate-800">
              <Plus size={16} />
              Add Expense
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Record New Expense</DialogTitle>
            </DialogHeader>
            <form action={addExpense} className="space-y-4 pt-4">
              <div className="grid gap-2">
                <Label htmlFor="category">Category</Label>
                <Select name="category" required>
                  <SelectTrigger>
                    <SelectValue placeholder="Select category" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="power">Power / Electricity</SelectItem>
                    <SelectItem value="bandwidth">Bandwidth (Bulk)</SelectItem>
                    <SelectItem value="rent">Rent</SelectItem>
                    <SelectItem value="equipment">Equipment / Hardware</SelectItem>
                    <SelectItem value="staff">Staff / Labor</SelectItem>
                    <SelectItem value="misc">Miscellaneous</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="grid gap-2">
                <Label htmlFor="description">Description</Label>
                <Input id="description" name="description" placeholder="e.g. Monthly Fiber Lease" required />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="grid gap-2">
                  <Label htmlFor="amount">Amount (Ksh)</Label>
                  <Input id="amount" name="amount" type="number" required />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="date">Date</Label>
                  <Input id="date" name="date" type="date" defaultValue={new Date().toISOString().split('T')[0]} />
                </div>
              </div>
              <Button type="submit" className="w-full">Save Expense</Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        <Card className="bg-white border-slate-200 shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-bold text-slate-500 uppercase">Total Expenses</CardTitle>
            <TrendingDown className="text-red-500" size={16} />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">Ksh {exp.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground mt-1">Total business costs</p>
          </CardContent>
        </Card>

        <Card className="bg-white border-slate-200 shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-bold text-slate-500 uppercase">Total Revenue</CardTitle>
            <Wallet className="text-blue-500" size={16} />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">Ksh {rev.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground mt-1">Gross earnings from payments</p>
          </CardContent>
        </Card>

        <Card className={profit >= 0 ? "bg-slate-900 text-white border-none shadow-md" : "bg-red-900 text-white border-none shadow-md"}>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-bold text-slate-400 uppercase">Net Profit (ROI)</CardTitle>
            <ArrowUpRight className={profit >= 0 ? "text-green-400" : "text-red-400"} size={16} />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">Ksh {profit.toLocaleString()} ({roi}%)</div>
            <p className="text-xs text-slate-400 mt-1">Business health status</p>
          </CardContent>
        </Card>
      </div>

      <Card className="border-slate-200 shadow-sm overflow-hidden">
        <CardHeader className="bg-white border-b py-4">
          <CardTitle className="flex items-center gap-2 text-lg">
            <Wallet size={20} className="text-slate-700" />
            Transaction History
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader className="bg-slate-50">
              <TableRow>
                <TableHead className="font-bold">Category</TableHead>
                <TableHead className="font-bold">Description</TableHead>
                <TableHead className="font-bold">Date</TableHead>
                <TableHead className="font-bold text-right">Amount</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {allExpenses.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={4} className="text-center py-10 text-muted-foreground italic">
                    No expenses recorded yet.
                  </TableCell>
                </TableRow>
              ) : (
                allExpenses.map((exp) => (
                  <TableRow key={exp.id} className="hover:bg-slate-50/50">
                    <TableCell>
                      <Badge variant="secondary" className="bg-slate-100 text-slate-700 capitalize">
                        {exp.category}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-sm">{exp.description}</TableCell>
                    <TableCell className="text-xs text-slate-500">
                      {exp.date?.toLocaleDateString()}
                    </TableCell>
                    <TableCell className="text-right font-bold text-red-600">
                      - Ksh {exp.amount}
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
