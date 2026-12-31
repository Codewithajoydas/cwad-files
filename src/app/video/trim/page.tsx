"use client";

import React, { useState, useRef, useEffect } from "react";
import {
    Upload,
    Download,
    Scissors,
    Loader2,
    Trash2,
    SlidersHorizontal,
    ArrowRight,
    CheckCircle2,
    AlertCircle,
    Clock,
} from "lucide-react";

import trimVideo, {
    formatSeconds,
    parseTimeToSeconds,
} from "../../../../hook/video/trim-video";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Separator } from "@/components/ui/separator";

function formatBytes(bytes: number): string {
    if (bytes === 0) return "0 Bytes";
    const k = 1024;
    const sizes = ["Bytes", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return `${parseFloat((bytes / Math.pow(k, i)).toFixed(2))} ${sizes[i]}`;
}

export default function TrimVideoPage() {
    const fileInputRef = useRef<HTMLInputElement>(null);
    const videoRef = useRef<HTMLVideoElement>(null);

    const [originalFile, setOriginalFile] = useState<File | null>(null);
    const [originalPreview, setOriginalPreview] = useState<string | null>(null);
    const [duration, setDuration] = useState<number>(0);

    const [startTime, setStartTime] = useState<number>(0);
    const [endTime, setEndTime] = useState<number>(10);
    const [startInput, setStartInput] = useState<string>("00:00:00");
    const [endInput, setEndInput] = useState<string>("00:00:10");
    const [fastCopy, setFastCopy] = useState<boolean>(true);

    const [trimmedFile, setTrimmedFile] = useState<File | null>(null);
    const [trimmedPreview, setTrimmedPreview] = useState<string | null>(null);

    const [progress, setProgress] = useState<number>(0);
    const [isTrimming, setIsTrimming] = useState<boolean>(false);
    const [isDragging, setIsDragging] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        return () => {
            if (originalPreview) URL.revokeObjectURL(originalPreview);
            if (trimmedPreview) URL.revokeObjectURL(trimmedPreview);
        };
    }, [originalPreview, trimmedPreview]);

    const handleFileSelect = (file: File | undefined) => {
        if (!file) return;
        if (!file.type.startsWith("video/")) {
            setError("Please select a valid video file (MP4, WebM, MOV).");
            return;
        }

        setError(null);
        if (originalPreview) URL.revokeObjectURL(originalPreview);
        if (trimmedPreview) URL.revokeObjectURL(trimmedPreview);

        setOriginalFile(file);
        setOriginalPreview(URL.createObjectURL(file));
        setTrimmedFile(null);
        setTrimmedPreview(null);
        setDuration(0);
        setStartTime(0);
        setStartInput("00:00:00");
        setProgress(0);
    };

    const handleLoadedMetadata = () => {
        const vid = videoRef.current;
        if (!vid || !Number.isFinite(vid.duration)) return;

        const total = Math.floor(vid.duration);
        setDuration(total);
        setStartTime(0);
        setEndTime(total);
        setStartInput(formatSeconds(0));
        setEndInput(formatSeconds(total));
    };

    const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        setIsDragging(false);
        handleFileSelect(e.dataTransfer.files?.[0]);
    };

    const handleRangeChange = (values: number | readonly number[]) => {
        if (!Array.isArray(values)) return;
        const [newStart, newEnd] = values;
        setStartTime(newStart);
        setEndTime(newEnd);
        setStartInput(formatSeconds(newStart));
        setEndInput(formatSeconds(newEnd));
    };

    const applyStartInput = () => {
        const parsed = parseTimeToSeconds(startInput);
        if (parsed === null || parsed >= endTime) {
            setStartInput(formatSeconds(startTime));
            return;
        }
        const clamped = Math.max(0, Math.min(parsed, duration));
        setStartTime(clamped);
        setStartInput(formatSeconds(clamped));
    };

    const applyEndInput = () => {
        const parsed = parseTimeToSeconds(endInput);
        if (parsed === null || parsed <= startTime) {
            setEndInput(formatSeconds(endTime));
            return;
        }
        const clamped = Math.max(0, Math.min(parsed, duration));
        setEndTime(clamped);
        setEndInput(formatSeconds(clamped));
    };

    const setToCurrentTime = (target: "start" | "end") => {
        const vid = videoRef.current;
        if (!vid) return;
        const current = Math.floor(vid.currentTime);

        if (target === "start" && current < endTime) {
            setStartTime(current);
            setStartInput(formatSeconds(current));
        } else if (target === "end" && current > startTime) {
            setEndTime(current);
            setEndInput(formatSeconds(current));
        }
    };

    const handleTrim = async () => {
        if (!originalFile) return;

        setIsTrimming(true);
        setError(null);
        setProgress(0);

        try {
            const result = await trimVideo({
                file: originalFile,
                startTime,
                endTime,
                fastCopy,
                onProgress: setProgress,
            });

            if (trimmedPreview) URL.revokeObjectURL(trimmedPreview);
            setTrimmedFile(result);
            setTrimmedPreview(URL.createObjectURL(result));
        } catch (err) {
            setError(
                err instanceof Error ? err.message : "Failed to trim video.",
            );
        } finally {
            setIsTrimming(false);
        }
    };

    const handleDownload = () => {
        if (!trimmedFile || !trimmedPreview) return;
        const link = document.createElement("a");
        link.href = trimmedPreview;
        link.download = trimmedFile.name;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    const handleReset = () => {
        if (originalPreview) URL.revokeObjectURL(originalPreview);
        if (trimmedPreview) URL.revokeObjectURL(trimmedPreview);
        setOriginalFile(null);
        setOriginalPreview(null);
        setTrimmedFile(null);
        setTrimmedPreview(null);
        setDuration(0);
        setProgress(0);
        setError(null);
        if (fileInputRef.current) fileInputRef.current.value = "";
    };

    const clipDuration = Math.max(0, endTime - startTime);

    return (
        <div className="min-h-screen bg-background text-foreground py-10 px-4 sm:px-6 lg:px-8">
            <div className="max-w-5xl mx-auto space-y-8">
                {/* Header */}
                <div className="text-center space-y-3">
                    <Badge variant="secondary" className="gap-1.5 px-3 py-1">
                        <Scissors className="w-3.5 h-3.5 text-primary" />
                        100% Client-Side • Powered by FFmpeg WASM
                    </Badge>
                    <h1 className="text-3xl sm:text-4xl font-bold tracking-tight">
                        Trim &amp; Cut Video
                    </h1>
                    <p className="text-muted-foreground max-w-xl mx-auto text-sm sm:text-base">
                        Cut out unwanted parts of your video by selecting exact
                        start and end times directly in your browser.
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
                                        Supports MP4, WebM, and MOV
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
                                    Trim Range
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
                                {/* Dual-Handle Range Slider */}
                                {duration > 0 && (
                                    <div className="space-y-2.5">
                                        <div className="flex items-center justify-between text-xs text-muted-foreground">
                                            <span>Timeline</span>
                                            <span className="font-mono text-primary">
                                                Clip:{" "}
                                                {formatSeconds(clipDuration)}
                                            </span>
                                        </div>
                                        <Slider
                                            min={0}
                                            max={duration}
                                            step={1}
                                            value={[startTime, endTime]}
                                            onValueChange={handleRangeChange}
                                        />
                                    </div>
                                )}

                                {/* Start & End Inputs */}
                                <div className="grid grid-cols-2 gap-3">
                                    <div className="space-y-1.5">
                                        <Label htmlFor="start-time">
                                            Start (HH:MM:SS)
                                        </Label>
                                        <Input
                                            id="start-time"
                                            className="font-mono"
                                            value={startInput}
                                            onChange={(e) =>
                                                setStartInput(e.target.value)
                                            }
                                            onBlur={applyStartInput}
                                            onKeyDown={(e) =>
                                                e.key === "Enter" &&
                                                applyStartInput()
                                            }
                                        />
                                        <Button
                                            type="button"
                                            variant="outline"
                                            size="sm"
                                            className="w-full h-7 text-xs"
                                            onClick={() =>
                                                setToCurrentTime("start")
                                            }
                                        >
                                            <Clock className="w-3 h-3 mr-1" />
                                            Use Current
                                        </Button>
                                    </div>

                                    <div className="space-y-1.5">
                                        <Label htmlFor="end-time">
                                            End (HH:MM:SS)
                                        </Label>
                                        <Input
                                            id="end-time"
                                            className="font-mono"
                                            value={endInput}
                                            onChange={(e) =>
                                                setEndInput(e.target.value)
                                            }
                                            onBlur={applyEndInput}
                                            onKeyDown={(e) =>
                                                e.key === "Enter" &&
                                                applyEndInput()
                                            }
                                        />
                                        <Button
                                            type="button"
                                            variant="outline"
                                            size="sm"
                                            className="w-full h-7 text-xs"
                                            onClick={() =>
                                                setToCurrentTime("end")
                                            }
                                        >
                                            <Clock className="w-3 h-3 mr-1" />
                                            Use Current
                                        </Button>
                                    </div>
                                </div>

                                <Separator />

                                {/* Fast Copy Toggle */}
                                <div className="flex items-center justify-between gap-2">
                                    <div className="space-y-0.5">
                                        <Label
                                            htmlFor="fast-copy"
                                            className="cursor-pointer"
                                        >
                                            Fast Trim (-c copy)
                                        </Label>
                                        <p className="text-[11px] text-muted-foreground">
                                            Instant &amp; lossless. Turn off for
                                            exact frame cuts.
                                        </p>
                                    </div>
                                    <Switch
                                        id="fast-copy"
                                        checked={fastCopy}
                                        onCheckedChange={setFastCopy}
                                    />
                                </div>

                                {isTrimming && (
                                    <div className="space-y-1.5">
                                        <div className="flex justify-between text-xs text-muted-foreground">
                                            <span>Trimming video...</span>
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
                                        onClick={handleTrim}
                                        disabled={isTrimming || duration === 0}
                                        className="w-full"
                                    >
                                        {isTrimming ? (
                                            <>
                                                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                                Trimming...
                                            </>
                                        ) : (
                                            "Trim Video"
                                        )}
                                    </Button>

                                    {trimmedFile && (
                                        <Button
                                            variant="outline"
                                            onClick={handleDownload}
                                            className="w-full"
                                        >
                                            <Download className="w-4 h-4 mr-2" />
                                            Download Trimmed Video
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
                                            Original ({formatSeconds(duration)})
                                        </p>
                                        <p className="text-lg font-semibold font-mono">
                                            {formatBytes(originalFile.size)}
                                        </p>
                                    </div>

                                    <ArrowRight className="w-5 h-5 text-muted-foreground hidden sm:block" />

                                    <div>
                                        <p className="text-xs text-muted-foreground">
                                            Trimmed (
                                            {formatSeconds(clipDuration)})
                                        </p>
                                        <p className="text-lg font-semibold font-mono text-primary">
                                            {trimmedFile
                                                ? formatBytes(trimmedFile.size)
                                                : "—"}
                                        </p>
                                    </div>

                                    {trimmedFile && (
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

                            {/* Original Video Player */}
                            <Card className="overflow-hidden">
                                <CardHeader className="px-4 py-2.5 border-b flex flex-row items-center justify-between space-y-0">
                                    <span className="text-xs font-medium text-muted-foreground">
                                        Source Video
                                    </span>
                                    <span className="text-xs text-muted-foreground truncate max-w-[200px]">
                                        {originalFile.name}
                                    </span>
                                </CardHeader>
                                <CardContent className="p-3 bg-muted/30 flex items-center justify-center">
                                    {originalPreview && (
                                        <video
                                            ref={videoRef}
                                            src={originalPreview}
                                            controls
                                            onLoadedMetadata={
                                                handleLoadedMetadata
                                            }
                                            className="w-full rounded-md max-h-[340px] bg-black"
                                        />
                                    )}
                                </CardContent>
                            </Card>

                            {/* Trimmed Result Player */}
                            {trimmedPreview && trimmedFile && (
                                <Card className="overflow-hidden border-emerald-500/30">
                                    <CardHeader className="px-4 py-2.5 border-b flex flex-row items-center justify-between space-y-0">
                                        <span className="text-xs font-medium text-muted-foreground flex items-center gap-1.5">
                                            <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                                            Trimmed Result (
                                            {formatSeconds(startTime)} –{" "}
                                            {formatSeconds(endTime)})
                                        </span>
                                        <Badge
                                            variant="default"
                                            className="text-[10px] px-2 py-0"
                                        >
                                            Ready
                                        </Badge>
                                    </CardHeader>
                                    <CardContent className="p-3 bg-muted/30 flex items-center justify-center">
                                        <video
                                            src={trimmedPreview}
                                            controls
                                            className="w-full rounded-md max-h-[340px] bg-black"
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
