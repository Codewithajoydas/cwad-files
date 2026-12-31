"use client";

import React, { useState, useRef } from "react";
import {
  Upload,
  Download,
  FolderArchive,
  Trash2,
  Loader2,
  Plus,
  FileText,
  SlidersHorizontal,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";

import {
  createTarOrGz,
  type TarOutputFormat,
} from "../../../../hook/archive/create-tar";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

function formatBytes(bytes: number): string {
  if (bytes === 0) return "0 Bytes";
  const k = 1024;
  const sizes = ["Bytes", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(2))} ${sizes[i]}`;
}

export default function CreateTarPage() {
  const inputRef = useRef<HTMLInputElement>(null);

  const [files, setFiles] = useState<File[]>([]);
  const [format, setFormat] = useState<TarOutputFormat>("tar.gz");
  const [archiveName, setArchiveName] = useState<string>("archive");
  const [outputFile, setOutputFile] = useState<File | null>(null);

  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [isBuilding, setIsBuilding] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const addFiles = (list: FileList | null) => {
    if (!list || list.length === 0) return;
    setError(null);
    setOutputFile(null);
    setFiles((prev) => [...prev, ...Array.from(list)]);
    if (inputRef.current) inputRef.current.value = "";
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    addFiles(e.dataTransfer.files);
  };

  const removeFile = (index: number) => {
    setFiles((prev) => prev.filter((_, idx) => idx !== index));
    setOutputFile(null);
  };

  const handleReset = () => {
    setFiles([]);
    setOutputFile(null);
    setError(null);
    if (inputRef.current) inputRef.current.value = "";
  };

  const handleBuild = async () => {
    if (files.length === 0) return;
    setIsBuilding(true);
    setError(null);

    try {
      const result = await createTarOrGz(files, format, archiveName);
      setOutputFile(result);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to create archive."
      );
    } finally {
      setIsBuilding(false);
    }
  };

  const handleDownload = () => {
    if (!outputFile) return;
    const url = URL.createObjectURL(outputFile);
    const a = document.createElement("a");
    a.href = url;
    a.download = outputFile.name;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const totalSize = files.reduce((sum, f) => sum + f.size, 0);

  return (
    <div className="min-h-screen bg-background text-foreground py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto space-y-8">
        {/* Header */}
        <div className="text-center space-y-3">
          <Badge variant="secondary" className="gap-1.5 px-3 py-1">
            <FolderArchive className="w-3.5 h-3.5 text-primary" />
            100% Client-Side • Native GZip Stream
          </Badge>
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight">
            Create TAR / GZ
          </h1>
          <p className="text-muted-foreground max-w-xl mx-auto text-sm sm:text-base">
            Package files into Linux-friendly TAR, TAR.GZ, or GZ archives
            directly in your browser.
          </p>
        </div>

        {/* Hidden file input */}
        <input
          ref={inputRef}
          type="file"
          multiple
          className="hidden"
          onChange={(e) => addFiles(e.target.files)}
        />

        {/* Upload Zone */}
        {files.length === 0 ? (
          <Card
            onClick={() => inputRef.current?.click()}
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={handleDrop}
            className={`cursor-pointer border-2 border-dashed transition-colors ${
              isDragging
                ? "border-primary bg-primary/5"
                : "border-muted-foreground/25 hover:border-primary/50 hover:bg-muted/40"
            }`}
          >
            <CardContent className="p-12 sm:p-16 text-center">
              <div className="flex flex-col items-center gap-4">
                <div className="w-14 h-14 rounded-xl bg-muted flex items-center justify-center">
                  <Upload className="w-7 h-7 text-primary" />
                </div>
                <div className="space-y-1">
                  <p className="text-lg font-medium">
                    Drop files here, or click to browse
                  </p>
                  <p className="text-sm text-muted-foreground">
                    Supports any file type • Multiple files allowed
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Options Panel */}
            <Card className="h-fit">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
                <CardTitle className="text-base font-semibold flex items-center gap-2">
                  <SlidersHorizontal className="w-4 h-4 text-primary" />
                  Archive Options
                </CardTitle>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleReset}
                  className="h-8 px-2 text-muted-foreground hover:text-destructive"
                >
                  <Trash2 className="w-3.5 h-3.5 mr-1" />
                  Clear All
                </Button>
              </CardHeader>

              <CardContent className="space-y-5">
                <div className="space-y-2">
                  <Label htmlFor="tar-format">Output Format</Label>
                  <Select
                    value={format}
                    onValueChange={(v) => {
                      setFormat(v as TarOutputFormat);
                      setOutputFile(null);
                    }}
                  >
                    <SelectTrigger id="tar-format" className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="tar.gz">
                        TAR.GZ (Compressed — Recommended)
                      </SelectItem>
                      <SelectItem value="tar">
                        TAR (Uncompressed bundle)
                      </SelectItem>
                      <SelectItem value="gz">
                        GZ (Single-file GZip)
                      </SelectItem>
                    </SelectContent>
                  </Select>
                  {format === "gz" && files.length > 1 && (
                    <p className="text-[11px] text-muted-foreground">
                      GZip handles one stream, so multiple files will be wrapped
                      as <strong>.tar.gz</strong>.
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="archive-name">Archive Name</Label>
                  <Input
                    id="archive-name"
                    value={archiveName}
                    onChange={(e) => setArchiveName(e.target.value)}
                    placeholder="archive"
                  />
                </div>

                <div className="rounded-lg bg-muted/50 p-3 text-xs space-y-1">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Files queued</span>
                    <span className="font-mono font-medium">{files.length}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Total input size</span>
                    <span className="font-mono font-medium">
                      {formatBytes(totalSize)}
                    </span>
                  </div>
                </div>

                {error && (
                  <Alert variant="destructive">
                    <AlertCircle className="h-4 w-4" />
                    <AlertDescription className="text-xs">
                      {error}
                    </AlertDescription>
                  </Alert>
                )}

                <div className="space-y-2.5 pt-1">
                  <Button
                    onClick={handleBuild}
                    disabled={isBuilding}
                    className="w-full"
                  >
                    {isBuilding ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        Building Archive...
                      </>
                    ) : (
                      `Create .${format.toUpperCase()}`
                    )}
                  </Button>

                  {outputFile && (
                    <Button
                      variant="outline"
                      onClick={handleDownload}
                      className="w-full"
                    >
                      <Download className="w-4 h-4 mr-2" />
                      Download {outputFile.name}
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* File Queue & Output Panel */}
            <div className="lg:col-span-2 space-y-4">
              {outputFile && (
                <Card className="border-emerald-500/30 bg-emerald-500/5">
                  <CardContent className="p-4 flex flex-wrap items-center justify-between gap-4">
                    <div className="flex items-center gap-3 min-w-0">
                      <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0" />
                      <div className="min-w-0">
                        <p className="text-sm font-medium truncate">
                          {outputFile.name}
                        </p>
                        <p className="text-xs text-muted-foreground font-mono">
                          {formatBytes(outputFile.size)} • {files.length} file
                          {files.length === 1 ? "" : "s"}
                        </p>
                      </div>
                    </div>
                    <Button size="sm" onClick={handleDownload}>
                      <Download className="w-4 h-4 mr-1.5" />
                      Download
                    </Button>
                  </CardContent>
                </Card>
              )}

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
                  <CardTitle className="text-sm font-medium text-muted-foreground">
                    Files to Include
                  </CardTitle>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => inputRef.current?.click()}
                  >
                    <Plus className="w-3.5 h-3.5 mr-1.5" />
                    Add Files
                  </Button>
                </CardHeader>

                <CardContent
                  className={`space-y-2 max-h-105 overflow-auto ${
                    isDragging ? "bg-primary/5 rounded-b-xl" : ""
                  }`}
                  onDragOver={(e) => {
                    e.preventDefault();
                    setIsDragging(true);
                  }}
                  onDragLeave={() => setIsDragging(false)}
                  onDrop={handleDrop}
                >
                  {files.map((file, idx) => (
                    <div
                      key={`${file.name}-${idx}`}
                      className="flex items-center justify-between gap-3 rounded-lg border bg-card px-3 py-2 text-sm"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <FileText className="w-4 h-4 text-primary shrink-0" />
                        <span className="truncate">{file.name}</span>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <span className="text-xs text-muted-foreground font-mono">
                          {formatBytes(file.size)}
                        </span>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-7 w-7 text-muted-foreground hover:text-destructive"
                          onClick={() => removeFile(idx)}
                          title="Remove"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}