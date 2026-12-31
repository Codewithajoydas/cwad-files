"use client";

import React, { useState, useRef, useEffect } from "react";
import {
    Upload,
    Download,
    Video,
    Loader2,
    Trash2,
    SlidersHorizontal,
    ArrowRight,
    CheckCircle2,
    AlertCircle,
} from "lucide-react";

import compressVideo, {
    type VideoPreset,
} from "../../../../hook/video/compress-video";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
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

function formatBytes(bytes: number): string {
    if (bytes === 0) return "0 Bytes";
    const k = 1024;
    const sizes = ["Bytes", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return `${parseFloat((bytes / Math.pow(k, i)).toFixed(2))} ${sizes[i]}`;
}

export default function CompressVideoPage() {
    const fileInputRef = useRef<HTMLInputElement>(null);

    const [originalFile, setOriginalFile] = useState<File | null>(null);
    const [originalPreview, setOriginalPreview] = useState<string | null>(null);

    const [compressedFile, setCompressedFile] = useState<File | null>(null);
    const [compressedPreview, setCompressedPreview] = useState<string | null>(
        null,
    );

    const [crf, setCrf] = useState<number>(28);
    const [preset, setPreset] = useState<VideoPreset>("fast");
    const [removeAudio, setRemoveAudio] = useState<boolean>(false);

    const [progress, setProgress] = useState<number>(0);
    const [isCompressing, setIsCompressing] = useState<boolean>(false);
    const [isDragging, setIsDragging] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        return () => {
            if (originalPreview) URL.revokeObjectURL(originalPreview);
            if (compressedPreview) URL.revokeObjectURL(compressedPreview);
        };
    }, [originalPreview, compressedPreview]);

    const handleFileSelect = (file: File | undefined) => {
        if (!file) return;
        if (!file.type.startsWith("video/")) {
            setError(
                "Please select a valid video file (MP4, WebM, MOV, MKV, etc.).",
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
            const result = await compressVideo({
                file: originalFile,
                crf,
                preset,
                removeAudio,
                onProgress: setProgress,
            });

            if (compressedPreview) URL.revokeObjectURL(compressedPreview);
            setCompressedFile(result);
            setCompressedPreview(URL.createObjectURL(result));
        } catch (err) {
            setError(
                err instanceof Error
                    ? err.message
                    : "Failed to compress video.",
            );
        } finally {
            setIsCompressing(false);
        }
    };

    const handleDownload = () => {
        if (!compressedFile || !compressedPreview) return;
        const link = document.createElement("a");
        link.href = compressedPreview;
        link.download = compressedFile.name;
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
        setProgress(0);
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
                        <Video className="w-3.5 h-3.5 text-primary" />
                        100% Client-Side • Powered by FFmpeg WASM
                    </Badge>
                    <h1 className="text-3xl sm:text-4xl font-bold tracking-tight">
                        Compress Video
                    </h1>
                    <p className="text-muted-foreground max-w-xl mx-auto text-sm sm:text-base">
                        Reduce video file size directly in your browser using
                        smart H.264 CRF compression.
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

                            <CardContent className="space-y-5">
                                {/* CRF Slider */}
                                <div className="space-y-2.5">
                                    <div className="flex items-center justify-between">
                                        <Label htmlFor="crf">
                                            Quality (CRF)
                                        </Label>
                                        <span className="text-sm font-mono text-primary">
                                            {crf}
                                        </span>
                                    </div>
                                    <Slider
                                        id="crf"
                                        min={18}
                                        max={40}
                                        step={1}
                                        value={[crf]}
                                        onValueChange={(val) =>
                                            setCrf(typeof val === "number" ? val : val[0])
                                        }
                                    />
                                    <div className="flex justify-between text-[10px] text-muted-foreground">
                                        <span>18 (Higher quality)</span>
                                        <span>40 (Smallest size)</span>
                                    </div>
                                </div>

                                {/* Preset Selector */}
                                <div className="space-y-2">
                                    <Label htmlFor="preset">
                                        Encoding Speed Preset
                                    </Label>
                                    <Select
                                        value={preset}
                                        onValueChange={(val) =>
                                            setPreset(val as VideoPreset)
                                        }
                                    >
                                        <SelectTrigger
                                            id="preset"
                                            className="w-full"
                                        >
                                            <SelectValue placeholder="Select preset" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="ultrafast">
                                                Ultrafast (Largest file)
                                            </SelectItem>
                                            <SelectItem value="superfast">
                                                Superfast
                                            </SelectItem>
                                            <SelectItem value="veryfast">
                                                Veryfast
                                            </SelectItem>
                                            <SelectItem value="fast">
                                                Fast (Recommended)
                                            </SelectItem>
                                            <SelectItem value="medium">
                                                Medium (Better compression)
                                            </SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>

                                <Separator />

                                {/* Remove Audio Toggle */}
                                <div className="flex items-center justify-between">
                                    <Label
                                        htmlFor="remove-audio"
                                        className="cursor-pointer"
                                    >
                                        Remove Audio Track
                                    </Label>
                                    <Switch
                                        id="remove-audio"
                                        checked={removeAudio}
                                        onCheckedChange={setRemoveAudio}
                                    />
                                </div>

                                {isCompressing && (
                                    <div className="space-y-1.5">
                                        <div className="flex justify-between text-xs text-muted-foreground">
                                            <span>Compressing video...</span>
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
                                            "Compress Video"
                                        )}
                                    </Button>

                                    {compressedFile && (
                                        <Button
                                            variant="outline"
                                            onClick={handleDownload}
                                            className="w-full"
                                        >
                                            <Download className="w-4 h-4 mr-2" />
                                            Download MP4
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

                            {/* Side-by-Side Video Players */}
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
                                    <CardContent className="p-3 bg-muted/30 flex items-center justify-center min-h-[200px]">
                                        {isCompressing ? (
                                            <div className="flex flex-col items-center gap-2 text-muted-foreground text-sm">
                                                <Loader2 className="w-6 h-6 animate-spin text-primary" />
                                                Encoding ({progress}%)...
                                            </div>
                                        ) : compressedPreview ? (
                                            <video
                                                src={compressedPreview}
                                                controls
                                                className="w-full rounded-md max-h-[300px] bg-black"
                                            />
                                        ) : (
                                            <p className="text-xs text-muted-foreground text-center px-4">
                                                Click &ldquo;Compress
                                                Video&rdquo; to see the result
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
