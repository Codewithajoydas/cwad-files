"use client";

import React, { useState, useRef, useEffect } from "react";
import {
  Upload,
  Download,
  Image as ImageIcon,
  Loader2,
  Trash2,
  ArrowUp,
  ArrowDown,
  Plus,
  CheckCircle2,
  AlertCircle,
  FileText,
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
import { Slider } from "@/components/ui/slider";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import imagesToPdf, { PdfOrientation, PdfPageSize } from "../../../../hook/pdf/images-to-pdf";

interface ImageQueueItem {
  id: string;
  file: File;
  preview: string;
}

function formatBytes(bytes: number): string {
  if (bytes === 0) return "0 Bytes";
  const k = 1024;
  const sizes = ["Bytes", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(2))} ${sizes[i]}`;
}

export default function ImagesToPdfPage() {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [items, setItems] = useState<ImageQueueItem[]>([]);
  const [pageSize, setPageSize] = useState<PdfPageSize>("a4");
  const [orientation, setOrientation] = useState<PdfOrientation>("portrait");
  const [margin, setMargin] = useState<number>(20);
  const [outputName, setOutputName] = useState<string>("images-to-pdf.pdf");

  const [pdfFile, setPdfFile] = useState<File | null>(null);
  const [pageCount, setPageCount] = useState<number | null>(null);

  const [progress, setProgress] = useState<number>(0);
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      items.forEach((item) => URL.revokeObjectURL(item.preview));
    };
  }, [items]);

  const addFiles = (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;

    const validImages: ImageQueueItem[] = [];
    let skipped = 0;

    Array.from(fileList).forEach((file) => {
      if (file.type.startsWith("image/")) {
        validImages.push({
          id: `${file.name}-${file.size}-${Date.now()}-${Math.random()}`,
          file,
          preview: URL.createObjectURL(file),
        });
      } else {
        skipped++;
      }
    });

    if (skipped > 0) {
      setError(`Skipped ${skipped} non-image file(s). Only images are supported.`);
    } else {
      setError(null);
    }

    if (validImages.length > 0) {
      setItems((prev) => [...prev, ...validImages]);
      setPdfFile(null);
      setPageCount(null);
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
    setPdfFile(null);
  };

  const removeItem = (id: string) => {
    setItems((prev) => {
      const target = prev.find((item) => item.id === id);
      if (target) URL.revokeObjectURL(target.preview);
      return prev.filter((item) => item.id !== id);
    });
    setPdfFile(null);
    setPageCount(null);
  };

  const handleReset = () => {
    items.forEach((item) => URL.revokeObjectURL(item.preview));
    setItems([]);
    setPdfFile(null);
    setPageCount(null);
    setProgress(0);
    setError(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleGenerate = async () => {
    if (items.length === 0) {
      setError("Please add at least 1 image.");
      return;
    }

    setIsGenerating(true);
    setError(null);
    setProgress(0);

    try {
      const result = await imagesToPdf({
        files: items.map((item) => item.file),
        pageSize,
        orientation,
        margin,
        outputFileName: outputName.trim() || "images-to-pdf.pdf",
        onProgress: setProgress,
      });

      setPdfFile(result.file);
      setPageCount(result.pageCount);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to create PDF."
      );
    } finally {
      setIsGenerating(false);
    }
  };

  const handleDownload = () => {
    if (!pdfFile) return;
    const url = URL.createObjectURL(pdfFile);
    const link = document.createElement("a");
    link.href = url;
    link.download = pdfFile.name;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-screen bg-background text-foreground py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto space-y-8">
        {/* Header */}
        <div className="text-center space-y-3">
          <Badge variant="secondary" className="gap-1.5 px-3 py-1">
            <FileText className="w-3.5 h-3.5 text-primary" />
            100% Client-Side • JPG, PNG, WebP to PDF
          </Badge>
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight">
            Images to PDF
          </h1>
          <p className="text-muted-foreground max-w-xl mx-auto text-sm sm:text-base">
            Convert one or more images into a clean, print-ready PDF document
            directly in your browser.
          </p>
        </div>

        {/* Hidden shared file input */}
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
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
                    Drop your images here, or click to browse
                  </p>
                  <p className="text-sm text-muted-foreground">
                    Supports JPG, PNG, WebP, BMP, and GIF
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
                  PDF Settings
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
                  <Label htmlFor="page-size">Page Size</Label>
                  <Select
                    value={pageSize}
                    onValueChange={(val) => setPageSize(val as PdfPageSize)}
                  >
                    <SelectTrigger id="page-size" className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="a4">A4 (210 × 297 mm)</SelectItem>
                      <SelectItem value="letter">
                        Letter (8.5 × 11 in)
                      </SelectItem>
                      <SelectItem value="fit">Fit to Image Size</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {pageSize !== "fit" && (
                  <div className="space-y-2">
                    <Label htmlFor="orientation">Orientation</Label>
                    <Select
                      value={orientation}
                      onValueChange={(val) =>
                        setOrientation(val as PdfOrientation)
                      }
                    >
                      <SelectTrigger id="orientation" className="w-full">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="portrait">Portrait</SelectItem>
                        <SelectItem value="landscape">Landscape</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                )}

                <div className="space-y-2.5">
                  <div className="flex items-center justify-between">
                    <Label htmlFor="margin">Page Margin</Label>
                    <span className="text-sm font-mono text-primary">
                      {margin} pt
                    </span>
                  </div>
                  <Slider
                    id="margin"
                    min={0}
                    max={60}
                    step={2}
                    value={[margin]}
                    onValueChange={(val) =>
                      setMargin(typeof val === "number" ? val : val[0])
                    }
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="output-name">Output Filename</Label>
                  <Input
                    id="output-name"
                    value={outputName}
                    onChange={(e) => setOutputName(e.target.value)}
                    placeholder="images-to-pdf.pdf"
                  />
                </div>

                {isGenerating && (
                  <div className="space-y-1.5">
                    <div className="flex justify-between text-xs text-muted-foreground">
                      <span>Building PDF...</span>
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
                    onClick={handleGenerate}
                    disabled={isGenerating}
                    className="w-full"
                  >
                    {isGenerating ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        Creating PDF...
                      </>
                    ) : (
                      `Create PDF (${items.length} Image${items.length === 1 ? "" : "s"})`
                    )}
                  </Button>

                  {pdfFile && (
                    <Button
                      variant="outline"
                      onClick={handleDownload}
                      className="w-full"
                    >
                      <Download className="w-4 h-4 mr-2" />
                      Download PDF
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Image Queue Panel */}
            <div className="lg:col-span-2 space-y-4">
              {pdfFile && (
                <Card className="border-emerald-500/30 bg-emerald-500/5">
                  <CardContent className="p-4 flex flex-wrap items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0" />
                      <div>
                        <p className="text-sm font-medium">{pdfFile.name}</p>
                        <p className="text-xs text-muted-foreground">
                          {formatBytes(pdfFile.size)}
                          {pageCount !== null ? ` • ${pageCount} pages` : ""}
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
                  <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                    <ImageIcon className="w-4 h-4" />
                    Page Order (top to bottom)
                  </CardTitle>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => fileInputRef.current?.click()}
                  >
                    <Plus className="w-3.5 h-3.5 mr-1.5" />
                    Add Images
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
                      className="flex items-center gap-3 rounded-lg border bg-card p-2.5"
                    >
                      <Badge
                        variant="secondary"
                        className="w-7 h-7 flex items-center justify-center rounded-md p-0 font-mono text-xs shrink-0"
                      >
                        {index + 1}
                      </Badge>

                      <img
                        src={item.preview}
                        alt={item.file.name}
                        className="h-12 w-12 rounded-md object-cover border bg-muted shrink-0"
                      />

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