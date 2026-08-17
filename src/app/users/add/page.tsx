import db from "../../../../db/drizzle";
import { routers, packages } from "../../../../db/schema";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { createUser } from "../../actions/users";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export default async function AddUserPage() {
  const allRouters = await db.select().from(routers);
  const allPackages = await db.select().from(packages);

  return (
    <div className="p-8 max-w-2xl mx-auto space-y-6">
      <Link href="/users" className="flex items-center gap-2 text-muted-foreground hover:text-foreground">
        <ArrowLeft size={16} />
        Back to Users
      </Link>

      <Card>
        <CardHeader>
          <CardTitle>Add New Subscriber</CardTitle>
        </CardHeader>
        <CardContent>
          <form action={createUser} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-2">
                <Label htmlFor="name">Full Name</Label>
                <Input id="name" name="name" placeholder="John Doe" required />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="phone">Phone Number</Label>
                <Input id="phone" name="phone" placeholder="254700000000" required />
              </div>
            </div>

            <div className="grid gap-2">
              <Label htmlFor="email">Email (Optional)</Label>
              <Input id="email" name="email" type="email" placeholder="john@example.com" />
            </div>

            <hr className="my-4" />
            <h3 className="font-semibold text-sm">Provisioning Details</h3>

            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-2">
                <Label htmlFor="connectionType">Connection Type</Label>
                <Select name="connectionType" required>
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
                <Label htmlFor="routerId">Assign Router</Label>
                <Select name="routerId" required>
                  <SelectTrigger>
                    <SelectValue placeholder="Select router" />
                  </SelectTrigger>
                  <SelectContent>
                    {allRouters.map((r) => (
                      <SelectItem key={r.id} value={r.id.toString()}>{r.name} ({r.host})</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid gap-2">
              <Label htmlFor="packageId">Internet Package</Label>
              <Select name="packageId" required>
                <SelectTrigger>
                  <SelectValue placeholder="Select package" />
                </SelectTrigger>
                <SelectContent>
                  {allPackages.map((p) => (
                    <SelectItem key={p.id} value={p.id.toString()}>
                      {p.name} - {p.bandwidthLimit} (Ksh {p.price})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-2">
                <Label htmlFor="mikrotikUser">MikroTik Username</Label>
                <Input id="mikrotikUser" name="mikrotikUser" placeholder="pppoe_user_1" required />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="mikrotikPassword">MikroTik Password</Label>
                <Input id="mikrotikPassword" name="mikrotikPassword" type="password" required />
              </div>
            </div>

            <Button type="submit" className="w-full pt-2">Create & Provision User</Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
