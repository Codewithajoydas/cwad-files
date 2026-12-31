"use client";

import React, { useState, useRef } from "react";
import {
  Upload,
  Download,
  FileText,
  Loader2,
  Trash2,
  Scissors,
  CheckCircle2,
  AlertCircle,
  FolderArchive,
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import splitPdf, { getPdfPageCount, SplitMode } from "../../../../hook/pdf/split-pdf";

function formatBytes(bytes: number): string {
  if (bytes === 0) return "0 Bytes";
  const k = 1024;
  const sizes = ["Bytes", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(2))} ${sizes[i]}`;
}

export default function SplitPdfPage() {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [originalFile, setOriginalFile] = useState<File | null>(null);
  const [pageCount, setPageCount] = useState<number | null>(null);

  const [mode, setMode] = useState<SplitMode>("range");
  const [ranges, setRanges] = useState<string>("1-2");

  const [outputFile, setOutputFile] = useState<File | null>(null);
  const [extractedCount, setExtractedCount] = useState<number | null>(null);

  const [progress, setProgress] = useState<number>(0);
  const [isSplitting, setIsSplitting] = useState<boolean>(false);
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const handleFileSelect = async (file: File | undefined) => {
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
    setOutputFile(null);
    setExtractedCount(null);
    setProgress(0);

    try {
      const count = await getPdfPageCount(file);
      setPageCount(count);
      setRanges(count > 1 ? `1-${Math.min(2, count)}` : "1");
    } catch {
      setError("Could not read this PDF file. It may be corrupted or encrypted.");
      setPageCount(null);
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    handleFileSelect(e.dataTransfer.files?.[0]);
  };

  const handleSplit = async () => {
    if (!originalFile) return;

    setIsSplitting(true);
    setError(null);
    setProgress(0);

    try {
      const result = await splitPdf({
        file: originalFile,
        mode,
        ranges,
        onProgress: setProgress,
      });

      setOutputFile(result.file);
      setExtractedCount(result.extractedCount);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to split PDF.");
    } finally {
      setIsSplitting(false);
    }
  };

  const handleDownload = () => {
    if (!outputFile) return;
    const url = URL.createObjectURL(outputFile);
    const link = document.createElement("a");
    link.href = url;
    link.download = outputFile.name;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleReset = () => {
    setOriginalFile(null);
    setPageCount(null);
    setOutputFile(null);
    setExtractedCount(null);
    setProgress(0);
    setError(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  return (
    <div className="min-h-screen bg-background text-foreground py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto space-y-8">
        {/* Header */}
        <div className="text-center space-y-3">
          <Badge variant="secondary" className="gap-1.5 px-3 py-1">
            <Scissors className="w-3.5 h-3.5 text-primary" />
            100% Client-Side • Private PDF Splitting
          </Badge>
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight">
            Split PDF
          </h1>
          <p className="text-muted-foreground max-w-xl mx-auto text-sm sm:text-base">
            Extract specific page ranges into a new PDF or split every page into
            individual files directly in your browser.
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
                <CardTitle className="text-base font-semibold">
                  Split Settings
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
                  <Label htmlFor="split-mode">Split Mode</Label>
                  <Select
                    value={mode}
                    onValueChange={(val) => {
                      setMode(val as SplitMode);
                      setOutputFile(null);
                      setError(null);
                    }}
                  >
                    <SelectTrigger id="split-mode" className="w-full">
                      <SelectValue placeholder="Select mode" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="range">
                        Extract Page Range (PDF)
                      </SelectItem>
                      <SelectItem value="all">
                        Split Every Page (ZIP)
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {mode === "range" ? (
                  <div className="space-y-2">
                    <Label htmlFor="page-ranges">Pages to Extract</Label>
                    <Input
                      id="page-ranges"
                      value={ranges}
                      onChange={(e) => {
                        setRanges(e.target.value);
                        setOutputFile(null);
                      }}
                      placeholder="e.g. 1-3, 5, 8-10"
                    />
                    <p className="text-xs text-muted-foreground">
                      Separate individual pages or ranges with commas.
                      {pageCount !== null ? ` Document has ${pageCount} page(s).` : ""}
                    </p>
                  </div>
                ) : (
                  <div className="rounded-lg bg-muted/50 p-3 text-xs text-muted-foreground flex items-start gap-2.5">
                    <FolderArchive className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                    <span>
                      Each of the <strong>{pageCount ?? "—"}</strong> pages will
                      be saved as its own PDF and bundled into a single ZIP
                      download.
                    </span>
                  </div>
                )}

                {isSplitting && (
                  <div className="space-y-1.5">
                    <div className="flex justify-between text-xs text-muted-foreground">
                      <span>Splitting PDF...</span>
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
                    onClick={handleSplit}
                    disabled={isSplitting || pageCount === null}
                    className="w-full"
                  >
                    {isSplitting ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        Splitting...
                      </>
                    ) : mode === "range" ? (
                      "Extract Pages"
                    ) : (
                      "Split All Pages"
                    )}
                  </Button>

                  {outputFile && (
                    <Button
                      variant="outline"
                      onClick={handleDownload}
                      className="w-full"
                    >
                      <Download className="w-4 h-4 mr-2" />
                      Download {mode === "range" ? "PDF" : "ZIP"}
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* File Info & Result Panel */}
            <div className="lg:col-span-2 space-y-4">
              {outputFile && (
                <Card className="border-emerald-500/30 bg-emerald-500/5">
                  <CardContent className="p-4 flex flex-wrap items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0" />
                      <div>
                        <p className="text-sm font-medium">{outputFile.name}</p>
                        <p className="text-xs text-muted-foreground">
                          {formatBytes(outputFile.size)}
                          {extractedCount !== null
                            ? ` • ${extractedCount} page${extractedCount === 1 ? "" : "s"}`
                            : ""}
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
                <CardContent className="p-8 flex flex-col items-center justify-center text-center gap-4 min-h-[260px]">
                  <div className="w-16 h-16 rounded-2xl bg-muted flex items-center justify-center">
                    <FileText className="w-8 h-8 text-primary" />
                  </div>
                  <div className="space-y-1 max-w-md">
                    <p className="font-semibold truncate">{originalFile.name}</p>
                    <p className="text-sm text-muted-foreground">
                      {formatBytes(originalFile.size)}
                      {pageCount !== null
                        ? ` • ${pageCount} page${pageCount === 1 ? "" : "s"}`
                        : " • Reading pages..."}
                    </p>
                  </div>

                  {!outputFile && (
                    <p className="text-xs text-muted-foreground max-w-sm">
                      {mode === "range"
                        ? 'Enter page numbers or ranges like "1-3, 5" and click "Extract Pages".'
                        : 'Click "Split All Pages" to export every page as a separate PDF inside a ZIP.'}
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