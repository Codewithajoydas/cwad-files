"use client";

import React, { useState, useRef, useEffect } from "react";
import {
    Upload,
    Download,
    Image as ImageIcon,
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
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Separator } from "@/components/ui/separator";
import compressImage from "../../../../hook/image/compress-image";

function formatBytes(bytes: number): string {
    if (bytes === 0) return "0 Bytes";
    const k = 1024;
    const sizes = ["Bytes", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return `${parseFloat((bytes / Math.pow(k, i)).toFixed(2))} ${sizes[i]}`;
}

export default function CompressImagePage() {
    const fileInputRef = useRef<HTMLInputElement>(null);

    const [originalFile, setOriginalFile] = useState<File | null>(null);
    const [originalPreview, setOriginalPreview] = useState<string | null>(null);

    const [compressedFile, setCompressedFile] = useState<File | null>(null);
    const [compressedPreview, setCompressedPreview] = useState<string | null>(
        null,
    );

    const [maxSizeMB, setMaxSizeMB] = useState<number>(1);
    const [maxWidthOrHeight, setMaxWidthOrHeight] = useState<number>(1920);
    const [useWebWorker, setUseWebWorker] = useState<boolean>(true);

    const [isCompressing, setIsCompressing] = useState<boolean>(false);
    const [isDragging, setIsDragging] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);

    // Clean up object URLs to avoid memory leaks
    useEffect(() => {
        return () => {
            if (originalPreview) URL.revokeObjectURL(originalPreview);
            if (compressedPreview) URL.revokeObjectURL(compressedPreview);
        };
    }, [originalPreview, compressedPreview]);

    const handleFileSelect = (file: File | undefined) => {
        if (!file) return;
        if (!file.type.startsWith("image/")) {
            setError(
                "Please select a valid image file (JPG, PNG, WebP, etc.).",
            );
            return;
        }

        setError(null);
        if (originalPreview) URL.revokeObjectURL(originalPreview);
        if (compressedPreview) URL.revokeObjectURL(compressedPreview);

        setOriginalFile(file);
        setOriginalPreview(URL.createObjectURL(file));
        setCompressedFile(null);
        setCompressedPreview(null);
    };

    const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        setIsDragging(false);
        const file = e.dataTransfer.files?.[0];
        handleFileSelect(file);
    };

    const handleCompress = async () => {
        if (!originalFile) return;

        setIsCompressing(true);
        setError(null);

        try {
            const result = await compressImage({
                maxSizeMB,
                maxWidthOrHeight,
                useWebWorker,
                img_file: originalFile,
            });

            if (!result) {
                setError(
                    "Failed to compress image. Try adjusting the settings.",
                );
                return;
            }

            if (compressedPreview) URL.revokeObjectURL(compressedPreview);
            setCompressedFile(result);
            setCompressedPreview(URL.createObjectURL(result));
        } catch (err) {
            setError(
                err instanceof Error
                    ? err.message
                    : "An unexpected error occurred.",
            );
        } finally {
            setIsCompressing(false);
        }
    };

    const handleDownload = () => {
        if (!compressedFile || !compressedPreview) return;
        const link = document.createElement("a");
        link.href = compressedPreview;
        const ext = originalFile?.name.split(".").pop() || "jpg";
        const baseName =
            originalFile?.name.replace(/\.[^/.]+$/, "") || "compressed-image";
        link.download = `${baseName}-compressed.${ext}`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    const handleReset = () => {
        if (originalPreview) URL.revokeObjectURL(originalPreview);
        if (compressedPreview) URL.revokeObjectURL(compressedPreview);
        setOriginalFile(null);
        setOriginalPreview(null);
        setCompressedFile(null);
        setCompressedPreview(null);
        setError(null);
        if (fileInputRef.current) fileInputRef.current.value = "";
    };

    const savingsPercent =
        originalFile && compressedFile
            ? Math.round(
                  ((originalFile.size - compressedFile.size) /
                      originalFile.size) *
                      100,
              )
            : 0;

    return (
        <div className="min-h-screen bg-background text-foreground py-10 px-4 sm:px-6 lg:px-8">
            <div className="max-w-5xl mx-auto space-y-8">
                {/* Header */}
                <div className="text-center space-y-3">
                    <Badge variant="secondary" className="gap-1.5 px-3 py-1">
                        <ImageIcon className="w-3.5 h-3.5 text-primary" />
                        100% Client-Side • No Upload Required
                    </Badge>
                    <h1 className="text-3xl sm:text-4xl font-bold tracking-tight">
                        Compress Image
                    </h1>
                    <p className="text-muted-foreground max-w-xl mx-auto text-sm sm:text-base">
                        Reduce image file size directly in your browser without
                        losing noticeable quality.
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
                                onChange={(e) =>
                                    handleFileSelect(e.target.files?.[0])
                                }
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
                                        Supports JPG, PNG, WebP, BMP, and more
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
                                    Compression Options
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
                                {/* Max Size MB */}
                                <div className="space-y-3">
                                    <div className="flex items-center justify-between">
                                        <Label htmlFor="maxSizeMB">
                                            Max File Size
                                        </Label>
                                        <span className="text-sm font-mono text-primary">
                                            {maxSizeMB} MB
                                        </span>
                                    </div>
                                    <Slider
                                        id="maxSizeMB"
                                        min={0.1}
                                        max={10}
                                        step={0.1}
                                        value={[maxSizeMB]}
                                        onValueChange={(val) => {
                                            const nextValue =
                                                typeof val === "number"
                                                    ? val
                                                    : val[0];
                                            setMaxSizeMB(nextValue);
                                        }}
                                    />
                                </div>

                                {/* Max Width / Height */}
                                <div className="space-y-3">
                                    <div className="flex items-center justify-between">
                                        <Label htmlFor="maxDim">
                                            Max Width / Height
                                        </Label>
                                        <span className="text-sm font-mono text-primary">
                                            {maxWidthOrHeight} px
                                        </span>
                                    </div>
                                    <Slider
                                        id="maxDim"
                                        min={300}
                                        max={4096}
                                        step={10}
                                        value={[maxWidthOrHeight]}
                                        onValueChange={(val) => {
                                            if (Array.isArray(val)) {
                                                setMaxWidthOrHeight(val[0]);
                                            }
                                        }}
                                    />
                                </div>

                                <Separator />

                                {/* Web Worker Toggle */}
                                <div className="flex items-center justify-between">
                                    <Label
                                        htmlFor="web-worker"
                                        className="cursor-pointer"
                                    >
                                        Use Web Worker (Faster)
                                    </Label>
                                    <Switch
                                        id="web-worker"
                                        checked={useWebWorker}
                                        onCheckedChange={setUseWebWorker}
                                    />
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
                                            "Compress Image"
                                        )}
                                    </Button>

                                    {compressedFile && (
                                        <Button
                                            variant="outline"
                                            onClick={handleDownload}
                                            className="w-full"
                                        >
                                            <Download className="w-4 h-4 mr-2" />
                                            Download Compressed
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
                                            {compressedFile
                                                ? formatBytes(
                                                      compressedFile.size,
                                                  )
                                                : "—"}
                                        </p>
                                    </div>

                                    {compressedFile && (
                                        <Badge
                                            variant="secondary"
                                            className="gap-1.5 py-1.5 px-3"
                                        >
                                            <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                                            {savingsPercent > 0
                                                ? `Saved ${savingsPercent}%`
                                                : "Already optimal"}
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
                                        <span className="text-xs text-muted-foreground truncate max-w-[140px]">
                                            {originalFile.name}
                                        </span>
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
                                            Compressed
                                        </span>
                                        <Badge
                                            variant={
                                                compressedFile
                                                    ? "default"
                                                    : "outline"
                                            }
                                            className="text-[10px] px-2 py-0"
                                        >
                                            {compressedFile
                                                ? "Ready"
                                                : "Waiting"}
                                        </Badge>
                                    </CardHeader>
                                    <CardContent className="p-3 bg-muted/30 aspect-square flex items-center justify-center">
                                        {isCompressing ? (
                                            <div className="flex flex-col items-center gap-2 text-muted-foreground text-sm">
                                                <Loader2 className="w-6 h-6 animate-spin text-primary" />
                                                Processing...
                                            </div>
                                        ) : compressedPreview ? (
                                            <img
                                                src={compressedPreview}
                                                alt="Compressed"
                                                className="max-h-full max-w-full object-contain rounded-md"
                                            />
                                        ) : (
                                            <p className="text-xs text-muted-foreground text-center px-4">
                                                Click &ldquo;Compress
                                                Image&rdquo; to see the result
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
