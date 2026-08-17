import db from "../../../db/drizzle";
import { admins } from "../../../db/schema";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Plus, UserCog, Shield, Phone, Trash2 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { desc } from "drizzle-orm";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { addStaffMember, deleteStaffMember } from "../actions/staff";

export default async function StaffPage() {
  const allStaff = await db.select().from(admins).orderBy(desc(admins.createdAt));

  return (
    <div className="p-8 space-y-8 bg-slate-50 min-h-screen">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Team Management</h1>
          <p className="text-muted-foreground">Manage your technicians and administrators.</p>
        </div>

        <Dialog>
          <DialogTrigger asChild>
            <Button className="gap-2 bg-slate-900 hover:bg-slate-800 text-white">
              <Plus size={16} />
              Add Member
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Add New Staff Member</DialogTitle>
            </DialogHeader>
            <form action={addStaffMember} className="space-y-4 pt-4">
              <div className="grid gap-2">
                <Label htmlFor="username">Username</Label>
                <Input id="username" name="username" placeholder="john_tech" required />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="password">Password</Label>
                <Input id="password" name="password" type="password" required />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="phone">Phone Number (for 2FA)</Label>
                <Input id="phone" name="phone" placeholder="2547XXXXXXXX" required />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="role">Role</Label>
                <Select name="role" defaultValue="technician" required>
                  <SelectTrigger>
                    <SelectValue placeholder="Select role" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="superadmin">Super Admin</SelectItem>
                    <SelectItem value="admin">Admin</SelectItem>
                    <SelectItem value="technician">Technician</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <Button type="submit" className="w-full">Create Account</Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid gap-6 md:grid-cols-4">
        <Card className="bg-white border-slate-200 shadow-sm">
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-bold text-slate-500 uppercase flex items-center gap-2">
                <Shield size={14} />
                Total Staff
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{allStaff.length}</div>
          </CardContent>
        </Card>
      </div>

      <Card className="border-slate-200 shadow-sm overflow-hidden">
        <CardHeader className="bg-white border-b py-4">
          <CardTitle className="flex items-center gap-2 text-lg">
            <UserCog size={20} className="text-slate-700" />
            Active Team Members
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader className="bg-slate-50">
              <TableRow>
                <TableHead className="font-bold">Username</TableHead>
                <TableHead className="font-bold">Role</TableHead>
                <TableHead className="font-bold">Phone</TableHead>
                <TableHead className="font-bold">Joined</TableHead>
                <TableHead className="font-bold text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {allStaff.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} className="text-center py-10 text-muted-foreground italic">
                    No staff members found.
                  </TableCell>
                </TableRow>
              ) : (
                allStaff.map((staff) => (
                  <TableRow key={staff.id} className="hover:bg-slate-50/50">
                    <TableCell className="font-medium">{staff.username}</TableCell>
                    <TableCell>
                      <Badge className={
                          staff.role === 'superadmin' ? 'bg-purple-100 text-purple-700' :
                          staff.role === 'admin' ? 'bg-blue-100 text-blue-700' : 'bg-slate-100 text-slate-700'
                      } variant="outline">
                        {staff.role}
                      </Badge>
                    </TableCell>
                    <TableCell>
                        <div className="flex items-center gap-1 text-xs">
                            <Phone size={12} className="text-slate-400" />
                            {staff.phone}
                        </div>
                    </TableCell>
                    <TableCell className="text-xs text-slate-500">
                      {staff.createdAt?.toLocaleDateString()}
                    </TableCell>
                    <TableCell className="text-right">
                      <form action={deleteStaffMember.bind(null, staff.id)}>
                        <Button variant="ghost" size="sm" className="text-red-500 hover:bg-red-50" type="submit">
                            <Trash2 size={14} />
                        </Button>
                      </form>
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
