"use client";

import React, { useState, useRef } from "react";
import { Upload, Download, FolderArchive, Loader2 } from "lucide-react";
import { mergeZipFiles } from "../../../../hook/archive/archive-utils";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export default function MergeZipsPage() {
  const inputRef = useRef<HTMLInputElement>(null);
  const [files, setFiles] = useState<File[]>([]);
  const [busy, setBusy] = useState(false);

  const handleMerge = async () => {
    if (files.length < 2) return;
    setBusy(true);
    try {
      const merged = await mergeZipFiles(files, 6, "rename");
      const url = URL.createObjectURL(merged);
      const a = document.createElement("a");
      a.href = url;
      a.download = merged.name;
      a.click();
      URL.revokeObjectURL(url);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-screen bg-background text-foreground py-10 px-4 max-w-3xl mx-auto space-y-6">
      <div className="text-center space-y-2">
        <Badge variant="secondary"><FolderArchive className="w-3.5 h-3.5 mr-1.5 text-primary" />100% Client-Side</Badge>
        <h1 className="text-3xl font-bold">Merge ZIP Archives</h1>
        <p className="text-muted-foreground text-sm">Combine 2 or more ZIP files into a single archive.</p>
      </div>

      <Card onClick={() => inputRef.current?.click()} className="cursor-pointer border-2 border-dashed">
        <CardContent className="p-10 text-center space-y-2">
          <input ref={inputRef} type="file" accept=".zip" multiple className="hidden" onChange={(e) => setFiles(Array.from(e.target.files ?? []))} />
          <Upload className="w-8 h-8 mx-auto text-primary" />
          <p className="font-medium">{files.length ? `${files.length} ZIP(s) selected` : "Select ZIP files to merge"}</p>
        </CardContent>
      </Card>

      {files.length >= 2 && (
        <Button onClick={handleMerge} disabled={busy} className="w-full">
          {busy ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Download className="w-4 h-4 mr-2" />}
          Merge & Download ZIP
        </Button>
      )}
    </div>
  );
}
