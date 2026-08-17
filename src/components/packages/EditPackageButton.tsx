"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Edit } from "lucide-react";
import { updatePackage } from "@/app/actions/packages";
import { toast } from "sonner";

interface EditPackageButtonProps {
  pkg: {
    id: number;
    name: string;
    type: "pppoe" | "hotspot";
    bandwidthLimit: string;
    price: string;
  };
}

export function EditPackageButton({ pkg }: EditPackageButtonProps) {
  const [open, setOpen] = useState(false);

  async function handleSubmit(formData: FormData) {
    const result = await updatePackage(pkg.id, formData);
    if (result.success) {
      toast.success("Package updated!");
      setOpen(false);
    } else {
      toast.error(result.error || "Failed to update package");
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="ghost" size="sm">
          <Edit size={14} className="mr-2" />
          Edit
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Edit Internet Package</DialogTitle>
        </DialogHeader>
        <form action={handleSubmit} className="space-y-4 pt-4">
          <div className="grid gap-2">
            <Label htmlFor="name">Package Name</Label>
            <Input id="name" name="name" defaultValue={pkg.name} required />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="type">Connection Type</Label>
            <Select name="type" defaultValue={pkg.type} required>
              <SelectTrigger>
                <SelectValue placeholder="Select type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="pppoe">PPPoE</SelectItem>
                <SelectItem value="hotspot">Hotspot</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="grid gap-2">
            <Label htmlFor="bandwidthLimit">Bandwidth Limit (Rx/Tx)</Label>
            <Input id="bandwidthLimit" name="bandwidthLimit" defaultValue={pkg.bandwidthLimit} required />
          </div>
          <div className="grid grid-cols-2 gap-4 border-t pt-4">
              <div className="grid gap-2">
                  <Label htmlFor="burstLimit" className="text-blue-600 font-bold">Speed Burst</Label>
                  <Input id="burstLimit" name="burstLimit" placeholder="10M/10M" />
              </div>
              <div className="grid gap-2">
                  <Label htmlFor="burstTime">Time (sec)</Label>
                  <Input id="burstTime" name="burstTime" placeholder="30" type="number" />
              </div>
          </div>
          <div className="grid gap-2">
            <Label htmlFor="price">Price (Ksh)</Label>
            <Input id="price" name="price" type="number" step="0.01" defaultValue={pkg.price} required />
          </div>

          <Button type="submit" className="w-full">Update Package</Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
