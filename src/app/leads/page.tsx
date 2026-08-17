import db from "../../../db/drizzle";
import { leads } from "../../../db/schema";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Plus, UserPlus, MapPin, Phone, MessageSquare, Trash2 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { desc } from "drizzle-orm";
import { createLead, updateLeadStatus } from "../actions/leads";

export default async function LeadsPage() {
  const allLeads = await db.select().from(leads).orderBy(desc(leads.createdAt));

  const getStatusColor = (status: string | null) => {
    switch (status) {
      case "new": return "bg-blue-100 text-blue-700";
      case "surveyed": return "bg-purple-100 text-purple-700";
      case "installed": return "bg-green-100 text-green-700";
      case "cancelled": return "bg-red-100 text-red-700";
      default: return "bg-slate-100 text-slate-700";
    }
  };

  return (
    <div className="p-8 space-y-8">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Sales CRM</h1>
          <p className="text-muted-foreground">Track potential customers from inquiry to installation.</p>
        </div>

        <Dialog>
          <DialogTrigger asChild>
            <Button className="flex items-center gap-2">
              <Plus size={16} />
              New Lead
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Add New Sales Lead</DialogTitle>
            </DialogHeader>
            <form action={createLead} className="space-y-4 pt-4">
              <div className="grid gap-2">
                <Label htmlFor="name">Full Name</Label>
                <Input id="name" name="name" placeholder="John Doe" required />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="phone">Phone Number</Label>
                <Input id="phone" name="phone" placeholder="2547XXXXXXXX" required />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="location">Location / Area</Label>
                <Input id="location" name="location" placeholder="Mombasa Road, Syokimau" required />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="notes">Notes</Label>
                <Textarea id="notes" name="notes" placeholder="Interested in 10Mbps home plan..." />
              </div>
              <Button type="submit" className="w-full">Save Lead</Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid gap-6 md:grid-cols-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">New Leads</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{allLeads.filter(l => l.status === 'new').length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Surveyed</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{allLeads.filter(l => l.status === 'surveyed').length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Installed</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{allLeads.filter(l => l.status === 'installed').length}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Conversion Rate</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
                {allLeads.length > 0
                    ? Math.round((allLeads.filter(l => l.status === 'installed').length / allLeads.length) * 100)
                    : 0}%
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Recent Leads</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Customer</TableHead>
                <TableHead>Contact</TableHead>
                <TableHead>Location</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Notes</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {allLeads.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-10 text-muted-foreground">
                    No leads found. Time to go hunting!
                  </TableCell>
                </TableRow>
              ) : (
                allLeads.map((lead) => (
                  <TableRow key={lead.id}>
                    <TableCell className="font-medium">{lead.name}</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1 text-xs">
                        <Phone size={12} className="text-muted-foreground" />
                        {lead.phone}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1 text-xs">
                        <MapPin size={12} className="text-muted-foreground" />
                        {lead.location}
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge className={getStatusColor(lead.status)} variant="outline">
                        {lead.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="max-w-[200px] truncate text-xs text-muted-foreground">
                      {lead.notes}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2">
                        {lead.status === 'new' && (
                          <form action={updateLeadStatus.bind(null, lead.id, 'surveyed')}>
                            <Button variant="outline" size="sm" className="text-xs h-7" type="submit">
                              Mark Surveyed
                            </Button>
                          </form>
                        )}
                        {lead.status === 'surveyed' && (
                          <form action={updateLeadStatus.bind(null, lead.id, 'installed')}>
                            <Button variant="outline" size="sm" className="text-xs h-7 bg-green-50" type="submit">
                              Mark Installed
                            </Button>
                          </form>
                        )}
                        <Button variant="ghost" size="sm">
                          <MessageSquare size={14} />
                        </Button>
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
