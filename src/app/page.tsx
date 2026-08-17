import db from "../../db/drizzle";
import { packages } from "../../db/schema";
import { eq } from "drizzle-orm";
import { Wifi, Rocket, ShieldCheck, CreditCard, ChevronRight, MapPin, Phone } from "lucide-react";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";

export default async function LandingPage() {
  const allPackages = await db.select().from(packages);

  return (
    <div className="min-h-screen bg-white text-slate-900 font-sans">
      {/* Navbar */}
      <nav className="border-b bg-white/80 backdrop-blur-md sticky top-0 z-50 px-8 py-4 flex justify-between items-center">
        <div className="flex items-center gap-2 text-blue-600 font-black text-2xl tracking-tighter">
            <Wifi size={28} />
            <span>STARLINK NET</span>
        </div>
        <div className="hidden md:flex items-center gap-8 text-sm font-bold text-slate-600">
            <a href="#packages" className="hover:text-blue-600 transition-colors">Packages</a>
            <a href="#features" className="hover:text-blue-600 transition-colors">Features</a>
            <a href="#coverage" className="hover:text-blue-600 transition-colors">Coverage</a>
        </div>
        <div className="flex items-center gap-4">
            <Link href="/portal/login">
                <Button variant="ghost" className="text-sm font-bold">Client Portal</Button>
            </Link>
            <Link href="/login">
                <Button className="bg-blue-600 hover:bg-blue-700 text-sm font-bold rounded-xl px-6">Get Started</Button>
            </Link>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="px-8 py-24 md:py-40 max-w-7xl mx-auto grid md:grid-cols-2 gap-12 items-center">
        <div className="space-y-8 text-center md:text-left">
            <Badge className="bg-blue-100 text-blue-700 hover:bg-blue-100 border-none px-4 py-1 rounded-full text-xs font-bold uppercase tracking-widest">Now active in Syokimau</Badge>
            <h1 className="text-5xl md:text-7xl font-black tracking-tighter leading-[0.9]">
                Fast. Reliable. <span className="text-blue-600 italic">Unlimited.</span>
            </h1>
            <p className="text-lg text-slate-500 max-w-md mx-auto md:mx-0">
                Experience the next generation of internet connectivity. No data caps, no hidden fees, just pure speed powered by fiber.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center md:justify-start pt-4">
                <Button className="bg-blue-600 hover:bg-blue-700 h-14 px-10 text-lg font-black rounded-2xl shadow-xl shadow-blue-600/20 gap-2">
                    Check Coverage
                    <ChevronRight size={20} />
                </Button>
                <Button variant="outline" className="h-14 px-10 text-lg font-bold rounded-2xl border-slate-200">
                    View Plans
                </Button>
            </div>
            <div className="flex items-center justify-center md:justify-start gap-6 pt-4 text-slate-400">
                <div className="flex items-center gap-2">
                    <ShieldCheck size={18} className="text-green-500" />
                    <span className="text-xs font-bold uppercase">No Contract</span>
                </div>
                <div className="flex items-center gap-2">
                    <CreditCard size={18} className="text-green-500" />
                    <span className="text-xs font-bold uppercase">M-Pesa Ready</span>
                </div>
            </div>
        </div>
        <div className="relative">
            <div className="absolute -inset-4 bg-blue-600/10 blur-3xl rounded-full" />
            <div className="relative bg-slate-50 border border-slate-100 rounded-[3rem] p-8 shadow-2xl overflow-hidden aspect-square flex flex-col items-center justify-center text-center">
                 <div className="w-24 h-24 bg-blue-600 rounded-3xl flex items-center justify-center text-white mb-8 shadow-2xl shadow-blue-600/40">
                    <Wifi size={48} />
                 </div>
                 <h3 className="text-3xl font-black tracking-tighter mb-2">Up to 100Mbps</h3>
                 <p className="text-slate-400 font-bold uppercase text-xs tracking-widest">Symmetric Upload & Download</p>
            </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section id="packages" className="bg-slate-50 py-24 px-8">
        <div className="max-w-7xl mx-auto text-center mb-16 space-y-4">
            <h2 className="text-4xl md:text-5xl font-black tracking-tighter">Simple, Transparent Pricing</h2>
            <p className="text-slate-500">Choose the plan that fits your digital lifestyle.</p>
        </div>
        <div className="max-w-7xl mx-auto grid md:grid-cols-3 gap-8">
            {allPackages.filter(p => p.type === 'pppoe').slice(0, 3).map((pkg) => (
                <div key={pkg.id} className="bg-white p-8 rounded-[2rem] border border-slate-100 shadow-xl hover:scale-105 transition-transform duration-500 flex flex-col">
                    <div className="mb-8">
                        <Badge className="bg-blue-50 text-blue-600 border-none mb-4 uppercase font-black tracking-tighter">{pkg.name}</Badge>
                        <div className="flex items-baseline gap-1">
                            <span className="text-lg font-bold text-slate-400">Ksh</span>
                            <span className="text-5xl font-black tracking-tighter">{Math.round(Number(pkg.price))}</span>
                            <span className="text-slate-400 font-bold">/mo</span>
                        </div>
                    </div>
                    <ul className="space-y-4 mb-8 flex-1">
                        <li className="flex items-center gap-3 text-sm font-medium">
                            <div className="w-5 h-5 bg-green-100 text-green-600 rounded-full flex items-center justify-center">
                                <ChevronRight size={14} />
                            </div>
                            {pkg.bandwidthLimit} Speed
                        </li>
                        <li className="flex items-center gap-3 text-sm font-medium">
                            <div className="w-5 h-5 bg-green-100 text-green-600 rounded-full flex items-center justify-center">
                                <ChevronRight size={14} />
                            </div>
                            Truly Unlimited Data
                        </li>
                        <li className="flex items-center gap-3 text-sm font-medium">
                            <div className="w-5 h-5 bg-green-100 text-green-600 rounded-full flex items-center justify-center">
                                <ChevronRight size={14} />
                            </div>
                            24/7 Support
                        </li>
                    </ul>
                    <Button className="w-full bg-slate-900 hover:bg-black text-white h-12 rounded-xl font-bold">Connect Me</Button>
                </div>
            ))}
        </div>
      </section>

      {/* Features Grid */}
      <section id="features" className="px-8 py-24 max-w-7xl mx-auto grid md:grid-cols-3 gap-12 text-center">
        <div className="space-y-4">
            <div className="mx-auto w-14 h-14 bg-blue-100 text-blue-600 rounded-2xl flex items-center justify-center">
                <Rocket size={28} />
            </div>
            <h4 className="text-xl font-black">Zero Lag</h4>
            <p className="text-sm text-slate-500">Low-latency fiber optic backhaul perfect for gaming and HD streaming.</p>
        </div>
        <div className="space-y-4">
            <div className="mx-auto w-14 h-14 bg-green-100 text-green-600 rounded-2xl flex items-center justify-center">
                <CreditCard size={28} />
            </div>
            <h4 className="text-xl font-black">Instant Top-Up</h4>
            <p className="text-sm text-slate-500">Renew your subscription instantly via M-Pesa with our automated STK push.</p>
        </div>
        <div className="space-y-4">
            <div className="mx-auto w-14 h-14 bg-orange-100 text-orange-600 rounded-2xl flex items-center justify-center">
                <ShieldCheck size={28} />
            </div>
            <h4 className="text-xl font-black">Secure Network</h4>
            <p className="text-sm text-slate-500">Enterprise-grade firewall protection keeping your home devices safe.</p>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-slate-900 text-white py-16 px-8">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-8 border-b border-white/10 pb-12 mb-8">
            <div className="flex items-center gap-2 font-black text-2xl tracking-tighter">
                <Wifi size={28} className="text-blue-500" />
                <span>STARLINK NET</span>
            </div>
            <div className="flex gap-8 text-xs font-bold text-slate-400 uppercase tracking-widest">
                <a href="#">Privacy Policy</a>
                <a href="#">Terms of Service</a>
                <a href="#">Fair Usage Policy</a>
            </div>
            <div className="flex gap-4">
                <Button variant="outline" className="border-white/10 hover:bg-white/10 text-white gap-2 rounded-xl">
                    <Phone size={14} />
                    0769345599
                </Button>
            </div>
        </div>
        <div className="max-w-7xl mx-auto text-center text-[10px] font-bold text-slate-500 uppercase tracking-widest">
            © 2026 Starlink Net ISP Solutions. All rights reserved.
        </div>
      </footer>
    </div>
  );
}
