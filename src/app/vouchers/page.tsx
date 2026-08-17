import db from "../../../db/drizzle";
import { vouchers, packages } from "../../../db/schema";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Plus, Ticket, Download, Printer } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { desc, eq } from "drizzle-orm";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { generateVouchers } from "../actions/vouchers";

export default async function VouchersPage() {
  const allVouchers = await db.select({
      id: vouchers.id,
      code: vouchers.code,
      status: vouchers.status,
      packageName: packages.name,
      usedAt: vouchers.usedAt,
      createdAt: vouchers.createdAt,
  })
  .from(vouchers)
  .leftJoin(packages, eq(vouchers.packageId, packages.id))
  .orderBy(desc(vouchers.createdAt));

  const hotspotPackages = await db.select().from(packages).where(eq(packages.type, 'hotspot'));

  return (
    <div className="p-8 space-y-8 bg-slate-50 min-h-screen">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Voucher Management</h1>
          <p className="text-muted-foreground">Generate and track one-time access codes for hotspot users.</p>
        </div>
        <div className="flex gap-2">
            <Button variant="outline" className="gap-2">
                <Printer size={16} />
                Print Vouchers
            </Button>

            <Dialog>
              <DialogTrigger asChild>
                <Button className="gap-2 bg-blue-600 hover:bg-blue-700">
                    <Plus size={16} />
                    Bulk Generate
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Generate Hotspot Vouchers</DialogTitle>
                </DialogHeader>
                <form action={generateVouchers} className="space-y-4 pt-4">
                  <div className="grid gap-2">
                    <Label htmlFor="packageId">Select Package</Label>
                    <Select name="packageId" required>
                      <SelectTrigger>
                        <SelectValue placeholder="Choose a hotspot plan" />
                      </SelectTrigger>
                      <SelectContent>
                        {hotspotPackages.map((pkg) => (
                          <SelectItem key={pkg.id} value={pkg.id.toString()}>
                            {pkg.name} - Ksh {pkg.price}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="count">Number of Vouchers</Label>
                    <Input id="count" name="count" type="number" defaultValue="10" min="1" max="100" required />
                  </div>
                  <Button type="submit" className="w-full">Generate Vouchers</Button>
                </form>
              </DialogContent>
            </Dialog>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        <Card className="bg-white border-slate-200">
            <CardHeader className="pb-2">
                <CardTitle className="text-xs font-bold text-slate-500 uppercase">Total Vouchers</CardTitle>
            </CardHeader>
            <CardContent>
                <div className="text-3xl font-bold">{allVouchers.length}</div>
            </CardContent>
        </Card>
        <Card className="bg-white border-slate-200">
            <CardHeader className="pb-2">
                <CardTitle className="text-xs font-bold text-slate-500 uppercase">Available</CardTitle>
            </CardHeader>
            <CardContent>
                <div className="text-3xl font-bold text-green-600">
                    {allVouchers.filter(v => v.status === 'available').length}
                </div>
            </CardContent>
        </Card>
        <Card className="bg-white border-slate-200">
            <CardHeader className="pb-2">
                <CardTitle className="text-xs font-bold text-slate-500 uppercase">Used</CardTitle>
            </CardHeader>
            <CardContent>
                <div className="text-3xl font-bold text-blue-600">
                    {allVouchers.filter(v => v.status === 'used').length}
                </div>
            </CardContent>
        </Card>
      </div>

      <Card className="border-slate-200 shadow-sm">
        <CardHeader className="bg-white border-b flex flex-row items-center justify-between">
          <CardTitle className="flex items-center gap-2 text-lg">
            <Ticket size={20} className="text-blue-600" />
            Voucher Codes
          </CardTitle>
          <Button variant="ghost" size="sm" className="gap-2 text-xs">
            <Download size={14} />
            Export CSV
          </Button>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader className="bg-slate-50">
              <TableRow>
                <TableHead className="font-bold">Voucher Code</TableHead>
                <TableHead className="font-bold">Package</TableHead>
                <TableHead className="font-bold">Status</TableHead>
                <TableHead className="font-bold">Created</TableHead>
                <TableHead className="font-bold text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {allVouchers.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} className="text-center py-10 text-muted-foreground italic">
                    No vouchers generated yet.
                  </TableCell>
                </TableRow>
              ) : (
                allVouchers.map((v) => (
                  <TableRow key={v.id} className="hover:bg-slate-50/50">
                    <TableCell className="font-mono font-bold text-blue-600">{v.code}</TableCell>
                    <TableCell>
                        <Badge variant="secondary" className="bg-slate-100 text-slate-700 font-medium">
                            {v.packageName}
                        </Badge>
                    </TableCell>
                    <TableCell>
                      <Badge className={v.status === 'available' ? 'bg-green-100 text-green-700 border-green-200' : 'bg-slate-100 text-slate-500'} variant="outline">
                        {v.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-xs text-slate-500">
                        {v.createdAt?.toLocaleDateString()}
                    </TableCell>
                    <TableCell className="text-right">
                      <Button variant="ghost" size="sm" className="text-blue-600">View</Button>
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
