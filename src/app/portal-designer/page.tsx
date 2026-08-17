"use client";

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Upload, Save, Smartphone, Wifi, CreditCard, ChevronRight, Loader2 } from "lucide-react";
import { useState, useEffect } from "react";
import { Badge } from "@/components/ui/badge";
import { savePortalConfig, getPortalConfig } from "../actions/designer";
import { toast } from "sonner";

export default function PortalDesigner() {
  const [loading, setLoading] = useState(false);
  const [config, setConfig] = useState({
    businessName: "STARLINK NET",
    welcomeMessage: "Fast, reliable internet access",
    ssid: "STARLINK NET",
    supportPhone: "0769345599",
    voucherMode: "code+password",
  });

  useEffect(() => {
    async function loadConfig() {
      const savedConfig = await getPortalConfig();
      if (savedConfig) {
        setConfig({
          businessName: savedConfig.businessName || "STARLINK NET",
          welcomeMessage: savedConfig.welcomeMessage || "Fast, reliable internet access",
          ssid: savedConfig.ssid || "STARLINK NET",
          supportPhone: savedConfig.supportPhone || "0769345599",
          voucherMode: (savedConfig.voucherMode as any) || "code+password",
        });
      }
    }
    loadConfig();
  }, []);

  const handleSave = async () => {
    setLoading(true);
    const result = await savePortalConfig(config);
    if (result.success) {
      toast.success("Portal configuration saved!");
    } else {
      toast.error(result.error || "Failed to save configuration");
    }
    setLoading(false);
  };

  return (
    <div className="p-8 space-y-8 bg-[#0f172a] min-h-screen text-slate-100">
      <div className="flex justify-between items-center border-b border-slate-800 pb-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-white">Portal Designer</h1>
          <p className="text-slate-400 text-sm">Customize what customers see — your real packages, your branding.</p>
        </div>
        <div className="flex gap-2">
            <Button
                variant="ghost"
                size="sm"
                className="text-slate-400 hover:text-white"
                onClick={handleSave}
                disabled={loading}
            >
                {loading ? <Loader2 className="animate-spin mr-2" size={14} /> : <Save size={14} className="mr-2" />}
                Save
            </Button>
            <Button className="bg-blue-600 hover:bg-blue-700 text-white gap-2" onClick={handleSave} disabled={loading}>
                <Wifi size={16} />
                Deploy Portal
            </Button>
        </div>
      </div>

      <div className="grid gap-8 lg:grid-cols-2">
        {/* Designer Controls */}
        <div className="space-y-6">
            <Card className="bg-[#1e293b] border-slate-800 shadow-xl">
                <CardHeader>
                    <CardTitle className="text-sm font-bold uppercase text-slate-500">Business Branding</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="space-y-2">
                        <Label className="text-xs text-slate-400">Business Logo</Label>
                        <div className="border-2 border-dashed border-slate-700 rounded-xl p-8 flex flex-col items-center justify-center gap-2 hover:bg-slate-800/50 cursor-pointer transition-colors">
                            <Upload className="text-slate-500" size={24} />
                            <span className="text-xs font-bold text-white uppercase">+ Upload</span>
                            <span className="text-[10px] text-slate-500">PNG, JPG, GIF or WebP · any size, we shrink it to fit</span>
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label className="text-xs text-slate-400 uppercase font-bold">WiFi Name (SSID)</Label>
                            <Input
                                className="bg-slate-900 border-slate-700 text-white"
                                value={config.ssid}
                                onChange={(e) => setConfig({...config, ssid: e.target.value})}
                            />
                        </div>
                        <div className="space-y-2">
                            <Label className="text-xs text-slate-400 uppercase font-bold">Business Name</Label>
                            <Input
                                className="bg-slate-900 border-slate-700 text-white"
                                value={config.businessName}
                                onChange={(e) => setConfig({...config, businessName: e.target.value})}
                            />
                        </div>
                    </div>

                    <div className="space-y-2">
                        <Label className="text-xs text-slate-400 uppercase font-bold">Welcome Message</Label>
                        <Input
                            className="bg-slate-900 border-slate-700 text-white"
                            value={config.welcomeMessage}
                            onChange={(e) => setConfig({...config, welcomeMessage: e.target.value})}
                        />
                    </div>

                    <div className="space-y-2">
                        <Label className="text-xs text-slate-400 uppercase font-bold">Support Phone</Label>
                        <Input
                            className="bg-slate-900 border-slate-700 text-white"
                            value={config.supportPhone}
                            onChange={(e) => setConfig({...config, supportPhone: e.target.value})}
                        />
                    </div>
                </CardContent>
            </Card>

            <Card className="bg-[#1e293b] border-slate-800 shadow-xl">
                <CardHeader>
                    <CardTitle className="text-sm font-bold uppercase text-slate-500">Login Settings</CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                    <div className="space-y-2">
                        <Label className="text-xs text-slate-400 uppercase font-bold">Voucher Login Mode</Label>
                        <p className="text-[10px] text-slate-500 mb-2">
                            Choose what customers enter, then click Save & apply — it updates every hotspot router in one step. Live vouchers switch only once each router has verified its new login page.
                        </p>
                        <Select
                            value={config.voucherMode}
                            onValueChange={(v) => setConfig({...config, voucherMode: v})}
                        >
                            <SelectTrigger className="bg-slate-900 border-slate-700 text-white">
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent className="bg-slate-900 border-slate-800 text-white">
                                <SelectItem value="code">Voucher code only</SelectItem>
                                <SelectItem value="code+password">Voucher code + password</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                    <Button className="w-full bg-slate-800 border border-slate-700 hover:bg-slate-700 text-xs font-bold uppercase">
                        Save & apply voucher mode
                    </Button>
                </CardContent>
            </Card>
        </div>

        {/* Live Preview */}
        <div className="flex flex-col items-center">
            <p className="text-xs text-slate-500 mb-4 font-bold uppercase flex items-center gap-2">
                Voucher login preview: <span className="text-white underline lowercase">{config.voucherMode} (active)</span>
            </p>
            <div className="relative w-[320px] h-[640px] bg-slate-900 rounded-[3rem] border-[8px] border-slate-800 shadow-2xl overflow-hidden ring-4 ring-slate-800/50">
                {/* Status Bar */}
                <div className="h-10 w-full bg-transparent flex justify-between items-center px-8">
                    <span className="text-[10px] text-white">9:41</span>
                    <div className="flex gap-1">
                        <Wifi size={10} className="text-white" />
                        <div className="w-3 h-1.5 border border-white rounded-[2px]" />
                    </div>
                </div>

                {/* Portal Content */}
                <div className="p-6 text-center space-y-8 overflow-y-auto h-[calc(100%-40px)]">
                    <div className="mx-auto w-12 h-12 bg-blue-600 rounded-2xl flex items-center justify-center text-white shadow-lg shadow-blue-600/30">
                        <Wifi size={24} />
                    </div>

                    <div className="space-y-1">
                        <h2 className="text-2xl font-black text-white tracking-tighter">{config.businessName}</h2>
                        <p className="text-xs text-slate-400 font-medium">{config.welcomeMessage}</p>
                    </div>

                    <div className="flex items-center justify-center gap-1.5 py-1 px-3 bg-green-500/10 rounded-full w-fit mx-auto border border-green-500/20">
                        <div className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse" />
                        <span className="text-[10px] font-bold text-green-500 uppercase">Network online</span>
                    </div>

                    {/* Package Cards */}
                    <div className="space-y-3">
                        {[
                            { name: 'DIAMOND', price: '10.00', duration: '15 min · 1 device', color: 'bg-blue-400' },
                            { name: 'SILVER', price: '10.00', duration: '1 hour · 1 device', color: 'bg-slate-400', popular: true },
                            { name: 'BRONZE', price: '40.00', duration: '3 hours · 1 device', color: 'bg-orange-600' }
                        ].map((pkg) => (
                            <div key={pkg.name} className="relative bg-white rounded-2xl p-4 flex justify-between items-center shadow-sm">
                                {pkg.popular && (
                                    <div className="absolute -top-2 left-1/2 -translate-x-1/2 bg-blue-600 text-white text-[8px] font-black px-2 py-0.5 rounded-full uppercase italic">
                                        Most Popular
                                    </div>
                                )}
                                <div className="text-left">
                                    <Badge className={`${pkg.color} text-white border-none text-[8px] mb-1 font-black`}>{pkg.name}</Badge>
                                    <div className="flex items-baseline gap-1">
                                        <span className="text-[10px] font-bold text-slate-400">KES</span>
                                        <span className="text-xl font-black text-slate-900">{pkg.price}</span>
                                    </div>
                                    <p className="text-[9px] font-bold text-slate-500 uppercase tracking-tighter">{pkg.duration}</p>
                                </div>
                                <Button className="bg-blue-600 hover:bg-blue-700 text-white rounded-xl px-4 py-0 h-8 text-xs font-black italic">
                                    Buy Now
                                </Button>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
      </div>
    </div>
  );
}
