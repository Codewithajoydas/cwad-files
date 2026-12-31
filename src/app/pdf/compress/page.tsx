"use client";

import React, { useState, useRef } from "react";
import {
  Upload,
  Download,
  FileText,
  Loader2,
  Trash2,
  SlidersHorizontal,
  ArrowRight,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";



import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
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
import compressPdf, { CompressionLevel } from "../../../../hook/pdf/compress-pdf";

function formatBytes(bytes: number): string {
  if (bytes === 0) return "0 Bytes";
  const k = 1024;
  const sizes = ["Bytes", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(2))} ${sizes[i]}`;
}

const LEVEL_INFO: Record<
  CompressionLevel,
  { title: string; desc: string }
> = {
  low: {
    title: "Low (Lossless)",
    desc: "Strips metadata & optimizes streams. Keeps text selectable.",
  },
  medium: {
    title: "Medium (Recommended)",
    desc: "Balanced size reduction and readability for sharing.",
  },
  high: {
    title: "High (Smallest Size)",
    desc: "Aggressive compression ideal for email and portal uploads.",
  },
};

export default function CompressPdfPage() {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [originalFile, setOriginalFile] = useState<File | null>(null);
  const [compressedFile, setCompressedFile] = useState<File | null>(null);
  const [pageCount, setPageCount] = useState<number | null>(null);
  const [level, setLevel] = useState<CompressionLevel>("medium");

  const [progress, setProgress] = useState<number>(0);
  const [isCompressing, setIsCompressing] = useState<boolean>(false);
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const handleFileSelect = (file: File | undefined) => {
    if (!file) return;
    if (
      file.type !== "application/pdf" &&
      !file.name.toLowerCase().endsWith(".pdf")
    ) {
      setError("Please select a valid PDF file.");
      return;
    }

    setError(null);
    setOriginalFile(file);
    setCompressedFile(null);
    setPageCount(null);
    setProgress(0);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    handleFileSelect(e.dataTransfer.files?.[0]);
  };

  const handleCompress = async () => {
    if (!originalFile) return;

    setIsCompressing(true);
    setError(null);
    setProgress(0);

    try {
      const result = await compressPdf({
        file: originalFile,
        level,
        onProgress: setProgress,
      });

      setCompressedFile(result.file);
      setPageCount(result.pageCount);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to compress PDF."
      );
    } finally {
      setIsCompressing(false);
    }
  };

  const handleDownload = () => {
    if (!compressedFile) return;
    const url = URL.createObjectURL(compressedFile);
    const link = document.createElement("a");
    link.href = url;
    link.download = compressedFile.name;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleReset = () => {
    setOriginalFile(null);
    setCompressedFile(null);
    setPageCount(null);
    setProgress(0);
    setError(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const savingsPercent =
    originalFile && compressedFile
      ? Math.round(
          ((originalFile.size - compressedFile.size) / originalFile.size) * 100
        )
      : 0;

  return (
    <div className="min-h-screen bg-background text-foreground py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto space-y-8">
        {/* Header */}
        <div className="text-center space-y-3">
          <Badge variant="secondary" className="gap-1.5 px-3 py-1">
            <FileText className="w-3.5 h-3.5 text-primary" />
            100% Client-Side • Private PDF Processing
          </Badge>
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight">
            Compress PDF
          </h1>
          <p className="text-muted-foreground max-w-xl mx-auto text-sm sm:text-base">
            Shrink PDF file size directly in your browser for easier emailing,
            sharing, and uploading.
          </p>
        </div>

        {/* Upload Zone */}
        {!originalFile ? (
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
              <input
                ref={fileInputRef}
                type="file"
                accept="application/pdf,.pdf"
                className="hidden"
                onChange={(e) => handleFileSelect(e.target.files?.[0])}
              />
              <div className="flex flex-col items-center gap-4">
                <div className="w-14 h-14 rounded-xl bg-muted flex items-center justify-center">
                  <Upload className="w-7 h-7 text-primary" />
                </div>
                <div className="space-y-1">
                  <p className="text-lg font-medium">
                    Drop your PDF here, or click to browse
                  </p>
                  <p className="text-sm text-muted-foreground">
                    Supports PDF documents up to 100 MB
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
                <CardTitle className="text-base font-semibold flex items-center gap-2">
                  <SlidersHorizontal className="w-4 h-4 text-primary" />
                  Compression Level
                </CardTitle>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleReset}
                  className="h-8 px-2 text-muted-foreground hover:text-destructive"
                >
                  <Trash2 className="w-3.5 h-3.5 mr-1" />
                  Reset
                </Button>
              </CardHeader>

              <CardContent className="space-y-5">
                <div className="space-y-2">
                  <Label htmlFor="compression-level">Mode</Label>
                  <Select
                    value={level}
                    onValueChange={(val) => setLevel(val as CompressionLevel)}
                  >
                    <SelectTrigger id="compression-level" className="w-full">
                      <SelectValue placeholder="Select level" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="low">Low (Lossless)</SelectItem>
                      <SelectItem value="medium">
                        Medium (Recommended)
                      </SelectItem>
                      <SelectItem value="high">
                        High (Smallest Size)
                      </SelectItem>
                    </SelectContent>
                  </Select>
                  <p className="text-xs text-muted-foreground">
                    {LEVEL_INFO[level].desc}
                  </p>
                </div>

                {isCompressing && (
                  <div className="space-y-1.5">
                    <div className="flex justify-between text-xs text-muted-foreground">
                      <span>Processing pages...</span>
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
                    onClick={handleCompress}
                    disabled={isCompressing}
                    className="w-full"
                  >
                    {isCompressing ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        Compressing...
                      </>
                    ) : (
                      "Compress PDF"
                    )}
                  </Button>

                  {compressedFile && (
                    <Button
                      variant="outline"
                      onClick={handleDownload}
                      className="w-full"
                    >
                      <Download className="w-4 h-4 mr-2" />
                      Download Compressed PDF
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Results & File Info Panel */}
            <div className="lg:col-span-2 space-y-4">
              <Card>
                <CardContent className="p-4 flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <p className="text-xs text-muted-foreground">
                      Original Size
                    </p>
                    <p className="text-lg font-semibold font-mono">
                      {formatBytes(originalFile.size)}
                    </p>
                  </div>

                  <ArrowRight className="w-5 h-5 text-muted-foreground hidden sm:block" />

                  <div>
                    <p className="text-xs text-muted-foreground">
                      Compressed Size
                    </p>
                    <p className="text-lg font-semibold font-mono text-primary">
                      {compressedFile ? formatBytes(compressedFile.size) : "—"}
                    </p>
                  </div>

                  {compressedFile && (
                    <Badge variant="secondary" className="gap-1.5 py-1.5 px-3">
                      <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                      {savingsPercent > 0
                        ? `Saved ${savingsPercent}%`
                        : "Already optimal"}
                    </Badge>
                  )}
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-8 flex flex-col items-center justify-center text-center gap-4 min-h-[260px]">
                  <div className="w-16 h-16 rounded-2xl bg-muted flex items-center justify-center">
                    <FileText className="w-8 h-8 text-primary" />
                  </div>
                  <div className="space-y-1 max-w-md">
                    <p className="font-semibold truncate">{originalFile.name}</p>
                    <p className="text-sm text-muted-foreground">
                      {formatBytes(originalFile.size)}
                      {pageCount !== null ? ` • ${pageCount} pages` : ""}
                    </p>
                  </div>

                  {compressedFile ? (
                    <p className="text-sm text-emerald-600 dark:text-emerald-400 font-medium">
                      Ready: {compressedFile.name} (
                      {formatBytes(compressedFile.size)})
                    </p>
                  ) : (
                    <p className="text-xs text-muted-foreground">
                      Choose a compression level and click &ldquo;Compress
                      PDF&rdquo; to shrink this document.
                    </p>
                  )}
                </CardContent>
              </Card>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}