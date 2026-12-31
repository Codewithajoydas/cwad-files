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

import convertVideo, {
    type OutputVideoFormat,
} from "../../../../hook/video/convert-video";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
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

export default function ConvertVideoPage() {
    const fileInputRef = useRef<HTMLInputElement>(null);

    const [originalFile, setOriginalFile] = useState<File | null>(null);
    const [originalPreview, setOriginalPreview] = useState<string | null>(null);

    const [convertedFile, setConvertedFile] = useState<File | null>(null);
    const [convertedPreview, setConvertedPreview] = useState<string | null>(
        null,
    );
    const [convertedFormat, setConvertedFormat] =
        useState<OutputVideoFormat | null>(null);

    const [outputFormat, setOutputFormat] = useState<OutputVideoFormat>("mp4");
    const [fps, setFps] = useState<number>(30);

    const [progress, setProgress] = useState<number>(0);
    const [isConverting, setIsConverting] = useState<boolean>(false);
    const [isDragging, setIsDragging] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        return () => {
            if (originalPreview) URL.revokeObjectURL(originalPreview);
            if (convertedPreview) URL.revokeObjectURL(convertedPreview);
        };
    }, [originalPreview, convertedPreview]);

    const handleFileSelect = (file: File | undefined) => {
        if (!file) return;
        if (!file.type.startsWith("video/")) {
            setError(
                "Please select a valid video file (MP4, WebM, MOV, MKV, AVI).",
            );
            return;
        }

        setError(null);
        if (originalPreview) URL.revokeObjectURL(originalPreview);
        if (convertedPreview) URL.revokeObjectURL(convertedPreview);

        setOriginalFile(file);
        setOriginalPreview(URL.createObjectURL(file));
        setConvertedFile(null);
        setConvertedPreview(null);
        setConvertedFormat(null);
        setProgress(0);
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
        setProgress(0);

        try {
            const result = await convertVideo({
                file: originalFile,
                format: outputFormat,
                fps,
                onProgress: setProgress,
            });

            if (convertedPreview) URL.revokeObjectURL(convertedPreview);
            setConvertedFile(result);
            setConvertedPreview(URL.createObjectURL(result));
            setConvertedFormat(outputFormat);
        } catch (err) {
            setError(
                err instanceof Error ? err.message : "Failed to convert video.",
            );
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
        setConvertedFormat(null);
        setProgress(0);
        setError(null);
        if (fileInputRef.current) fileInputRef.current.value = "";
    };

    const originalExt =
        originalFile?.name.split(".").pop()?.toUpperCase() || "VIDEO";
    const outputExt = outputFormat.toUpperCase();

    return (
        <div className="min-h-screen bg-background text-foreground py-10 px-4 sm:px-6 lg:px-8">
            <div className="max-w-5xl mx-auto space-y-8">
                {/* Header */}
                <div className="text-center space-y-3">
                    <Badge variant="secondary" className="gap-1.5 px-3 py-1">
                        <RefreshCw className="w-3.5 h-3.5 text-primary" />
                        100% Client-Side • Powered by FFmpeg WASM
                    </Badge>
                    <h1 className="text-3xl sm:text-4xl font-bold tracking-tight">
                        Convert Video
                    </h1>
                    <p className="text-muted-foreground max-w-xl mx-auto text-sm sm:text-base">
                        Convert videos between MP4, WebM, MOV, MKV, and animated
                        GIF directly in your browser.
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
                                accept="video/*"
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
                                        Drop your video here, or click to browse
                                    </p>
                                    <p className="text-sm text-muted-foreground">
                                        Supports MP4, WebM, MOV, MKV, and AVI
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

                            <CardContent className="space-y-5">
                                <div className="space-y-2">
                                    <Label htmlFor="output-format">
                                        Output Format
                                    </Label>
                                    <Select
                                        value={outputFormat}
                                        onValueChange={(val) =>
                                            setOutputFormat(
                                                val as OutputVideoFormat,
                                            )
                                        }
                                    >
                                        <SelectTrigger
                                            id="output-format"
                                            className="w-full"
                                        >
                                            <SelectValue placeholder="Select format" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="mp4">
                                                MP4 (Best compatibility)
                                            </SelectItem>
                                            <SelectItem value="webm">
                                                WebM (Optimized for web)
                                            </SelectItem>
                                            <SelectItem value="mov">
                                                MOV (Apple QuickTime)
                                            </SelectItem>
                                            <SelectItem value="mkv">
                                                MKV (Matroska)
                                            </SelectItem>
                                            <SelectItem value="gif">
                                                GIF (Animated image, max 15 FPS)
                                            </SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="fps">
                                        Frame Rate (FPS)
                                    </Label>
                                    <Select
                                        value={String(fps)}
                                        onValueChange={(val) =>
                                            setFps(Number(val))
                                        }
                                    >
                                        <SelectTrigger
                                            id="fps"
                                            className="w-full"
                                        >
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="12">
                                                12 FPS (Best for GIF)
                                            </SelectItem>
                                            <SelectItem value="24">
                                                24 FPS (Cinematic)
                                            </SelectItem>
                                            <SelectItem value="30">
                                                30 FPS (Standard)
                                            </SelectItem>
                                            <SelectItem value="60">
                                                60 FPS (Smooth)
                                            </SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>

                                {isConverting && (
                                    <div className="space-y-1.5">
                                        <div className="flex justify-between text-xs text-muted-foreground">
                                            <span>
                                                Converting to {outputExt}...
                                            </span>
                                            <span className="font-mono">
                                                {progress}%
                                            </span>
                                        </div>
                                        <div className="h-2 w-full rounded-full bg-muted overflow-hidden">
                                            <div
                                                className="h-full bg-primary transition-all duration-200"
                                                style={{
                                                    width: `${progress}%`,
                                                }}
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
                                            `Convert to ${outputExt}`
                                        )}
                                    </Button>

                                    {convertedFile && (
                                        <Button
                                            variant="outline"
                                            onClick={handleDownload}
                                            className="w-full"
                                        >
                                            <Download className="w-4 h-4 mr-2" />
                                            Download{" "}
                                            {convertedFormat?.toUpperCase() ??
                                                outputExt}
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
                                            Output (
                                            {convertedFormat?.toUpperCase() ??
                                                outputExt}
                                            )
                                        </p>
                                        <p className="text-lg font-semibold font-mono text-primary">
                                            {convertedFile
                                                ? formatBytes(
                                                      convertedFile.size,
                                                  )
                                                : "—"}
                                        </p>
                                    </div>

                                    {convertedFile && (
                                        <Badge
                                            variant="secondary"
                                            className="gap-1.5 py-1.5 px-3"
                                        >
                                            <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                                            Ready
                                        </Badge>
                                    )}
                                </CardContent>
                            </Card>

                            {/* Side-by-Side Previews */}
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <Card className="overflow-hidden">
                                    <CardHeader className="px-4 py-2.5 border-b flex flex-row items-center justify-between space-y-0">
                                        <span className="text-xs font-medium text-muted-foreground">
                                            Original
                                        </span>
                                        <Badge
                                            variant="outline"
                                            className="text-[10px] px-2 py-0"
                                        >
                                            {originalExt}
                                        </Badge>
                                    </CardHeader>
                                    <CardContent className="p-3 bg-muted/30 flex items-center justify-center">
                                        {originalPreview && (
                                            <video
                                                src={originalPreview}
                                                controls
                                                className="w-full rounded-md max-h-[300px] bg-black"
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
                                            variant={
                                                convertedFile
                                                    ? "default"
                                                    : "outline"
                                            }
                                            className="text-[10px] px-2 py-0"
                                        >
                                            {convertedFile
                                                ? convertedFormat?.toUpperCase()
                                                : "Waiting"}
                                        </Badge>
                                    </CardHeader>
                                    <CardContent className="p-3 bg-muted/30 flex items-center justify-center min-h-[200px]">
                                        {isConverting ? (
                                            <div className="flex flex-col items-center gap-2 text-muted-foreground text-sm">
                                                <Loader2 className="w-6 h-6 animate-spin text-primary" />
                                                Encoding ({progress}%)...
                                            </div>
                                        ) : convertedPreview ? (
                                            convertedFormat === "gif" ? (
                                                <img
                                                    src={convertedPreview}
                                                    alt="Converted GIF"
                                                    className="max-h-[300px] max-w-full object-contain rounded-md"
                                                />
                                            ) : (
                                                <video
                                                    src={convertedPreview}
                                                    controls
                                                    className="w-full rounded-md max-h-[300px] bg-black"
                                                />
                                            )
                                        ) : (
                                            <p className="text-xs text-muted-foreground text-center px-4">
                                                Click &ldquo;Convert to{" "}
                                                {outputExt}&rdquo; to see the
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
