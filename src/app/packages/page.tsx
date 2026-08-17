import db from "../../../db/drizzle";
import { packages } from "../../../db/schema";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Plus, Package } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { addPackage } from "../actions/packages";
import { EditPackageButton } from "@/components/packages/EditPackageButton";

export default async function PackagesPage() {
  const allPackages = await db.select().from(packages);

  return (
    <div className="p-8 space-y-8">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Internet Packages</h1>
          <p className="text-muted-foreground">Define your service plans and bandwidth limits.</p>
        </div>

        <Dialog>
          <DialogTrigger asChild>
            <Button className="flex items-center gap-2">
              <Plus size={16} />
              New Package
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Create New Package</DialogTitle>
            </DialogHeader>
            <form action={addPackage} className="space-y-4 pt-4">
              <div className="grid gap-2">
                <Label htmlFor="name">Package Name</Label>
                <Input id="name" name="name" placeholder="5Mbps Home" required />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="type">Connection Type</Label>
                <Select name="type" required>
                  <SelectTrigger>
                    <SelectValue placeholder="Select type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="pppoe">PPPoE</SelectItem>
                    <SelectItem value="hotspot">Hotspot</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="grid gap-2">
                <Label htmlFor="bandwidthLimit">Bandwidth Limit (Rx/Tx)</Label>
                <Input id="bandwidthLimit" name="bandwidthLimit" placeholder="5M/5M" required />
                <p className="text-xs text-muted-foreground">Example: 5M/5M for 5Mbps symmetric</p>
              </div>

              <div className="grid grid-cols-2 gap-4 border-t pt-4">
                  <div className="grid gap-2">
                      <Label htmlFor="burstLimit" className="text-blue-600 font-bold">Speed Burst (Optional)</Label>
                      <Input id="burstLimit" name="burstLimit" placeholder="10M/10M" />
                      <p className="text-[10px] text-muted-foreground">Max speed during burst</p>
                  </div>
                  <div className="grid gap-2">
                      <Label htmlFor="burstTime">Burst Time (sec)</Label>
                      <Input id="burstTime" name="burstTime" placeholder="30" type="number" />
                  </div>
              </div>

              <div className="grid gap-2">
                <Label htmlFor="price">Price (Ksh)</Label>
                <Input id="price" name="price" type="number" step="0.01" placeholder="1500" required />
              </div>

              <Button type="submit" className="w-full">Create Package</Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Package size={20} />
            Available Plans
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Speed</TableHead>
                <TableHead>Price</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {allPackages.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} className="text-center py-10 text-muted-foreground">
                    No packages defined yet.
                  </TableCell>
                </TableRow>
              ) : (
                allPackages.map((pkg) => (
                  <TableRow key={pkg.id}>
                    <TableCell className="font-medium">{pkg.name}</TableCell>
                    <TableCell className="capitalize">{pkg.type}</TableCell>
                    <TableCell>{pkg.bandwidthLimit}</TableCell>
                    <TableCell>Ksh {pkg.price}</TableCell>
                    <TableCell>
                      <EditPackageButton pkg={{
                        id: pkg.id,
                        name: pkg.name,
                        type: pkg.type as "pppoe" | "hotspot",
                        bandwidthLimit: pkg.bandwidthLimit,
                        price: pkg.price.toString()
                      }} />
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
