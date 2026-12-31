"use client";

import React, { useState, useRef, useEffect } from "react";
import {
  Upload,
  Download,
  Maximize2,
  Loader2,
  Trash2,
  SlidersHorizontal,
  Lock,
  Unlock,
  ArrowRight,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";


import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Slider } from "@/components/ui/slider";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Separator } from "@/components/ui/separator";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import resizeImage from "../../../../hook/image/resize-image";

function formatBytes(bytes: number): string {
  if (bytes === 0) return "0 Bytes";
  const k = 1024;
  const sizes = ["Bytes", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(2))} ${sizes[i]}`;
}

export default function ResizeImage() {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [originalFile, setOriginalFile] = useState<File | null>(null);
  const [originalPreview, setOriginalPreview] = useState<string | null>(null);
  const [originalDims, setOriginalDims] = useState<{
    width: number;
    height: number;
  } | null>(null);

  const [width, setWidth] = useState<number>(0);
  const [height, setHeight] = useState<number>(0);
  const [percentage, setPercentage] = useState<number>(100);
  const [mode, setMode] = useState<"px" | "percent">("px");
  const [lockAspect, setLockAspect] = useState<boolean>(true);

  const [outputFormat, setOutputFormat] = useState<
    "image/png" | "image/jpeg" | "image/webp"
  >("image/png");
  const [quality, setQuality] = useState<number>(90);

  const [resizedFile, setResizedFile] = useState<File | null>(null);
  const [resizedPreview, setResizedPreview] = useState<string | null>(null);
  const [resizedDims, setResizedDims] = useState<{
    width: number;
    height: number;
  } | null>(null);

  const [isResizing, setIsResizing] = useState<boolean>(false);
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      if (originalPreview) URL.revokeObjectURL(originalPreview);
      if (resizedPreview) URL.revokeObjectURL(resizedPreview);
    };
  }, [originalPreview, resizedPreview]);

  const handleFileSelect = (file: File | undefined) => {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setError("Please select a valid image file (JPG, PNG, WebP, etc.).");
      return;
    }

    setError(null);
    if (originalPreview) URL.revokeObjectURL(originalPreview);
    if (resizedPreview) URL.revokeObjectURL(resizedPreview);

    const previewUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      setOriginalDims({ width: img.naturalWidth, height: img.naturalHeight });
      setWidth(img.naturalWidth);
      setHeight(img.naturalHeight);
      setPercentage(100);
    };
    img.src = previewUrl;

    setOriginalFile(file);
    setOriginalPreview(previewUrl);
    setResizedFile(null);
    setResizedPreview(null);
    setResizedDims(null);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    handleFileSelect(e.dataTransfer.files?.[0]);
  };

  const handleWidthChange = (value: string) => {
    const newWidth = Math.max(0, Number(value));
    setWidth(newWidth);
    if (lockAspect && originalDims && originalDims.width > 0) {
      const ratio = originalDims.height / originalDims.width;
      setHeight(Math.round(newWidth * ratio));
    }
  };

  const handleHeightChange = (value: string) => {
    const newHeight = Math.max(0, Number(value));
    setHeight(newHeight);
    if (lockAspect && originalDims && originalDims.height > 0) {
      const ratio = originalDims.width / originalDims.height;
      setWidth(Math.round(newHeight * ratio));
    }
  };

  const handlePercentageChange = (val: number) => {
    setPercentage(val);
    if (originalDims) {
      setWidth(Math.max(1, Math.round((originalDims.width * val) / 100)));
      setHeight(Math.max(1, Math.round((originalDims.height * val) / 100)));
    }
  };

  const applyPreset = (targetW: number, targetH: number) => {
    setMode("px");
    setLockAspect(false);
    setWidth(targetW);
    setHeight(targetH);
  };

  const handleResize = async () => {
    if (!originalFile) return;
    if (width < 1 || height < 1) {
      setError("Width and height must be at least 1 pixel.");
      return;
    }

    setIsResizing(true);
    setError(null);

    try {
      const result = await resizeImage({
        file: originalFile,
        width,
        height,
        mimeType: outputFormat,
        quality: quality / 100,
      });

      if (resizedPreview) URL.revokeObjectURL(resizedPreview);
      setResizedFile(result);
      setResizedPreview(URL.createObjectURL(result));
      setResizedDims({ width, height });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to resize image.");
    } finally {
      setIsResizing(false);
    }
  };

  const handleDownload = () => {
    if (!resizedFile || !resizedPreview) return;
    const link = document.createElement("a");
    link.href = resizedPreview;
    link.download = resizedFile.name;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleReset = () => {
    if (originalPreview) URL.revokeObjectURL(originalPreview);
    if (resizedPreview) URL.revokeObjectURL(resizedPreview);
    setOriginalFile(null);
    setOriginalPreview(null);
    setOriginalDims(null);
    setResizedFile(null);
    setResizedPreview(null);
    setResizedDims(null);
    setError(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  return (
    <div className="min-h-screen bg-background text-foreground py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto space-y-8">
        {/* Header */}
        <div className="text-center space-y-3">
          <Badge variant="secondary" className="gap-1.5 px-3 py-1">
            <Maximize2 className="w-3.5 h-3.5 text-primary" />
            100% Client-Side • High-Quality Lanczos3 Resize
          </Badge>
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight">
            Resize Image
          </h1>
          <p className="text-muted-foreground max-w-xl mx-auto text-sm sm:text-base">
            Change image dimensions by pixels or percentage directly in your
            browser without losing sharpness.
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
                accept="image/*"
                className="hidden"
                onChange={(e) => handleFileSelect(e.target.files?.[0])}
              />
              <div className="flex flex-col items-center gap-4">
                <div className="w-14 h-14 rounded-xl bg-muted flex items-center justify-center">
                  <Upload className="w-7 h-7 text-primary" />
                </div>
                <div className="space-y-1">
                  <p className="text-lg font-medium">
                    Drop your image here, or click to browse
                  </p>
                  <p className="text-sm text-muted-foreground">
                    Supports JPG, PNG, WebP, GIF, and more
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
                  Resize Options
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
                {/* Mode Toggle */}
                <div className="grid grid-cols-2 gap-2">
                  <Button
                    type="button"
                    size="sm"
                    variant={mode === "px" ? "default" : "outline"}
                    onClick={() => setMode("px")}
                  >
                    Pixels (px)
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant={mode === "percent" ? "default" : "outline"}
                    onClick={() => setMode("percent")}
                  >
                    Percentage (%)
                  </Button>
                </div>

                {mode === "px" ? (
                  <div className="space-y-4">
                    <div className="grid grid-cols-[1fr_auto_1fr] items-end gap-2">
                      <div className="space-y-1.5">
                        <Label htmlFor="width">Width (px)</Label>
                        <Input
                          id="width"
                          type="number"
                          min={1}
                          value={width}
                          onChange={(e) => handleWidthChange(e.target.value)}
                        />
                      </div>

                      <Button
                        type="button"
                        variant={lockAspect ? "secondary" : "outline"}
                        size="icon"
                        onClick={() => setLockAspect((prev) => !prev)}
                        title={
                          lockAspect
                            ? "Unlock aspect ratio"
                            : "Lock aspect ratio"
                        }
                      >
                        {lockAspect ? (
                          <Lock className="w-4 h-4" />
                        ) : (
                          <Unlock className="w-4 h-4" />
                        )}
                      </Button>

                      <div className="space-y-1.5">
                        <Label htmlFor="height">Height (px)</Label>
                        <Input
                          id="height"
                          type="number"
                          min={1}
                          value={height}
                          onChange={(e) => handleHeightChange(e.target.value)}
                        />
                      </div>
                    </div>

                    {/* Quick Presets */}
                    <div className="space-y-1.5">
                      <Label className="text-xs text-muted-foreground">
                        Quick Presets
                      </Label>
                      <div className="flex flex-wrap gap-1.5">
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          className="h-7 text-xs"
                          onClick={() => applyPreset(1080, 1080)}
                        >
                          1080×1080
                        </Button>
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          className="h-7 text-xs"
                          onClick={() => applyPreset(1920, 1080)}
                        >
                          1920×1080
                        </Button>
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          className="h-7 text-xs"
                          onClick={() => applyPreset(1280, 720)}
                        >
                          1280×720
                        </Button>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <Label htmlFor="percentage">Scale</Label>
                      <span className="text-sm font-mono text-primary">
                        {percentage}% ({width} × {height} px)
                      </span>
                    </div>
                    <Slider
                      id="percentage"
                      min={10}
                      max={200}
                      step={5}
                      value={[percentage]}
                      onValueChange={(val) =>
                        handlePercentageChange(Array.isArray(val) ? val[0] : val)
                      }
                    />
                  </div>
                )}

                <Separator />

                {/* Output Format */}
                <div className="space-y-2">
                  <Label htmlFor="output-format">Output Format</Label>
                  <Select
                    value={outputFormat}
                    onValueChange={(val) =>
                      setOutputFormat(
                        val as "image/png" | "image/jpeg" | "image/webp",
                      )
                    }
                  >
                    <SelectTrigger id="output-format" className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="image/png">PNG (Lossless)</SelectItem>
                      <SelectItem value="image/jpeg">JPG</SelectItem>
                      <SelectItem value="image/webp">WebP</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {outputFormat !== "image/png" && (
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between">
                      <Label htmlFor="quality">Quality</Label>
                      <span className="text-sm font-mono text-primary">
                        {quality}%
                      </span>
                    </div>
                    <Slider
                      id="quality"
                      min={10}
                      max={100}
                      step={1}
                      value={[quality]}
                      onValueChange={(val) =>
                        setQuality(typeof val === "number" ? val : val[0])
                      }
                    />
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
                    onClick={handleResize}
                    disabled={isResizing}
                    className="w-full"
                  >
                    {isResizing ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        Resizing...
                      </>
                    ) : (
                      `Resize to ${width} × ${height}`
                    )}
                  </Button>

                  {resizedFile && (
                    <Button
                      variant="outline"
                      onClick={handleDownload}
                      className="w-full"
                    >
                      <Download className="w-4 h-4 mr-2" />
                      Download Resized
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Preview Panel */}
            <div className="lg:col-span-2 space-y-4">
              {/* Stats Bar */}
              <Card>
                <CardContent className="p-4 flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <p className="text-xs text-muted-foreground">
                      Original ({originalDims?.width} × {originalDims?.height})
                    </p>
                    <p className="text-lg font-semibold font-mono">
                      {formatBytes(originalFile.size)}
                    </p>
                  </div>

                  <ArrowRight className="w-5 h-5 text-muted-foreground hidden sm:block" />

                  <div>
                    <p className="text-xs text-muted-foreground">
                      Resized (
                      {resizedDims
                        ? `${resizedDims.width} × ${resizedDims.height}`
                        : `${width} × ${height}`}
                      )
                    </p>
                    <p className="text-lg font-semibold font-mono text-primary">
                      {resizedFile ? formatBytes(resizedFile.size) : "—"}
                    </p>
                  </div>

                  {resizedFile && (
                    <Badge variant="secondary" className="gap-1.5 py-1.5 px-3">
                      <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                      Ready
                    </Badge>
                  )}
                </CardContent>
              </Card>

              {/* Side-by-Side Preview Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Card className="overflow-hidden">
                  <CardHeader className="px-4 py-2.5 border-b flex flex-row items-center justify-between space-y-0">
                    <span className="text-xs font-medium text-muted-foreground">
                      Original
                    </span>
                    <Badge variant="outline" className="text-[10px] font-mono">
                      {originalDims
                        ? `${originalDims.width}×${originalDims.height}`
                        : "—"}
                    </Badge>
                  </CardHeader>
                  <CardContent className="p-3 bg-muted/30 aspect-square flex items-center justify-center">
                    {originalPreview && (
                      <img
                        src={originalPreview}
                        alt="Original"
                        className="max-h-full max-w-full object-contain rounded-md"
                      />
                    )}
                  </CardContent>
                </Card>

                <Card className="overflow-hidden">
                  <CardHeader className="px-4 py-2.5 border-b flex flex-row items-center justify-between space-y-0">
                    <span className="text-xs font-medium text-muted-foreground">
                      Resized
                    </span>
                    <Badge
                      variant={resizedFile ? "default" : "outline"}
                      className="text-[10px] font-mono"
                    >
                      {resizedDims
                        ? `${resizedDims.width}×${resizedDims.height}`
                        : "Waiting"}
                    </Badge>
                  </CardHeader>
                  <CardContent className="p-3 bg-muted/30 aspect-square flex items-center justify-center">
                    {isResizing ? (
                      <div className="flex flex-col items-center gap-2 text-muted-foreground text-sm">
                        <Loader2 className="w-6 h-6 animate-spin text-primary" />
                        Resizing...
                      </div>
                    ) : resizedPreview ? (
                      <img
                        src={resizedPreview}
                        alt="Resized"
                        className="max-h-full max-w-full object-contain rounded-md"
                      />
                    ) : (
                      <p className="text-xs text-muted-foreground text-center px-4">
                        Click &ldquo;Resize to {width} × {height}&rdquo; to see
                        the result
                      </p>
                    )}
                  </CardContent>
                </Card>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
