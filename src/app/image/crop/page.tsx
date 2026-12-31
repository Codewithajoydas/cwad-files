"use client";

import React, { useState, useRef, useEffect, useCallback } from "react";
import Cropper, { type Area, type Point } from "react-easy-crop";
import {
  Upload,
  Download,
  Crop,
  Loader2,
  Trash2,
  SlidersHorizontal,
  RotateCcw,
  RotateCw,
  FlipHorizontal,
  FlipVertical,
  AlertCircle,
  CheckCircle2,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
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
import cropImage from "../../../../hook/image/crop-image";

const ASPECT_RATIOS: { label: string; value: string; ratio: number }[] = [
  { label: "4:3 (Default)", value: "4:3", ratio: 4 / 3 },
  { label: "1:1 (Square)", value: "1:1", ratio: 1 },
  { label: "16:9 (Landscape)", value: "16:9", ratio: 16 / 9 },
  { label: "3:2", value: "3:2", ratio: 3 / 2 },
  { label: "9:16 (Story / Reel)", value: "9:16", ratio: 9 / 16 },
  { label: "4:5 (Instagram)", value: "4:5", ratio: 4 / 5 },
];

export default function CropImage() {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [originalFile, setOriginalFile] = useState<File | null>(null);
  const [imageSrc, setImageSrc] = useState<string | null>(null);

  const [crop, setCrop] = useState<Point>({ x: 0, y: 0 });
  const [zoom, setZoom] = useState<number>(1);
  const [rotation, setRotation] = useState<number>(0);
  const [flip, setFlip] = useState({ horizontal: false, vertical: false });
  const [aspectKey, setAspectKey] = useState<string>("4:3");
  const [croppedAreaPixels, setCroppedAreaPixels] = useState<Area | null>(null);

  const [outputFormat, setOutputFormat] = useState<
    "image/png" | "image/jpeg" | "image/webp"
  >("image/png");

  const [croppedFile, setCroppedFile] = useState<File | null>(null);
  const [croppedPreview, setCroppedPreview] = useState<string | null>(null);

  const [isCropping, setIsCropping] = useState<boolean>(false);
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const selectedAspect =
    ASPECT_RATIOS.find((a) => a.value === aspectKey)?.ratio ?? 4 / 3;

  useEffect(() => {
    return () => {
      if (imageSrc) URL.revokeObjectURL(imageSrc);
      if (croppedPreview) URL.revokeObjectURL(croppedPreview);
    };
  }, [imageSrc, croppedPreview]);

  const onCropComplete = useCallback((_: Area, croppedPixels: Area) => {
    setCroppedAreaPixels(croppedPixels);
  }, []);

  const handleFileSelect = (file: File | undefined) => {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setError("Please select a valid image file (JPG, PNG, WebP, etc.).");
      return;
    }

    setError(null);
    if (imageSrc) URL.revokeObjectURL(imageSrc);
    if (croppedPreview) URL.revokeObjectURL(croppedPreview);

    setOriginalFile(file);
    setImageSrc(URL.createObjectURL(file));
    setCroppedFile(null);
    setCroppedPreview(null);
    setCrop({ x: 0, y: 0 });
    setZoom(1);
    setRotation(0);
    setFlip({ horizontal: false, vertical: false });
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    handleFileSelect(e.dataTransfer.files?.[0]);
  };

  const handleCrop = async () => {
    if (!imageSrc || !croppedAreaPixels || !originalFile) return;

    setIsCropping(true);
    setError(null);

    try {
      const result = await cropImage({
        imageSrc,
        pixelCrop: croppedAreaPixels,
        rotation,
        flip,
        fileName: originalFile.name,
        mimeType: outputFormat,
      });

      if (croppedPreview) URL.revokeObjectURL(croppedPreview);
      setCroppedFile(result);
      setCroppedPreview(URL.createObjectURL(result));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to crop image.");
    } finally {
      setIsCropping(false);
    }
  };

  const handleDownload = () => {
    if (!croppedFile || !croppedPreview) return;
    const link = document.createElement("a");
    link.href = croppedPreview;
    link.download = croppedFile.name;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleReset = () => {
    if (imageSrc) URL.revokeObjectURL(imageSrc);
    if (croppedPreview) URL.revokeObjectURL(croppedPreview);
    setOriginalFile(null);
    setImageSrc(null);
    setCroppedFile(null);
    setCroppedPreview(null);
    setError(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  return (
    <div className="min-h-screen bg-background text-foreground py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto space-y-8">
        {/* Header */}
        <div className="text-center space-y-3">
          <Badge variant="secondary" className="gap-1.5 px-3 py-1">
            <Crop className="w-3.5 h-3.5 text-primary" />
            100% Client-Side • Crop, Rotate &amp; Flip
          </Badge>
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight">
            Crop &amp; Rotate Image
          </h1>
          <p className="text-muted-foreground max-w-xl mx-auto text-sm sm:text-base">
            Trim images to custom aspect ratios, zoom, rotate, and flip directly
            in your browser.
          </p>
        </div>

        {/* Upload Zone */}
        {!imageSrc ? (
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
                    Supports JPG, PNG, WebP, and more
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
                  Crop Options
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
                {/* Aspect Ratio */}
                <div className="space-y-2">
                  <Label htmlFor="aspect-ratio">Aspect Ratio</Label>
                  <Select
                    value={aspectKey}
                    onValueChange={(val) => {
                      if (val) {
                        setAspectKey(val);
                        setCrop({ x: 0, y: 0 });
                      }
                    }}
                  >
                    <SelectTrigger id="aspect-ratio" className="w-full">
                      <SelectValue placeholder="Select ratio" />
                    </SelectTrigger>
                    <SelectContent>
                      {ASPECT_RATIOS.map((item) => (
                        <SelectItem key={item.value} value={item.value}>
                          {item.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* Zoom Slider */}
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between">
                    <Label htmlFor="zoom">Zoom</Label>
                    <span className="text-sm font-mono text-primary">
                      {zoom.toFixed(1)}x
                    </span>
                  </div>
                  <Slider
                    id="zoom"
                    min={1}
                    max={3}
                    step={0.1}
                    value={[zoom]}
                    onValueChange={(val) =>
                      setZoom(typeof val === "number" ? val : val[0])
                    }
                  />
                </div>

                {/* Rotation Slider */}
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between">
                    <Label htmlFor="rotation">Rotation</Label>
                    <span className="text-sm font-mono text-primary">
                      {rotation}°
                    </span>
                  </div>
                  <Slider
                    id="rotation"
                    min={0}
                    max={360}
                    step={1}
                    value={[rotation]}
                    onValueChange={(val) =>
                      setRotation(typeof val === "number" ? val : val[0])
                    }
                  />
                </div>

                {/* Quick Rotate & Flip Buttons */}
                <div className="grid grid-cols-4 gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="icon"
                    title="Rotate -90°"
                    onClick={() => setRotation((r) => (r - 90 + 360) % 360)}
                  >
                    <RotateCcw className="w-4 h-4" />
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="icon"
                    title="Rotate +90°"
                    onClick={() => setRotation((r) => (r + 90) % 360)}
                  >
                    <RotateCw className="w-4 h-4" />
                  </Button>
                  <Button
                    type="button"
                    variant={flip.horizontal ? "default" : "outline"}
                    size="icon"
                    title="Flip Horizontal"
                    onClick={() =>
                      setFlip((f) => ({ ...f, horizontal: !f.horizontal }))
                    }
                  >
                    <FlipHorizontal className="w-4 h-4" />
                  </Button>
                  <Button
                    type="button"
                    variant={flip.vertical ? "default" : "outline"}
                    size="icon"
                    title="Flip Vertical"
                    onClick={() =>
                      setFlip((f) => ({ ...f, vertical: !f.vertical }))
                    }
                  >
                    <FlipVertical className="w-4 h-4" />
                  </Button>
                </div>

                <Separator />

                {/* Output Format */}
                <div className="space-y-2">
                  <Label htmlFor="output-format">Output Format</Label>
                  <Select
                    value={outputFormat}
                    onValueChange={(val) =>
                      setOutputFormat(
                        val as "image/png" | "image/jpeg" | "image/webp"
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
                    onClick={handleCrop}
                    disabled={isCropping}
                    className="w-full"
                  >
                    {isCropping ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        Cropping...
                      </>
                    ) : (
                      "Apply Crop"
                    )}
                  </Button>

                  {croppedFile && (
                    <Button
                      variant="outline"
                      onClick={handleDownload}
                      className="w-full"
                    >
                      <Download className="w-4 h-4 mr-2" />
                      Download Cropped
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Cropper & Result Area */}
            <div className="lg:col-span-2 space-y-4">
              <Card className="overflow-hidden">
                <CardHeader className="px-4 py-2.5 border-b flex flex-row items-center justify-between space-y-0">
                  <span className="text-xs font-medium text-muted-foreground">
                    Drag to reposition • Scroll to zoom
                  </span>
                  {croppedAreaPixels && (
                    <Badge variant="outline" className="text-[10px] font-mono">
                      {Math.round(croppedAreaPixels.width)} ×{" "}
                      {Math.round(croppedAreaPixels.height)} px
                    </Badge>
                  )}
                </CardHeader>
                <div className="relative h-[420px] w-full bg-muted/40">
                  <Cropper
                    image={imageSrc}
                    crop={crop}
                    zoom={zoom}
                    rotation={rotation}
                    aspect={selectedAspect}
                    onCropChange={setCrop}
                    onZoomChange={setZoom}
                    onRotationChange={setRotation}
                    onCropComplete={onCropComplete}
                    transform={[
                      `translate(${crop.x}px, ${crop.y}px)`,
                      `rotateZ(${rotation}deg)`,
                      `rotateY(${flip.horizontal ? 180 : 0}deg)`,
                      `rotateX(${flip.vertical ? 180 : 0}deg)`,
                      `scale(${zoom})`,
                    ].join(" ")}
                  />
                </div>
              </Card>

              {croppedPreview && croppedFile && (
                <Card className="overflow-hidden">
                  <CardHeader className="px-4 py-2.5 border-b flex flex-row items-center justify-between space-y-0">
                    <span className="text-xs font-medium text-muted-foreground flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                      Cropped Preview
                    </span>
                    <Badge variant="secondary" className="text-[10px]">
                      Ready to download
                    </Badge>
                  </CardHeader>
                  <CardContent className="p-4 bg-muted/30 flex items-center justify-center max-h-[300px]">
                    <img
                      src={croppedPreview}
                      alt="Cropped result"
                      className="max-h-[260px] max-w-full object-contain rounded-md"
                    />
                  </CardContent>
                </Card>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}