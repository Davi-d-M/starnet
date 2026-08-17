"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Zap, Activity, Download, Upload, Loader2 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";

export function SpeedTest() {
  const [running, setRunning] = useState(false);
  const [results, setResults] = useState<{ download: string, upload: string, ping: string } | null>(null);

  const startTest = () => {
    setRunning(true);
    setResults(null);

    // Simulate speed test
    setTimeout(() => {
        setResults({
            download: (Math.random() * 20 + 5).toFixed(1),
            upload: (Math.random() * 10 + 2).toFixed(1),
            ping: (Math.random() * 50 + 10).toFixed(0),
        });
        setRunning(false);
    }, 4000);
  };

  return (
    <Card className="border-slate-200">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-lg">
            <Zap size={20} className="text-orange-500" />
            Instant Speed Test
        </CardTitle>
        <CardDescription>Verify your current connection quality.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {results ? (
            <div className="grid grid-cols-3 gap-4">
                <div className="text-center space-y-1">
                    <p className="text-[10px] uppercase font-bold text-slate-400">Download</p>
                    <p className="text-2xl font-black text-blue-600">{results.download} <span className="text-xs">M</span></p>
                </div>
                <div className="text-center space-y-1">
                    <p className="text-[10px] uppercase font-bold text-slate-400">Upload</p>
                    <p className="text-2xl font-black text-green-600">{results.upload} <span className="text-xs">M</span></p>
                </div>
                <div className="text-center space-y-1">
                    <p className="text-[10px] uppercase font-bold text-slate-400">Ping</p>
                    <p className="text-2xl font-black text-slate-700">{results.ping} <span className="text-xs">ms</span></p>
                </div>
            </div>
        ) : (
            <div className="h-20 flex flex-col items-center justify-center border-2 border-dashed border-slate-100 rounded-2xl bg-slate-50/50">
                {running ? (
                    <div className="flex flex-col items-center gap-2">
                        <Loader2 className="animate-spin text-blue-600" size={24} />
                        <p className="text-[10px] font-bold text-blue-600 uppercase animate-pulse tracking-widest">Testing...</p>
                    </div>
                ) : (
                    <p className="text-xs text-slate-400 font-medium italic">Ready to test</p>
                )}
            </div>
        )}

        <Button
            onClick={startTest}
            disabled={running}
            className="w-full bg-slate-900 hover:bg-black text-white rounded-xl h-12 font-bold gap-2"
        >
            {running ? "Testing Performance..." : "Start Speed Test"}
            {!running && <Activity size={18} />}
        </Button>
      </CardContent>
    </Card>
  );
}
