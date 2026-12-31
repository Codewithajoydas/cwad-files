"use client";

import React, { useState, useRef } from "react";
import { Upload, Download, FolderArchive, Trash2, Loader2 } from "lucide-react";
import { createZipFromFiles } from "../../../../hook/archive/archive-utils";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Badge } from "@/components/ui/badge";

export default function CreateZipPage() {
  const inputRef = useRef<HTMLInputElement>(null);
  const [files, setFiles] = useState<File[]>([]);
  const [zipName, setZipName] = useState("archive");
  const [level, setLevel] = useState(6);
  const [busy, setBusy] = useState(false);

  const handleCreate = async () => {
    if (!files.length) return;
    setBusy(true);
    try {
      const zipFile = await createZipFromFiles(files, level, zipName);
      const url = URL.createObjectURL(zipFile);
      const a = document.createElement("a");
      a.href = url;
      a.download = zipFile.name;
      a.click();
      URL.revokeObjectURL(url);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-screen bg-background text-foreground py-10 px-4 max-w-4xl mx-auto space-y-6">
      <div className="text-center space-y-2">
        <Badge variant="secondary" className="gap-1.5">
          <FolderArchive className="w-3.5 h-3.5 text-primary" />
          100% Client-Side
        </Badge>
        <h1 className="text-3xl font-bold">Create ZIP Archive</h1>
        <p className="text-muted-foreground text-sm">
          Bundle multiple files into a single compressed ZIP file.
        </p>
      </div>

      <Card
        onClick={() => inputRef.current?.click()}
        className="cursor-pointer border-2 border-dashed hover:border-primary/50"
      >
        <CardContent className="p-10 text-center space-y-2">
          <input
            ref={inputRef}
            type="file"
            multiple
            className="hidden"
            onChange={(e) =>
              setFiles((p) => [...p, ...Array.from(e.target.files ?? [])])
            }
          />
          <Upload className="w-8 h-8 mx-auto text-primary" />
          <p className="font-medium">Click to add files to ZIP</p>
        </CardContent>
      </Card>

      {files.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Files ({files.length})</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2 max-h-60 overflow-auto">
              {files.map((f, i) => (
                <div
                  key={`${f.name}-${i}`}
                  className="flex items-center justify-between border rounded-md px-3 py-2 text-sm"
                >
                  <span className="truncate">{f.name}</span>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() =>
                      setFiles((p) => p.filter((_, idx) => idx !== i))
                    }
                  >
                    <Trash2 className="w-4 h-4 text-destructive" />
                  </Button>
                </div>
              ))}
            </div>
            <div className="grid sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label>Archive Name</Label>
                <Input
                  value={zipName}
                  onChange={(e) => setZipName(e.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <Label>Compression Level ({level})</Label>
                <Slider
                  min={0}
                  max={9}
                  step={1}
                  value={[level]}
                  onValueChange={(value) => {
                    const nextVal = Array.isArray(value) ? value[0] : value;
                    setLevel(nextVal);
                  }}
                />
              </div>
            </div>
            <Button onClick={handleCreate} disabled={busy} className="w-full">
              {busy ? (
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              ) : (
                <Download className="w-4 h-4 mr-2" />
              )}
              Create & Download ZIP
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}