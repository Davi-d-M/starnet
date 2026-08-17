"use client";

import { useEffect, useState, useRef } from "react";
import { toast } from "sonner";

export function PaymentAudioAlert() {
  const [lastPaymentId, setLastPaymentId] = useState<number | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    // Initialize audio
    audioRef.current = new Audio("https://assets.mixkit.co/active_storage/sfx/2017/2017-preview.mp3"); // Cha-ching sound

    const interval = setInterval(async () => {
      try {
        const res = await fetch("/api/payments/latest");
        const data = await res.json();

        if (data.id && lastPaymentId !== null && data.id > lastPaymentId) {
          // New payment!
          audioRef.current?.play();
          toast.success(`New Payment: Ksh ${data.amount} received!`, {
            description: `From ${data.phone}`,
            duration: 5000,
          });
        }

        if (data.id) setLastPaymentId(data.id);
      } catch (err) {
        console.error("Failed to poll payments");
      }
    }, 10000); // Poll every 10 seconds

    return () => clearInterval(interval);
  }, [lastPaymentId]);

  return null; // Hidden component
}
