"use client";

import React, { useState, useRef } from "react";
import {
  Upload,
  Download,
  FileText,
  Loader2,
  Trash2,
  ArrowUp,
  ArrowDown,
  Plus,
  CheckCircle2,
  AlertCircle,
  Merge,
} from "lucide-react";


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
import mergePdf from "../../../../hook/pdf/merge-pdf";

interface PdfQueueItem {
  id: string;
  file: File;
}

function formatBytes(bytes: number): string {
  if (bytes === 0) return "0 Bytes";
  const k = 1024;
  const sizes = ["Bytes", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(2))} ${sizes[i]}`;
}

export default function MergePdfPage() {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [items, setItems] = useState<PdfQueueItem[]>([]);
  const [outputName, setOutputName] = useState<string>("merged-document.pdf");
  const [mergedFile, setMergedFile] = useState<File | null>(null);
  const [totalPages, setTotalPages] = useState<number | null>(null);

  const [progress, setProgress] = useState<number>(0);
  const [isMerging, setIsMerging] = useState<boolean>(false);
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const addFiles = (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;

    const validPdfs: PdfQueueItem[] = [];
    let skipped = 0;

    Array.from(fileList).forEach((file) => {
      if (
        file.type === "application/pdf" ||
        file.name.toLowerCase().endsWith(".pdf")
      ) {
        validPdfs.push({
          id: `${file.name}-${file.size}-${Date.now()}-${Math.random()}`,
          file,
        });
      } else {
        skipped++;
      }
    });

    if (skipped > 0) {
      setError(`Skipped ${skipped} non-PDF file(s). Only PDF files are supported.`);
    } else {
      setError(null);
    }

    if (validPdfs.length > 0) {
      setItems((prev) => [...prev, ...validPdfs]);
      setMergedFile(null);
      setTotalPages(null);
    }

    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    addFiles(e.dataTransfer.files);
  };

  const moveItem = (index: number, direction: "up" | "down") => {
    const targetIndex = direction === "up" ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= items.length) return;

    setItems((prev) => {
      const next = [...prev];
      const temp = next[index];
      next[index] = next[targetIndex];
      next[targetIndex] = temp;
      return next;
    });
    setMergedFile(null);
  };

  const removeItem = (id: string) => {
    setItems((prev) => prev.filter((item) => item.id !== id));
    setMergedFile(null);
    setTotalPages(null);
  };

  const handleReset = () => {
    setItems([]);
    setMergedFile(null);
    setTotalPages(null);
    setProgress(0);
    setError(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleMerge = async () => {
    if (items.length < 2) {
      setError("Please add at least 2 PDF files to merge.");
      return;
    }

    setIsMerging(true);
    setError(null);
    setProgress(0);

    try {
      const result = await mergePdf({
        files: items.map((item) => item.file),
        outputFileName: outputName.trim() || "merged-document.pdf",
        onProgress: setProgress,
      });

      setMergedFile(result.file);
      setTotalPages(result.pageCount);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to merge PDFs.");
    } finally {
      setIsMerging(false);
    }
  };

  const handleDownload = () => {
    if (!mergedFile) return;
    const url = URL.createObjectURL(mergedFile);
    const link = document.createElement("a");
    link.href = url;
    link.download = mergedFile.name;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const totalInputSize = items.reduce((acc, item) => acc + item.file.size, 0);

  return (
    <div className="min-h-screen bg-background text-foreground py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto space-y-8">
        {/* Header */}
        <div className="text-center space-y-3">
          <Badge variant="secondary" className="gap-1.5 px-3 py-1">
            <Merge className="w-3.5 h-3.5 text-primary" />
            100% Client-Side • Private PDF Merging
          </Badge>
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight">
            Merge PDF
          </h1>
          <p className="text-muted-foreground max-w-xl mx-auto text-sm sm:text-base">
            Combine multiple PDF files into a single document in any order,
            directly in your browser.
          </p>
        </div>

        {/* Hidden shared file input */}
        <input
          ref={fileInputRef}
          type="file"
          accept="application/pdf,.pdf"
          multiple
          className="hidden"
          onChange={(e) => addFiles(e.target.files)}
        />

        {/* Upload Zone */}
        {items.length === 0 ? (
          <Card
            onClick={() => fileInputRef.current?.click()}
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
                    Drop your PDFs here, or click to browse
                  </p>
                  <p className="text-sm text-muted-foreground">
                    Select 2 or more PDF files to combine
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Settings Panel */}
            <Card className="h-fit">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
                <CardTitle className="text-base font-semibold">
                  Merge Settings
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
                  <Label htmlFor="output-name">Output Filename</Label>
                  <Input
                    id="output-name"
                    value={outputName}
                    onChange={(e) => setOutputName(e.target.value)}
                    placeholder="merged-document.pdf"
                  />
                </div>

                <div className="rounded-lg bg-muted/50 p-3 text-xs space-y-1">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Files queued</span>
                    <span className="font-mono font-medium">{items.length}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Total size</span>
                    <span className="font-mono font-medium">
                      {formatBytes(totalInputSize)}
                    </span>
                  </div>
                </div>

                {isMerging && (
                  <div className="space-y-1.5">
                    <div className="flex justify-between text-xs text-muted-foreground">
                      <span>Merging PDFs...</span>
                      <span className="font-mono">{progress}%</span>
                    </div>
                    <div className="h-2 w-full rounded-full bg-muted overflow-hidden">
                      <div
                        className="h-full bg-primary transition-all duration-200"
                        style={{ width: `${progress}%` }}
                      />
                    </div>
                  </div>
                )}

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
                    onClick={handleMerge}
                    disabled={isMerging || items.length < 2}
                    className="w-full"
                  >
                    {isMerging ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        Merging...
                      </>
                    ) : (
                      `Merge ${items.length} PDF${items.length === 1 ? "" : "s"}`
                    )}
                  </Button>

                  {mergedFile && (
                    <Button
                      variant="outline"
                      onClick={handleDownload}
                      className="w-full"
                    >
                      <Download className="w-4 h-4 mr-2" />
                      Download Merged PDF
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* File Queue Panel */}
            <div className="lg:col-span-2 space-y-4">
              {mergedFile && (
                <Card className="border-emerald-500/30 bg-emerald-500/5">
                  <CardContent className="p-4 flex flex-wrap items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0" />
                      <div>
                        <p className="text-sm font-medium">{mergedFile.name}</p>
                        <p className="text-xs text-muted-foreground">
                          {formatBytes(mergedFile.size)}
                          {totalPages !== null ? ` • ${totalPages} pages` : ""}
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
                    Files Order (top to bottom)
                  </CardTitle>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => fileInputRef.current?.click()}
                  >
                    <Plus className="w-3.5 h-3.5 mr-1.5" />
                    Add More PDFs
                  </Button>
                </CardHeader>

                <CardContent
                  className={`space-y-2 transition-colors ${
                    isDragging ? "bg-primary/5 rounded-b-xl" : ""
                  }`}
                  onDragOver={(e) => {
                    e.preventDefault();
                    setIsDragging(true);
                  }}
                  onDragLeave={() => setIsDragging(false)}
                  onDrop={handleDrop}
                >
                  {items.map((item, index) => (
                    <div
                      key={item.id}
                      className="flex items-center gap-3 rounded-lg border bg-card p-3"
                    >
                      <Badge
                        variant="secondary"
                        className="w-7 h-7 flex items-center justify-center rounded-md p-0 font-mono text-xs shrink-0"
                      >
                        {index + 1}
                      </Badge>

                      <FileText className="w-5 h-5 text-primary shrink-0" />

                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-medium truncate">
                          {item.file.name}
                        </p>
                        <p className="text-xs text-muted-foreground font-mono">
                          {formatBytes(item.file.size)}
                        </p>
                      </div>

                      <div className="flex items-center gap-1 shrink-0">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8"
                          disabled={index === 0}
                          onClick={() => moveItem(index, "up")}
                          title="Move up"
                        >
                          <ArrowUp className="w-4 h-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8"
                          disabled={index === items.length - 1}
                          onClick={() => moveItem(index, "down")}
                          title="Move down"
                        >
                          <ArrowDown className="w-4 h-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8 text-muted-foreground hover:text-destructive"
                          onClick={() => removeItem(item.id)}
                          title="Remove"
                        >
                          <Trash2 className="w-4 h-4" />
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