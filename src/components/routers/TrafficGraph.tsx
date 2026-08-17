"use client";

import { useState, useEffect } from "react";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Activity } from "lucide-react";

export function TrafficGraph({ routerId }: { routerId: number }) {
  const [data, setData] = useState<any[]>([]);

  useEffect(() => {
    const interval = setInterval(async () => {
      try {
        const res = await fetch(`/api/routers/${routerId}/traffic`);
        const stats = await res.json();

        if (stats.rx !== undefined) {
          setData((prev) => {
            const newData = [...prev, {
              time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
              rx: Math.round(stats.rx / 1024 / 1024), // Mbps
              tx: Math.round(stats.tx / 1024 / 1024), // Mbps
            }];
            if (newData.length > 20) return newData.slice(1);
            return newData;
          });
        }
      } catch (err) {
        console.error("Failed to fetch traffic stats");
      }
    }, 3000);

    return () => clearInterval(interval);
  }, [routerId]);

  return (
    <Card className="bg-slate-900 border-slate-800 text-white">
      <CardHeader className="pb-2">
        <CardTitle className="text-xs font-bold uppercase text-slate-500 flex items-center gap-2">
          <Activity size={14} className="text-green-500" />
          Live Interface Traffic (Mbps)
        </CardTitle>
      </CardHeader>
      <CardContent className="h-[200px] pt-4">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data}>
            <defs>
              <linearGradient id="colorRx" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/>
                <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
              </linearGradient>
              <linearGradient id="colorTx" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/>
                <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
            <XAxis dataKey="time" hide />
            <YAxis stroke="#475569" fontSize={10} tickFormatter={(v) => `${v}M`} />
            <Tooltip
              contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #1e293b' }}
              itemStyle={{ fontSize: '10px' }}
            />
            <Area type="monotone" dataKey="rx" stroke="#3b82f6" fillOpacity={1} fill="url(#colorRx)" isAnimationActive={false} />
            <Area type="monotone" dataKey="tx" stroke="#10b981" fillOpacity={1} fill="url(#colorTx)" isAnimationActive={false} />
          </AreaChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}
