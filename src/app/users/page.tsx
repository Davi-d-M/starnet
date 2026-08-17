import db from "../../../db/drizzle";
import { users, packages, routers } from "../../../db/schema";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Plus, Users, UserMinus, UserCheck, Calendar } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import Link from "next/link";
import { eq } from "drizzle-orm";
import { toggleUserStatus } from "../actions/users";
import { RenewButton } from "@/components/payments/RenewButton";
import { ExportButton } from "@/components/common/ExportButton";
import { exportUsersToCSV } from "../actions/bulk-tools";

export default async function UsersPage() {
  const allUsers = await db.select({
    id: users.id,
    name: users.name,
    phone: users.phone,
    status: users.status,
    connectionType: users.connectionType,
    packageName: packages.name,
    routerName: routers.name,
    nextDisconnectionDate: users.nextDisconnectionDate,
  })
  .from(users)
  .leftJoin(packages, eq(users.packageId, packages.id))
  .leftJoin(routers, eq(users.routerId, routers.id));

  return (
    <div className="p-8 space-y-8">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">User Management</h1>
          <p className="text-muted-foreground">Manage your internet subscribers and their connection status.</p>
        </div>

        <div className="flex gap-2">
            <ExportButton action={exportUsersToCSV} filename="starnet_users" />
            <Link href="/users/add">
              <Button className="flex items-center gap-2">
                <Plus size={16} />
                Add User
              </Button>
            </Link>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users size={20} />
            Active Subscribers
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Contact</TableHead>
                <TableHead>Plan</TableHead>
                <TableHead>Billing Date</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {allUsers.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-10 text-muted-foreground">
                    No users found. Create one to get started.
                  </TableCell>
                </TableRow>
              ) : (
                allUsers.map((user) => (
                  <TableRow key={user.id}>
                    <TableCell className="font-medium">{user.name}</TableCell>
                    <TableCell>{user.phone}</TableCell>
                    <TableCell>
                      <span className="text-xs bg-slate-100 px-2 py-1 rounded">
                        {user.packageName}
                      </span>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1 text-xs text-muted-foreground">
                        <Calendar size={12} />
                        {user.nextDisconnectionDate ? new Date(user.nextDisconnectionDate).toLocaleDateString() : "Not set"}
                      </div>
                    </TableCell>
                    <TableCell>
                      <span className={`px-2 py-1 rounded-full text-xs ${
                        user.status === "active" ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"
                      }`}>
                        {user.status}
                      </span>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2">
                        <RenewButton userId={user.id} />
                        <form action={toggleUserStatus.bind(null, user.id, user.status || "active")}>
                          <Button variant="ghost" size="sm" type="submit">
                            {user.status === "active" ? (
                              <UserMinus size={16} className="text-red-500" />
                            ) : (
                              <UserCheck size={16} className="text-green-500" />
                            )}
                          </Button>
                        </form>
                      </div>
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
