"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { Wifi, Phone, Key, Loader2, ArrowRight } from "lucide-react";

export default function PortalLoginPage() {
  const [step, setStep] = useState(1); // 1: Phone, 2: OTP
  const [loading, setLoading] = useState(false);
  const [phone, setPhone] = useState("");
  const router = useRouter();

  const [otp, setOtp] = useState("");

  const handleSendOTP = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const res = await fetch("/api/auth/otp/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone, type: "PORTAL" }),
      });

      const data = await res.json();

      if (data.success) {
        toast.success("Login code sent!");
        setStep(2);
      } else {
        toast.error(data.error || "Phone number not recognized");
      }
    } catch (error) {
      toast.error("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOTP = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const res = await fetch("/api/auth/otp/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone, code: otp, type: "PORTAL" }),
      });

      const data = await res.json();

      if (data.success) {
        toast.success("Welcome to your portal");
        router.push("/portal");
      } else {
        toast.error(data.error || "Invalid code");
      }
    } catch (error) {
      toast.error("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-blue-50 p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <div className="mx-auto w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mb-4">
            <Wifi className="text-blue-600" size={24} />
          </div>
          <CardTitle className="text-2xl font-bold">Client Self-Service</CardTitle>
          <CardDescription>
            {step === 1 ? "Enter your phone number to access your account" : "Enter the 6-digit code we just sent you"}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {step === 1 ? (
            <form onSubmit={handleSendOTP} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="phone">Phone Number</Label>
                <div className="relative">
                  <Input
                    id="phone"
                    placeholder="2547XXXXXXXX"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    required
                    className="pl-9"
                  />
                  <Phone className="absolute left-3 top-3 text-muted-foreground" size={16} />
                </div>
              </div>
              <Button type="submit" className="w-full bg-blue-600 hover:bg-blue-700" disabled={loading}>
                {loading ? <Loader2 className="animate-spin mr-2" size={16} /> : "Send Login Code"}
                {!loading && <ArrowRight className="ml-2" size={16} />}
              </Button>
            </form>
          ) : (
            <form onSubmit={handleVerifyOTP} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="otp">Verification Code</Label>
                <div className="relative">
                  <Input
                    id="otp"
                    placeholder="123456"
                    maxLength={6}
                    required
                    className="text-center text-2xl tracking-[0.5em]"
                    value={otp}
                    onChange={(e) => setOtp(e.target.value)}
                  />
                </div>
              </div>
              <Button type="submit" className="w-full bg-blue-600 hover:bg-blue-700" disabled={loading}>
                {loading ? <Loader2 className="animate-spin mr-2" size={16} /> : "Verify & Login"}
              </Button>
              <Button variant="ghost" className="w-full text-xs" onClick={() => setStep(1)} disabled={loading}>
                Change phone number
              </Button>
            </form>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
