"use client";

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { FileText, Image as ImageIcon, Download, Upload, Trash2, Eye } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

interface DocumentVaultProps {
  user: {
    id: number;
    idCopyUrl?: string | null;
    contractUrl?: string | null;
    installPhotoUrl?: string | null;
  };
}

export function DocumentVault({ user }: DocumentVaultProps) {
  const docs = [
    { name: "ID Card Copy", key: "idCopyUrl", url: user.idCopyUrl, icon: FileText },
    { name: "Service Contract", key: "contractUrl", url: user.contractUrl, icon: FileText },
    { name: "Installation Photo", key: "installPhotoUrl", url: user.installPhotoUrl, icon: ImageIcon },
  ];

  return (
    <Card className="border-slate-200">
      <CardHeader>
        <CardTitle className="text-lg flex items-center gap-2">
            <FileText size={20} className="text-blue-600" />
            Document Vault
        </CardTitle>
        <CardDescription>KYC documents and installation records.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {docs.map((doc) => (
          <div key={doc.key} className="flex items-center justify-between p-4 bg-slate-50 rounded-xl border border-slate-100 group">
            <div className="flex items-center gap-3">
                <div className="p-2 bg-white rounded-lg border border-slate-200 shadow-sm">
                    <doc.icon size={18} className="text-slate-400" />
                </div>
                <div>
                    <p className="text-sm font-bold text-slate-700">{doc.name}</p>
                    {doc.url ? (
                        <p className="text-[10px] text-green-600 font-bold uppercase tracking-widest">Uploaded</p>
                    ) : (
                        <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Missing</p>
                    )}
                </div>
            </div>
            <div className="flex gap-2">
                {doc.url ? (
                    <>
                        <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                            <Eye size={16} />
                        </Button>
                        <Button variant="ghost" size="sm" className="h-8 w-8 p-0 text-red-500 hover:text-red-600">
                            <Trash2 size={16} />
                        </Button>
                    </>
                ) : (
                    <Button variant="outline" size="sm" className="h-8 text-[10px] font-bold uppercase gap-2 border-blue-200 text-blue-600 hover:bg-blue-50">
                        <Upload size={14} />
                        Upload
                    </Button>
                )}
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
