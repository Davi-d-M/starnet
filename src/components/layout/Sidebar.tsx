"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import {
  LayoutDashboard,
  Users,
  Wifi,
  Package,
  Target,
  Ticket,
  Settings,
  LogOut,
  ChevronLeft,
  Activity,
  Wallet,
  Globe,
  MessageSquare,
  Zap,
  Palette,
  Send,
  BarChart3,
  CreditCard,
  Search,
  Clock,
  ShieldCheck,
  FileText
} from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

import { ModeToggle } from "@/components/themes/theme-toggle";

const menuItems = [
  { name: "Dashboard", href: "/", icon: LayoutDashboard },
  {
      group: "CUSTOMERS",
      items: [
          { name: "Sessions", href: "/sessions", icon: Users },
          { name: "PPPoE", href: "/users", icon: Wifi },
          { name: "Static IP", href: "/static-ip", icon: Globe },
          { name: "Tickets", href: "/tickets", icon: MessageSquare },
      ]
  },
  {
      group: "NETWORK",
      items: [
          { name: "Routers", href: "/routers", icon: Zap },
          { name: "Network Map", href: "/network-map", icon: Target },
          { name: "Outages", href: "/outages", icon: Activity },
          { name: "Portal Designer", href: "/portal-designer", icon: Palette },
      ]
  },
  {
      group: "SALES & MONEY",
      items: [
          { name: "Packages", href: "/packages", icon: Package },
          { name: "Vouchers", href: "/vouchers", icon: Ticket },
          { name: "Payments", href: "/payments", icon: Wallet },
          { name: "Expenses", href: "/expenses", icon: CreditCard },
          { name: "Analytics", href: "/analytics", icon: BarChart3 },
      ]
  },
  {
      group: "OUTREACH",
      items: [
          { name: "Communication", href: "/communication", icon: Send },
      ]
  },
  {
      group: "SYSTEM",
      items: [
          { name: "Team", href: "/staff", icon: ShieldCheck },
          { name: "Logs", href: "/logs", icon: FileText },
          { name: "Settings", href: "/settings", icon: Settings },
      ]
  }
];

export function Sidebar() {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);

  if (pathname.startsWith('/login') || pathname.startsWith('/portal')) return null;

  return (
    <div className={cn(
      "h-screen bg-[#0f172a] text-slate-300 border-r border-slate-800 flex flex-col transition-all duration-300 z-50",
      collapsed ? "w-20" : "w-64"
    )}>
      <div className="p-6 flex items-center justify-between">
        {!collapsed && (
          <div className="flex items-center gap-2 font-bold text-white text-xl">
            <div className="w-8 h-8 bg-blue-600 rounded flex items-center justify-center shadow-lg shadow-blue-600/20">
              <Zap size={18} fill="white" />
            </div>
            <span>VunaFlow</span>
          </div>
        )}
        <Button
          variant="ghost"
          size="icon"
          onClick={() => setCollapsed(!collapsed)}
          className="text-slate-400 hover:text-white hover:bg-slate-800"
        >
          <ChevronLeft className={cn("transition-transform", collapsed && "rotate-180")} size={20} />
        </Button>
      </div>

      {!collapsed && (
          <div className="px-4 mb-6">
              <div className="relative">
                <Input placeholder="Search" className="bg-slate-900 border-slate-800 text-xs h-9 pl-8 text-slate-400 focus-visible:ring-blue-600" />
                <Search className="absolute left-2.5 top-2.5 text-slate-600" size={14} />
                <div className="absolute right-2.5 top-2 bg-slate-800 text-[10px] px-1.5 py-0.5 rounded border border-slate-700 text-slate-500 font-mono">⌘K</div>
              </div>
          </div>
      )}

      <nav className="flex-1 px-4 space-y-8 overflow-y-auto scrollbar-hide py-4">
        {menuItems.map((item, idx) => (
            item.group ? (
                <div key={idx} className="space-y-2">
                    {!collapsed && <p className="text-[10px] font-black text-slate-600 uppercase tracking-widest px-3">{item.group}</p>}
                    <div className="space-y-1">
                        {item.items?.map((subItem) => (
                            <Link
                                key={subItem.name}
                                href={subItem.href}
                                className={cn(
                                "flex items-center gap-3 px-3 py-2 rounded-lg transition-all group",
                                pathname === subItem.href
                                    ? "bg-blue-600/10 text-blue-400"
                                    : "hover:bg-slate-800 hover:text-white"
                                )}
                            >
                                <subItem.icon size={18} className={cn(pathname === subItem.href ? "text-blue-400" : "text-slate-500 group-hover:text-slate-300")} />
                                {!collapsed && <span className="text-sm font-medium">{subItem.name}</span>}
                            </Link>
                        ))}
                    </div>
                </div>
            ) : (
                <Link
                    key={item.name}
                    href={item.href}
                    className={cn(
                    "flex items-center gap-3 px-3 py-2 rounded-lg transition-all",
                    pathname === item.href
                        ? "bg-blue-600/10 text-blue-400"
                        : "hover:bg-slate-800 hover:text-white"
                    )}
                >
                    <item.icon size={18} />
                    {!collapsed && <span className="text-sm font-medium">{item.name}</span>}
                </Link>
            )
        ))}
      </nav>

      <div className="p-4 mt-auto border-t border-slate-800 space-y-4">
        <div className="flex items-center justify-between px-2">
            {!collapsed && <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Theme</span>}
            <ModeToggle />
        </div>
        <div className={cn("flex items-center gap-3 p-2 rounded-xl bg-slate-900/50 border border-slate-800/50", collapsed && "justify-center")}>
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-slate-700 to-slate-800 flex items-center justify-center text-xs text-white font-bold border border-slate-600">
            DM
          </div>
          {!collapsed && (
            <div className="flex-1 overflow-hidden">
              <p className="text-sm font-bold text-white truncate">David Maganga</p>
              <p className="text-[10px] text-slate-500 truncate">davidmaganga130@gmail.com</p>
            </div>
          )}
        </div>
        <Button
            variant="ghost"
            className="w-full mt-4 justify-start gap-3 text-slate-500 hover:text-red-400 hover:bg-red-400/10 rounded-xl"
        >
            <LogOut size={18} />
            {!collapsed && <span className="text-sm font-bold">Log Out</span>}
        </Button>
      </div>
    </div>
  );
}
