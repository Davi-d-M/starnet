import db from "../../../db/drizzle";
import { users, routers } from "../../../db/schema";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Wifi, MapPin, Users, Server, AlertCircle } from "lucide-react";
import { Badge } from "@/components/ui/badge";

export default async function NetworkMapPage() {
  const allUsers = await db.select().from(users);
  const allRouters = await db.select().from(routers);

  const mappedUsers = allUsers.filter(u => u.latitude && u.longitude);
  const mappedRouters = allRouters.filter(r => r.latitude && r.longitude);

  return (
    <div className="p-8 space-y-8 bg-[#0f172a] min-h-screen text-slate-100">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-white">Network Topology Map</h1>
          <p className="text-slate-400">Real-time geographical visualization of your infrastructure.</p>
        </div>
        <div className="flex gap-4">
            <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-green-500 rounded-full" />
                <span className="text-xs text-slate-400">Online</span>
            </div>
            <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-red-500 rounded-full" />
                <span className="text-xs text-slate-400">Offline</span>
            </div>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-4">
        <Card className="bg-[#1e293b] border-slate-800">
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-bold text-slate-500 uppercase flex items-center gap-2">
                <Server size={14} />
                Routers on Map
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-white">{mappedRouters.length} / {allRouters.length}</div>
          </CardContent>
        </Card>
        <Card className="bg-[#1e293b] border-slate-800">
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-bold text-slate-500 uppercase flex items-center gap-2">
                <Users size={14} />
                Clients on Map
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-white">{mappedUsers.length} / {allUsers.length}</div>
          </CardContent>
        </Card>
        <Card className="bg-[#1e293b] border-slate-800">
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-bold text-slate-500 uppercase">Coverage Density</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-500">High</div>
          </CardContent>
        </Card>
        <Card className="bg-[#1e293b] border-slate-800">
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-bold text-slate-500 uppercase">Network Health</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-500">99.9%</div>
          </CardContent>
        </Card>
      </div>

      <Card className="bg-[#1e293b] border-slate-800 shadow-2xl overflow-hidden min-h-[600px] relative">
        <div className="absolute inset-0 bg-slate-900 flex items-center justify-center">
            <div className="text-center space-y-4 max-w-md">
                <div className="p-6 bg-slate-800 rounded-3xl inline-block mb-4">
                    <MapPin size={48} className="text-blue-500 animate-bounce" />
                </div>
                <h3 className="text-2xl font-bold text-white">Live Map View</h3>
                <p className="text-slate-400 text-sm">
                    In a production environment, this area would render a Leaflet or Google Maps component using the coordinates stored in your database.
                </p>
                <div className="bg-slate-800/50 p-4 rounded-xl border border-slate-700 text-left">
                    <p className="text-xs font-bold text-slate-300 mb-2 uppercase tracking-widest">Active Nodes:</p>
                    <div className="space-y-2">
                        {mappedRouters.map(r => (
                            <div key={r.id} className="flex justify-between items-center text-xs">
                                <span className="text-slate-400">{r.name}</span>
                                <Badge variant="outline" className="border-green-500/30 text-green-500 text-[10px]">{r.latitude}, {r.longitude}</Badge>
                            </div>
                        ))}
                    </div>
                </div>
                {mappedUsers.length === 0 && (
                    <div className="flex items-center gap-2 text-orange-400 text-xs justify-center pt-4">
                        <AlertCircle size={14} />
                        <span>Add coordinates to your users to see them on the map.</span>
                    </div>
                )}
            </div>
        </div>
      </Card>
    </div>
  );
}
