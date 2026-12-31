"use client";

import React, { useState, useRef } from "react";
import { Upload, Download, FolderArchive, FileText } from "lucide-react";
import { inspectZip, extractZipEntry, type ArchiveEntry } from "../../../../hook/archive/archive-utils";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export default function ExtractArchivePage() {
  const inputRef = useRef<HTMLInputElement>(null);
  const [archive, setArchive] = useState<File | null>(null);
  const [entries, setEntries] = useState<ArchiveEntry[]>([]);

  const handleSelect = async (file?: File) => {
    if (!file) return;
    setArchive(file);
    const list = await inspectZip(file);
    setEntries(list.filter((e) => !e.isDir));
  };

  const downloadEntry = async (name: string) => {
    if (!archive) return;
    const blob = await extractZipEntry(archive, name);
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = name.split("/").pop() || name;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-screen bg-background text-foreground py-10 px-4 max-w-4xl mx-auto space-y-6">
      <div className="text-center space-y-2">
        <Badge variant="secondary" className="gap-1.5"><FolderArchive className="w-3.5 h-3.5 text-primary" />100% Client-Side</Badge>
        <h1 className="text-3xl font-bold">Extract Archive</h1>
        <p className="text-muted-foreground text-sm">Browse and download individual files from a ZIP archive.</p>
      </div>

      <Card onClick={() => inputRef.current?.click()} className="cursor-pointer border-2 border-dashed hover:border-primary/50">
        <CardContent className="p-10 text-center space-y-2">
          <input ref={inputRef} type="file" accept=".zip" className="hidden" onChange={(e) => handleSelect(e.target.files?.[0])} />
          <Upload className="w-8 h-8 mx-auto text-primary" />
          <p className="font-medium">{archive ? archive.name : "Select a ZIP file to extract"}</p>
        </CardContent>
      </Card>

      {entries.length > 0 && (
        <Card>
          <CardHeader><CardTitle className="text-base">Contents ({entries.length} files)</CardTitle></CardHeader>
          <CardContent className="space-y-2">
            {entries.map((entry) => (
              <div key={entry.name} className="flex items-center justify-between border rounded-md px-3 py-2 text-sm">
                <div className="flex items-center gap-2 min-w-0">
                  <FileText className="w-4 h-4 text-primary shrink-0" />
                  <span className="truncate">{entry.name}</span>
                </div>
                <Button size="sm" variant="outline" onClick={() => downloadEntry(entry.name)}>
                  <Download className="w-3.5 h-3.5 mr-1" />Download
                </Button>
              </div>
            ))}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
