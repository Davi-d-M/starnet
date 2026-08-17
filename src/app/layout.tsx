import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/components/themes/theme-provider";
import { Sidebar } from "@/components/layout/Sidebar";
import { Toaster } from "@/components/ui/sonner";
import { PaymentAudioAlert } from "@/components/admin/PaymentAudioAlert";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "ISP Pro - Wi-Fi Management",
  description: "Advanced ISP Management for MikroTik & M-Pesa",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased selection:bg-blue-600/30`}
      >
         <ThemeProvider
            attribute="class"
            defaultTheme="dark"
            enableSystem={false}
            disableTransitionOnChange
          >
            <div className="flex min-h-screen bg-[#0f172a] text-slate-100">
              <Sidebar />
              <PaymentAudioAlert />
              <div className="flex-1 flex flex-col relative">
                {/* Banner */}
                <div className="h-10 bg-gradient-to-r from-orange-600/20 to-orange-500/20 border-b border-orange-500/20 flex items-center px-8 text-[11px] font-bold text-orange-400 gap-2 shrink-0">
                  <Clock size={14} className="animate-pulse" />
                  <span>YOUR VUNAFLOW SUBSCRIPTION EXPIRES IN 5 DAYS.</span>
                  <Button variant="link" className="text-[11px] text-white underline font-black p-0 h-auto ml-auto hover:text-blue-400 uppercase italic">Renew now</Button>
                </div>

                <main className="flex-1 overflow-y-auto scrollbar-hide">
                  {children}
                </main>
              </div>
            </div>
            <Toaster position="top-right" theme="dark" />
          </ThemeProvider>
      </body>
    </html>
  );
}
