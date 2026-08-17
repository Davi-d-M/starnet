"use client";

import { Button } from "@/components/ui/button";
import { Download, Loader2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

interface ExportButtonProps {
  action: () => Promise<{ success: boolean; csv?: string; error?: string }>;
  filename: string;
}

export function ExportButton({ action, filename }: ExportButtonProps) {
  const [loading, setLoading] = useState(false);

  const handleExport = async () => {
    setLoading(true);
    try {
      const result = await action();
      if (result.success && result.csv) {
        const blob = new Blob([result.csv], { type: 'text/csv' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${filename}_${new Date().toISOString().split('T')[0]}.csv`;
        a.click();
        window.URL.revokeObjectURL(url);
        toast.success("Export successful!");
      } else {
        toast.error(result.error || "Export failed");
      }
    } catch (err) {
      toast.error("An error occurred during export");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Button variant="outline" size="sm" onClick={handleExport} disabled={loading} className="gap-2">
      {loading ? <Loader2 size={14} className="animate-spin" /> : <Download size={14} />}
      Export CSV
    </Button>
  );
}
