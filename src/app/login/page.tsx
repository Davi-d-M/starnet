"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { ShieldCheck, Lock, Smartphone, Loader2 } from "lucide-react";

import { verifyAdminCredentials } from "../actions/auth";

export default function LoginPage() {
  const [step, setStep] = useState(1); // 1: Credentials, 2: 2FA
  const [loading, setLoading] = useState(false);
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState("");
  const router = useRouter();

  const handleCredentialsSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);

    const formData = new FormData(e.currentTarget);

    try {
        const result = await verifyAdminCredentials(formData);

        if (result.success && result.needs2FA) {
            setPhone(result.phone);

            const otpRes = await fetch("/api/auth/otp/send", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ phone: result.phone, type: "2FA" }),
            });

            const data = await otpRes.json();
            if (data.success) {
                toast.success("Verification code sent to your phone");
                setStep(2);
            } else {
                toast.error(data.error || "Failed to send 2FA code");
            }
        } else {
            toast.error(result.error || "Invalid credentials");
        }
    } catch (err) {
        toast.error("An error occurred during login");
    } finally {
        setLoading(false);
    }
  };

  const handleOTPSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
        const res = await fetch("/api/auth/otp/verify", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ phone, code: otp, type: "2FA" }),
        });

        const data = await res.json();

        if (data.success) {
            toast.success("Login successful");
            router.push("/");
        } else {
            toast.error(data.error || "Invalid verification code");
        }
    } catch (error) {
        toast.error("Verification failed. Please try again.");
    } finally {
        setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <div className="mx-auto w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mb-4">
            <ShieldCheck className="text-primary" size={24} />
          </div>
          <CardTitle className="text-2xl font-bold">Admin Portal</CardTitle>
          <CardDescription>
            {step === 1 ? "Secure access to your ISP management" : `Verify it's you. Code sent to ${phone.replace(/(\d{3})\d{6}(\d{2})/, "$1******$2")}`}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {step === 1 ? (
            <form onSubmit={handleCredentialsSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="username">Username</Label>
                <div className="relative">
                    <Input id="username" name="username" placeholder="admin" required className="pl-9" />
                    <Smartphone className="absolute left-3 top-3 text-muted-foreground" size={16} />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="password">Password</Label>
                <div className="relative">
                    <Input id="password" name="password" type="password" required className="pl-9" />
                    <Lock className="absolute left-3 top-3 text-muted-foreground" size={16} />
                </div>
              </div>
              <Button type="submit" className="w-full" disabled={loading}>
                {loading ? <Loader2 className="animate-spin mr-2" size={16} /> : "Continue"}
              </Button>
            </form>
          ) : (
            <form onSubmit={handleOTPSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="otp">Verification Code</Label>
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
              <Button type="submit" className="w-full" disabled={loading}>
                {loading ? <Loader2 className="animate-spin mr-2" size={16} /> : "Verify & Login"}
              </Button>
              <Button variant="ghost" className="w-full text-xs" onClick={() => setStep(1)} disabled={loading}>
                Back to login
              </Button>
            </form>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
