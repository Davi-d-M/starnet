import db from "../../../db/drizzle";
import { users, packages, payments, tickets } from "../../../db/schema";
import { eq, desc } from "drizzle-orm";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Wifi, Clock, CreditCard, History, User, Activity, MessageSquare, AlertCircle } from "lucide-react";
import { RenewButton } from "@/components/payments/RenewButton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { getLiveSessionStats } from "../actions/portal";
import { createTicket } from "../actions/tickets";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";

import { Gift, Share2, Copy, Wallet as WalletIcon } from "lucide-react";
import { SpeedTest } from "@/components/portal/SpeedTest";

export default async function UserPortalPage() {
  // In a real app, you'd get the user ID from the session
  // For demo, we'll fetch the first user
  const [user] = await db.select().from(users).limit(1);

  if (!user) {
    return <div className="p-8 text-center">User not found.</div>;
  }

  // Ensure referral code exists
  if (!user.referralCode) {
      const code = user.name.substring(0, 3).toUpperCase() + Math.floor(1000 + Math.random() * 9000);
      await db.update(users).set({ referralCode: code }).where(eq(users.id, user.id));
      user.referralCode = code;
  }

  const [pkg] = await db.select().from(packages).where(eq(packages.id, user.packageId!));
  const userPayments = await db.select().from(payments).where(eq(payments.userId, user.id)).orderBy(desc(payments.paymentDate));
  const userTickets = await db.select().from(tickets).where(eq(tickets.userId, user.id)).orderBy(desc(tickets.createdAt));

  const liveStats = await getLiveSessionStats(user.id);

  return (
    <div className="min-h-screen bg-slate-50">
      <nav className="bg-white border-b px-8 py-4 flex justify-between items-center sticky top-0 z-10">
        <div className="flex items-center gap-2 text-blue-600 font-bold text-xl">
          <Wifi size={24} />
          <span>ISP Client Portal</span>
        </div>
        <div className="flex items-center gap-6">
            <div className="flex items-center gap-2 px-3 py-1 bg-blue-50 border border-blue-100 rounded-full">
                <WalletIcon size={14} className="text-blue-600" />
                <span className="text-sm font-black text-blue-900">Ksh {user.walletBalance}</span>
            </div>
            <div className="flex items-center gap-4 text-sm text-muted-foreground border-l pl-6">
              <div className="flex items-center gap-1">
                <User size={16} />
                {user.name}
              </div>
              <Badge variant={user.status === "active" ? "default" : "destructive"}>
                {user.status?.toUpperCase()}
              </Badge>
            </div>
        </div>
      </nav>

      <main className="p-8 max-w-7xl mx-auto space-y-8">

        {/* Live Status Banner */}
        {liveStats.online ? (
          <div className="bg-green-50 border border-green-200 p-4 rounded-xl flex items-center justify-between">
            <div className="flex items-center gap-3 text-green-700">
              <Activity className="animate-pulse" size={20} />
              <div>
                <p className="font-bold">Device Connected</p>
                <p className="text-xs">Uptime: {liveStats.uptime} • IP: {liveStats.address}</p>
              </div>
            </div>
            <div className="text-right text-xs text-green-600 font-medium">
              <p>⬇️ {(liveStats.bytesOut / 1024 / 1024).toFixed(2)} MB</p>
              <p>⬆️ {(liveStats.bytesIn / 1024 / 1024).toFixed(2)} MB</p>
            </div>
          </div>
        ) : (
          <div className="bg-slate-100 border p-4 rounded-xl flex items-center gap-3 text-slate-500">
            <Activity size={20} />
            <div>
              <p className="font-medium">Device Offline</p>
              <p className="text-xs">Connect your router to see live usage data.</p>
            </div>
          </div>
        )}

        <div className="grid gap-6 md:grid-cols-12">

          {/* Main Info */}
          <div className="md:col-span-8 space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Current Subscription</CardTitle>
                <CardDescription>Manage your internet plan and billing.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center p-4 bg-blue-50 rounded-lg border border-blue-100 gap-4">
                  <div>
                    <p className="text-sm text-blue-600 font-medium">Internet Plan</p>
                    <h3 className="text-2xl font-bold">{pkg?.name || "No Plan"}</h3>
                    <p className="text-sm text-muted-foreground">{pkg?.bandwidthLimit} Speed</p>
                  </div>
                  <div className="sm:text-right w-full sm:w-auto">
                    <p className="text-sm text-muted-foreground">Monthly Cost</p>
                    <h3 className="text-xl font-bold">Ksh {pkg?.price}</h3>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="flex items-center gap-3 p-4 bg-white border rounded-lg">
                    <div className="p-2 bg-slate-100 rounded-full">
                      <Clock className="text-slate-600" size={20} />
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground uppercase font-bold tracking-wider">Expires On</p>
                      <p className="font-semibold">{user.nextDisconnectionDate?.toLocaleDateString() || "N/A"}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 p-4 bg-white border rounded-lg">
                    <div className="p-2 bg-slate-100 rounded-full">
                      <CreditCard className="text-slate-600" size={20} />
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground uppercase font-bold tracking-wider">Status</p>
                      <p className="font-semibold capitalize">{user.status}</p>
                    </div>
                  </div>
                </div>

                <div className="flex justify-end pt-4">
                  <RenewButton userId={user.id} />
                </div>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-blue-600 to-indigo-700 text-white border-none overflow-hidden">
                <CardHeader>
                    <div className="flex justify-between items-start">
                        <div>
                            <CardTitle className="flex items-center gap-2">
                                <Gift size={20} />
                                Refer & Earn 3 Days Free
                            </CardTitle>
                            <CardDescription className="text-blue-100">Invite your friends and get free internet extensions!</CardDescription>
                        </div>
                        <div className="p-2 bg-white/10 rounded-lg">
                            <Share2 size={24} />
                        </div>
                    </div>
                </CardHeader>
                <CardContent className="space-y-4">
                    <p className="text-sm">For every friend who signs up using your code, we'll automatically add <span className="font-bold">3 days</span> to your current subscription.</p>
                    <div className="bg-black/20 p-4 rounded-xl flex justify-between items-center border border-white/10">
                        <div>
                            <p className="text-[10px] uppercase font-bold text-blue-200">Your Referral Code</p>
                            <p className="text-2xl font-black tracking-widest">{user.referralCode}</p>
                        </div>
                        <Button variant="secondary" size="sm" className="gap-2">
                            <Copy size={14} />
                            Copy Link
                        </Button>
                    </div>
                </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <div>
                  <CardTitle className="flex items-center gap-2">
                    <MessageSquare size={18} />
                    Support Tickets
                  </CardTitle>
                  <CardDescription>Report issues or track your requests.</CardDescription>
                </div>

                <Dialog>
                  <DialogTrigger asChild>
                    <Button variant="outline" size="sm">Open Ticket</Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Raise a Support Ticket</DialogTitle>
                      <DialogDescription>Describe the issue you're facing and our team will help you.</DialogDescription>
                    </DialogHeader>
                    <form action={createTicket} className="space-y-4 pt-4">
                      <input type="hidden" name="userId" value={user.id} />
                      <div className="grid gap-2">
                        <Label htmlFor="subject">Subject</Label>
                        <Input id="subject" name="subject" placeholder="e.g., No internet connection" required />
                      </div>
                      <div className="grid gap-2">
                        <Label htmlFor="description">Detailed Description</Label>
                        <Textarea id="description" name="description" placeholder="Explain the problem..." required />
                      </div>
                      <Button type="submit" className="w-full">Submit Ticket</Button>
                    </form>
                  </DialogContent>
                </Dialog>
              </CardHeader>
              <CardContent>
                {userTickets.length === 0 ? (
                  <div className="text-center py-10 text-sm text-muted-foreground space-y-2">
                    <AlertCircle className="mx-auto text-slate-300" size={32} />
                    <p>No active support tickets.</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {userTickets.map(t => (
                      <div key={t.id} className="p-4 border rounded-lg flex justify-between items-center hover:bg-slate-50 transition-colors">
                        <div>
                          <p className="font-medium">{t.subject}</p>
                          <p className="text-xs text-muted-foreground">{new Date(t.createdAt!).toLocaleDateString()} • Priority: {t.priority}</p>
                        </div>
                        <Badge variant="outline" className="capitalize">{t.status}</Badge>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="md:col-span-4 space-y-6">
            <SpeedTest />
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <History size={18} />
                  Payment History
                </CardTitle>
              </CardHeader>
              <CardContent>
                {userPayments.length === 0 ? (
                  <p className="text-center py-8 text-sm text-muted-foreground italic">No payments found.</p>
                ) : (
                  <div className="space-y-4">
                    {userPayments.map((p) => (
                      <div key={p.id} className="flex justify-between items-center border-b pb-2 last:border-0">
                        <div>
                          <p className="text-sm font-medium">Ksh {p.amount}</p>
                          <p className="text-xs text-muted-foreground">{p.paymentDate?.toLocaleDateString()}</p>
                        </div>
                        <Badge variant="outline" className="text-[10px]">{p.transactionId}</Badge>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
}

