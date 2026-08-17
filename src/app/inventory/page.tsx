import db from "../../../db/drizzle";
import { inventoryItems, hardwareAssignments, users } from "../../../db/schema";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Plus, Package, Smartphone, Activity, Box, Search, Filter } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { desc, eq } from "drizzle-orm";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { addInventoryItem } from "../actions/inventory";

export default async function InventoryPage() {
  const allItems = await db.select({
      id: inventoryItems.id,
      serialNumber: inventoryItems.serialNumber,
      model: inventoryItems.model,
      type: inventoryItems.type,
      status: inventoryItems.status,
      assignedTo: users.name,
      updatedAt: inventoryItems.updatedAt,
  })
  .from(inventoryItems)
  .leftJoin(hardwareAssignments, eq(inventoryItems.id, hardwareAssignments.itemId))
  .leftJoin(users, eq(hardwareAssignments.userId, users.id))
  .orderBy(desc(inventoryItems.createdAt));

  const stats = [
    { title: "Total Units", value: allItems.length, icon: Box, color: "text-blue-500" },
    { title: "Deployed", value: allItems.filter(i => i.status === 'deployed').length, icon: Smartphone, color: "text-green-500" },
    { title: "In Stock", value: allItems.filter(i => i.status === 'in-stock').length, icon: Package, color: "text-purple-500" },
    { title: "Faulty", value: allItems.filter(i => i.status === 'faulty').length, icon: Activity, color: "text-red-500" },
  ];

  return (
    <div className="p-8 space-y-8 bg-slate-50 min-h-screen">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Hardware Inventory</h1>
          <p className="text-muted-foreground">Manage your routers, ONTs, and other field equipment.</p>
        </div>

        <div className="flex gap-2">
            <div className="relative">
                <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input placeholder="Search serial numbers..." className="pl-8 bg-white" />
            </div>

            <Dialog>
              <DialogTrigger asChild>
                <Button className="gap-2 bg-slate-900 hover:bg-slate-800">
                    <Plus size={16} />
                    Add Item
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Add New Inventory Item</DialogTitle>
                </DialogHeader>
                <form action={addInventoryItem} className="space-y-4 pt-4">
                  <div className="grid gap-2">
                    <Label htmlFor="serialNumber">Serial Number (S/N)</Label>
                    <Input id="serialNumber" name="serialNumber" placeholder="SN12345678" required />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="grid gap-2">
                        <Label htmlFor="type">Item Type</Label>
                        <Select name="type" required>
                            <SelectTrigger>
                                <SelectValue placeholder="Type" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="router">Router</SelectItem>
                                <SelectItem value="ont">ONT / Bridge</SelectItem>
                                <SelectItem value="cable">Cable Spool</SelectItem>
                                <SelectItem value="misc">Misc Hardware</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                    <div className="grid gap-2">
                        <Label htmlFor="model">Model Name</Label>
                        <Input id="model" name="model" placeholder="TP-Link C6" required />
                    </div>
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="notes">Notes</Label>
                    <Input id="notes" name="notes" placeholder="Condition, batch, etc." />
                  </div>
                  <Button type="submit" className="w-full">Save to Inventory</Button>
                </form>
              </DialogContent>
            </Dialog>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-4">
        {stats.map((stat) => (
          <Card key={stat.title} className="bg-white border-slate-200 shadow-sm">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-xs font-bold text-slate-500 uppercase">{stat.title}</CardTitle>
              <stat.icon size={16} className={stat.color} />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">{stat.value}</div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card className="border-slate-200 shadow-sm overflow-hidden">
        <CardHeader className="bg-white border-b flex flex-row items-center justify-between py-4">
          <CardTitle className="text-lg">Equipment List</CardTitle>
          <Button variant="outline" size="sm" className="gap-2">
            <Filter size={14} />
            Filter
          </Button>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader className="bg-slate-50">
              <TableRow>
                <TableHead className="font-bold">Model</TableHead>
                <TableHead className="font-bold">Serial Number</TableHead>
                <TableHead className="font-bold">Status</TableHead>
                <TableHead className="font-bold">Assigned To</TableHead>
                <TableHead className="font-bold text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {allItems.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} className="text-center py-10 text-muted-foreground italic">
                    No hardware in stock. Add items to track them.
                  </TableCell>
                </TableRow>
              ) : (
                allItems.map((item) => (
                  <TableRow key={item.id} className="hover:bg-slate-50/50">
                    <TableCell>
                      <div className="flex flex-col">
                        <span className="font-bold text-slate-900">{item.model}</span>
                        <span className="text-[10px] uppercase text-slate-400 font-bold">{item.type}</span>
                      </div>
                    </TableCell>
                    <TableCell className="font-mono text-sm">{item.serialNumber}</TableCell>
                    <TableCell>
                      <Badge className={
                          item.status === 'in-stock' ? 'bg-purple-100 text-purple-700' :
                          item.status === 'deployed' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                      } variant="outline">
                        {item.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-sm font-medium">
                        {item.assignedTo || <span className="text-slate-300 italic">None</span>}
                    </TableCell>
                    <TableCell className="text-right">
                      <Button variant="ghost" size="sm" className="text-blue-600">Details</Button>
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
