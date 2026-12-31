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
    Music,
} from "lucide-react";

import convertAudio, {
    type AudioConvertFormat,
    type AudioBitrate,
    type AudioSampleRate,
} from "../../../../hook/audio/convert-audio";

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

export default function ConvertAudioPage() {
    const fileInputRef = useRef<HTMLInputElement>(null);

    const [originalFile, setOriginalFile] = useState<File | null>(null);
    const [originalPreview, setOriginalPreview] = useState<string | null>(null);

    const [convertedFile, setConvertedFile] = useState<File | null>(null);
    const [convertedPreview, setConvertedPreview] = useState<string | null>(
        null,
    );
    const [convertedFormat, setConvertedFormat] =
        useState<AudioConvertFormat | null>(null);

    const [format, setFormat] = useState<AudioConvertFormat>("mp3");
    const [bitrate, setBitrate] = useState<AudioBitrate>("192k");
    const [sampleRate, setSampleRate] = useState<AudioSampleRate>(44100);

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
        if (!file.type.startsWith("audio/")) {
            setError(
                "Please select a valid audio file (MP3, WAV, OGG, FLAC, M4A).",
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
            const result = await convertAudio({
                file: originalFile,
                format,
                bitrate,
                sampleRate,
                onProgress: setProgress,
            });

            if (convertedPreview) URL.revokeObjectURL(convertedPreview);
            setConvertedFile(result);
            setConvertedPreview(URL.createObjectURL(result));
            setConvertedFormat(format);
        } catch (err) {
            setError(
                err instanceof Error ? err.message : "Failed to convert audio.",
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
        originalFile?.name.split(".").pop()?.toUpperCase() || "AUDIO";
    const outputExt = format.toUpperCase();

    return (
        <div className="min-h-screen bg-background text-foreground py-10 px-4 sm:px-6 lg:px-8">
            <div className="max-w-5xl mx-auto space-y-8">
                <div className="text-center space-y-3">
                    <Badge variant="secondary" className="gap-1.5 px-3 py-1">
                        <RefreshCw className="w-3.5 h-3.5 text-primary" />
                        100% Client-Side • Powered by FFmpeg WASM
                    </Badge>
                    <h1 className="text-3xl sm:text-4xl font-bold tracking-tight">
                        Convert Audio
                    </h1>
                    <p className="text-muted-foreground max-w-xl mx-auto text-sm sm:text-base">
                        Convert audio between MP3, WAV, OGG, and M4A directly in
                        your browser.
                    </p>
                </div>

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
                                accept="audio/*"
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
                                        Drop your audio here, or click to browse
                                    </p>
                                    <p className="text-sm text-muted-foreground">
                                        Supports MP3, WAV, OGG, FLAC, AAC, and
                                        M4A
                                    </p>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                ) : (
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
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
                                        value={format}
                                        onValueChange={(val) =>
                                            setFormat(val as AudioConvertFormat)
                                        }
                                    >
                                        <SelectTrigger
                                            id="output-format"
                                            className="w-full"
                                        >
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="mp3">
                                                MP3 (Best compatibility)
                                            </SelectItem>
                                            <SelectItem value="wav">
                                                WAV (Lossless / Uncompressed)
                                            </SelectItem>
                                            <SelectItem value="ogg">
                                                OGG (Open format)
                                            </SelectItem>
                                            <SelectItem value="m4a">
                                                M4A / AAC (Compact)
                                            </SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>

                                {format !== "wav" && (
                                    <div className="space-y-2">
                                        <Label htmlFor="bitrate">Bitrate</Label>
                                        <Select
                                            value={bitrate}
                                            onValueChange={(val) =>
                                                setBitrate(val as AudioBitrate)
                                            }
                                        >
                                            <SelectTrigger
                                                id="bitrate"
                                                className="w-full"
                                            >
                                                <SelectValue />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="96k">
                                                    96 kbps (Voice)
                                                </SelectItem>
                                                <SelectItem value="128k">
                                                    128 kbps (Standard)
                                                </SelectItem>
                                                <SelectItem value="192k">
                                                    192 kbps (High —
                                                    Recommended)
                                                </SelectItem>
                                                <SelectItem value="256k">
                                                    256 kbps
                                                </SelectItem>
                                                <SelectItem value="320k">
                                                    320 kbps (Studio quality)
                                                </SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </div>
                                )}

                                <div className="space-y-2">
                                    <Label htmlFor="sample-rate">
                                        Sample Rate
                                    </Label>
                                    <Select
                                        value={String(sampleRate)}
                                        onValueChange={(val) =>
                                            setSampleRate(
                                                Number(val) as AudioSampleRate,
                                            )
                                        }
                                    >
                                        <SelectTrigger
                                            id="sample-rate"
                                            className="w-full"
                                        >
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="22050">
                                                22050 Hz (Small)
                                            </SelectItem>
                                            <SelectItem value="44100">
                                                44100 Hz (CD Standard)
                                            </SelectItem>
                                            <SelectItem value="48000">
                                                48000 Hz (Video/Pro)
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

                        <div className="lg:col-span-2 space-y-4">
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

                            <Card>
                                <CardContent className="p-5 space-y-4">
                                    <div className="flex items-center justify-between gap-3">
                                        <div className="flex items-center gap-2.5 min-w-0">
                                            <Music className="w-5 h-5 text-primary shrink-0" />
                                            <p className="text-sm font-medium truncate">
                                                {originalFile.name}
                                            </p>
                                        </div>
                                        <Badge
                                            variant="outline"
                                            className="text-[10px] shrink-0"
                                        >
                                            {originalExt}
                                        </Badge>
                                    </div>
                                    {originalPreview && (
                                        <audio
                                            src={originalPreview}
                                            controls
                                            className="w-full"
                                        />
                                    )}
                                </CardContent>
                            </Card>

                            {convertedPreview && convertedFile && (
                                <Card className="border-emerald-500/30 bg-emerald-500/5">
                                    <CardContent className="p-5 space-y-4">
                                        <div className="flex items-center justify-between gap-3">
                                            <div className="flex items-center gap-2.5 min-w-0">
                                                <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0" />
                                                <p className="text-sm font-medium truncate">
                                                    {convertedFile.name}
                                                </p>
                                            </div>
                                            <Badge
                                                variant="default"
                                                className="text-[10px] shrink-0"
                                            >
                                                {convertedFormat?.toUpperCase()}
                                            </Badge>
                                        </div>
                                        <audio
                                            src={convertedPreview}
                                            controls
                                            className="w-full"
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
