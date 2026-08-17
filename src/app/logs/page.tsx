import db from "../../../db/drizzle";
import { systemLogs } from "../../../db/schema";
import { desc } from "drizzle-orm";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { RefreshCcw, Trash2, Filter } from "lucide-react";
import { Button } from "@/components/ui/button";

export default async function LogsPage() {
  const allLogs = await db.select().from(systemLogs).orderBy(desc(systemLogs.createdAt)).limit(100);

  const getSeverityStyles = (severity: string | null) => {
    switch (severity) {
      case 'success': return 'bg-green-100 text-green-700 border-green-200';
      case 'warning': return 'bg-orange-100 text-orange-700 border-orange-200';
      case 'error': return 'bg-red-100 text-red-700 border-red-200';
      default: return 'bg-blue-100 text-blue-700 border-blue-200';
    }
  };

  const getStatusDot = (severity: string | null) => {
    switch (severity) {
      case 'success': return 'bg-green-500';
      case 'warning': return 'bg-orange-500';
      case 'error': return 'bg-red-500';
      default: return 'bg-blue-500';
    }
  };

  return (
    <div className="p-8 space-y-8 bg-slate-50 min-h-screen">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">System Logs</h1>
          <p className="text-muted-foreground">Monitor deployments, payments, and system health in real-time.</p>
        </div>
        <div className="flex gap-2">
            <Button variant="outline" size="sm" className="gap-2">
                <Filter size={14} />
                Filter
            </Button>
            <Button variant="outline" size="sm" className="gap-2">
                <RefreshCcw size={14} />
                Refresh
            </Button>
            <Button variant="outline" size="sm" className="gap-2 text-red-600 hover:bg-red-50">
                <Trash2 size={14} />
                Clear Logs
            </Button>
        </div>
      </div>

      <Card className="border-slate-200 shadow-sm">
        <CardHeader className="border-b bg-white py-4">
            <div className="flex gap-2">
                <Badge variant="secondary" className="bg-slate-800 text-white hover:bg-slate-700">All</Badge>
                <Badge variant="outline">Router</Badge>
                <Badge variant="outline">Deploy</Badge>
                <Badge variant="outline">Payment</Badge>
                <Badge variant="outline">System</Badge>
            </div>
        </CardHeader>
        <CardContent className="p-0">
          <div className="divide-y divide-slate-100">
            {allLogs.length === 0 ? (
              <div className="py-20 text-center text-muted-foreground italic">
                No logs recorded yet.
              </div>
            ) : (
              allLogs.map((log) => (
                <div key={log.id} className="flex items-center p-4 hover:bg-slate-50 transition-colors group">
                  <div className="flex items-center gap-4 flex-1">
                    <div className={`w-2 h-2 rounded-full ${getStatusDot(log.severity)} shadow-sm`} />
                    <Badge className={`uppercase text-[10px] font-bold px-2 py-0 ${getSeverityStyles(log.severity)}`} variant="outline">
                        {log.type}
                    </Badge>
                    <span className="text-sm text-slate-700 font-medium">
                        {log.message}
                    </span>
                  </div>
                  <div className="text-xs text-slate-400 font-mono">
                    {log.createdAt?.toLocaleString('en-GB', {
                        day: '2-digit',
                        month: '2-digit',
                        year: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                        second: '2-digit'
                    })}
                  </div>
                </div>
              ))
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
