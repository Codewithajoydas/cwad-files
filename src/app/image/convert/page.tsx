"use client";

import React, { useState, useRef, useEffect } from "react";
import {
  Upload,
  Download,
  RefreshCw,
  Loader2,
  Trash2,
  SlidersHorizontal,
  ArrowRight,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Slider } from "@/components/ui/slider";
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
import convertImage, {
  OutputImageFormat,
} from "../../../../hook/image/convert-image";

const OUTPUT_FORMATS: {
  value: OutputImageFormat;
  label: string;
  supportsQuality: boolean;
  supportsBgColor: boolean;
}[] = [
  {
    value: "webp",
    label: "WebP (Best for web)",
    supportsQuality: true,
    supportsBgColor: false,
  },
  {
    value: "jpeg",
    label: "JPEG (.jpg)",
    supportsQuality: true,
    supportsBgColor: true,
  },
  {
    value: "jpg",
    label: "JPG (.jpg)",
    supportsQuality: true,
    supportsBgColor: true,
  },
  {
    value: "png",
    label: "PNG (Lossless)",
    supportsQuality: false,
    supportsBgColor: false,
  },
  {
    value: "avif",
    label: "AVIF (Smallest size)",
    supportsQuality: true,
    supportsBgColor: false,
  },
  {
    value: "gif",
    label: "GIF",
    supportsQuality: false,
    supportsBgColor: false,
  },
  {
    value: "bmp",
    label: "BMP",
    supportsQuality: false,
    supportsBgColor: false,
  },
  {
    value: "tiff",
    label: "TIFF",
    supportsQuality: false,
    supportsBgColor: false,
  },
  {
    value: "ico",
    label: "ICO (Icon)",
    supportsQuality: false,
    supportsBgColor: false,
  },
];

function formatBytes(bytes: number): string {
  if (bytes === 0) return "0 Bytes";
  const k = 1024;
  const sizes = ["Bytes", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(2))} ${sizes[i]}`;
}

export default function ConvertImagePage() {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [originalFile, setOriginalFile] = useState<File | null>(null);
  const [originalPreview, setOriginalPreview] = useState<string | null>(null);

  const [convertedFile, setConvertedFile] = useState<File | null>(null);
  const [convertedPreview, setConvertedPreview] = useState<string | null>(null);

  const [outputFormat, setOutputFormat] = useState<OutputImageFormat>("webp");
  const [quality, setQuality] = useState<number>(90);
  const [backgroundColor, setBackgroundColor] = useState<string>("#ffffff");

  const [isConverting, setIsConverting] = useState<boolean>(false);
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const selectedFormatMeta =
    OUTPUT_FORMATS.find((f) => f.value === outputFormat) ?? OUTPUT_FORMATS[0];

  useEffect(() => {
    return () => {
      if (originalPreview) URL.revokeObjectURL(originalPreview);
      if (convertedPreview) URL.revokeObjectURL(convertedPreview);
    };
  }, [originalPreview, convertedPreview]);

  const handleFileSelect = (file: File | undefined) => {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setError("Please select a valid image file (JPG, PNG, WebP, etc.).");
      return;
    }

    setError(null);
    if (originalPreview) URL.revokeObjectURL(originalPreview);
    if (convertedPreview) URL.revokeObjectURL(convertedPreview);

    setOriginalFile(file);
    setOriginalPreview(URL.createObjectURL(file));
    setConvertedFile(null);
    setConvertedPreview(null);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    handleFileSelect(e.dataTransfer.files?.[0]);
  };

  const handleConvert = async () => {
    if (!originalFile) return;

    setIsConverting(true);
    setError(null);

    try {
      const converted = await convertImage({
        file: originalFile,
        format: outputFormat,
        quality, // 1–100 for magick-wasm
        backgroundColor,
      });

      if (convertedPreview) URL.revokeObjectURL(convertedPreview);
      setConvertedFile(converted);
      setConvertedPreview(URL.createObjectURL(converted));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to convert image.");
    } finally {
      setIsConverting(false);
    }
  };

  const handleDownload = () => {
    if (!convertedFile || !convertedPreview) return;
    const link = document.createElement("a");
    link.href = convertedPreview;
    link.download = convertedFile.name;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleReset = () => {
    if (originalPreview) URL.revokeObjectURL(originalPreview);
    if (convertedPreview) URL.revokeObjectURL(convertedPreview);
    setOriginalFile(null);
    setOriginalPreview(null);
    setConvertedFile(null);
    setConvertedPreview(null);
    setError(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const originalExt =
    originalFile?.name.split(".").pop()?.toUpperCase() || "IMG";
  const convertedExt =
    outputFormat === "jpeg" ? "JPG" : outputFormat.toUpperCase();

  return (
    <div className="min-h-screen bg-background text-foreground py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto space-y-8">
        {/* Header */}
        <div className="text-center space-y-3">
          <Badge variant="secondary" className="gap-1.5 px-3 py-1">
            <RefreshCw className="w-3.5 h-3.5 text-primary" />
            100% Client-Side • Instant Conversion
          </Badge>
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight">
            Convert Image Format
          </h1>
          <p className="text-muted-foreground max-w-xl mx-auto text-sm sm:text-base">
            Convert images between WebP, JPG, PNG, AVIF, GIF, BMP, TIFF, and ICO
            directly in your browser without uploading anything.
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
                    Supports JPG, PNG, WebP, AVIF, GIF, BMP, TIFF, ICO, and SVG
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
                  Conversion Options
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

              <CardContent className="space-y-6">
                {/* Output Format */}
                <div className="space-y-2">
                  <Label htmlFor="output-format">Convert To</Label>
                  <Select
                    value={outputFormat}
                    onValueChange={(val) =>
                      setOutputFormat(val as OutputImageFormat)
                    }
                  >
                    <SelectTrigger id="output-format" className="w-full">
                      <SelectValue placeholder="Select format" />
                    </SelectTrigger>
                    <SelectContent>
                      {OUTPUT_FORMATS.map((fmt) => (
                        <SelectItem key={fmt.value} value={fmt.value}>
                          {fmt.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* Quality Slider */}
                {selectedFormatMeta.supportsQuality && (
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <Label htmlFor="quality">Quality</Label>
                      <span className="text-sm font-mono text-primary">
                        {quality}%
                      </span>
                    </div>
                    <Slider
                      id="quality"
                      min={1}
                      max={100}
                      step={1}
                      value={[quality]}
                      onValueChange={(val) => {
                        if (Array.isArray(val)) {
                          setQuality(val[0]);
                        }
                      }}
                    />
                  </div>
                )}

                {/* Background Color for JPEG / JPG */}
                {selectedFormatMeta.supportsBgColor && (
                  <div className="space-y-2">
                    <Label htmlFor="bg-color">
                      Background Color (for transparency)
                    </Label>
                    <div className="flex items-center gap-3">
                      <input
                        id="bg-color"
                        type="color"
                        value={backgroundColor}
                        onChange={(e) => setBackgroundColor(e.target.value)}
                        className="h-9 w-12 cursor-pointer rounded-md border bg-transparent p-1"
                      />
                      <span className="text-sm font-mono text-muted-foreground uppercase">
                        {backgroundColor}
                      </span>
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
                    onClick={handleConvert}
                    disabled={isConverting}
                    className="w-full"
                  >
                    {isConverting ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        Converting...
                      </>
                    ) : (
                      `Convert to ${convertedExt}`
                    )}
                  </Button>

                  {convertedFile && (
                    <Button
                      variant="outline"
                      onClick={handleDownload}
                      className="w-full"
                    >
                      <Download className="w-4 h-4 mr-2" />
                      Download {convertedExt}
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
                      Original ({originalExt})
                    </p>
                    <p className="text-lg font-semibold font-mono">
                      {formatBytes(originalFile.size)}
                    </p>
                  </div>

                  <ArrowRight className="w-5 h-5 text-muted-foreground hidden sm:block" />

                  <div>
                    <p className="text-xs text-muted-foreground">
                      Output ({convertedExt})
                    </p>
                    <p className="text-lg font-semibold font-mono text-primary">
                      {convertedFile ? formatBytes(convertedFile.size) : "—"}
                    </p>
                  </div>

                  {convertedFile && (
                    <Badge variant="secondary" className="gap-1.5 py-1.5 px-3">
                      <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                      Converted to {convertedExt}
                    </Badge>
                  )}
                </CardContent>
              </Card>

              {/* Side-by-Side Image Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Card className="overflow-hidden">
                  <CardHeader className="px-4 py-2.5 border-b flex flex-row items-center justify-between space-y-0">
                    <span className="text-xs font-medium text-muted-foreground">
                      Original
                    </span>
                    <Badge variant="outline" className="text-[10px] px-2 py-0">
                      {originalExt}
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
                      Converted
                    </span>
                    <Badge
                      variant={convertedFile ? "default" : "outline"}
                      className="text-[10px] px-2 py-0"
                    >
                      {convertedFile ? convertedExt : "Waiting"}
                    </Badge>
                  </CardHeader>
                  <CardContent className="p-3 bg-muted/30 aspect-square flex items-center justify-center">
                    {isConverting ? (
                      <div className="flex flex-col items-center gap-2 text-muted-foreground text-sm">
                        <Loader2 className="w-6 h-6 animate-spin text-primary" />
                        Converting...
                      </div>
                    ) : convertedPreview ? (
                      <img
                        src={convertedPreview}
                        alt="Converted"
                        className="max-h-full max-w-full object-contain rounded-md"
                      />
                    ) : (
                      <p className="text-xs text-muted-foreground text-center px-4">
                        Click &ldquo;Convert to {convertedExt}&rdquo; to see the
                        result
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
