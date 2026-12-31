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

import trimAudio, { type TrimAudioFormat } from "../../../../hook/audio/trim-audio";
import { formatSeconds, parseTimeToSeconds } from "../../../../hook/video/trim-video";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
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

export default function TrimAudioPage() {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const audioRef = useRef<HTMLAudioElement>(null);

  const [originalFile, setOriginalFile] = useState<File | null>(null);
  const [originalPreview, setOriginalPreview] = useState<string | null>(null);
  const [duration, setDuration] = useState<number>(0);

  const [startTime, setStartTime] = useState<number>(0);
  const [endTime, setEndTime] = useState<number>(30);
  const [startInput, setStartInput] = useState<string>("00:00:00");
  const [endInput, setEndInput] = useState<string>("00:00:30");

  const [format, setFormat] = useState<TrimAudioFormat>("mp3");
  const [fadeOut, setFadeOut] = useState<boolean>(false);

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
    if (!file.type.startsWith("audio/")) {
      setError("Please select a valid audio file (MP3, WAV, OGG, M4A).");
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
    const audio = audioRef.current;
    if (!audio || !Number.isFinite(audio.duration)) return;

    const total = Math.floor(audio.duration);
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

  const handleRangeChange = (value: number | readonly number[]) => {
    const values = Array.isArray(value) ? value : [value];
    const [newStart, newEnd] = values;
    if (newStart === undefined || newEnd === undefined) return;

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
    const audio = audioRef.current;
    if (!audio) return;
    const current = Math.floor(audio.currentTime);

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
      const result = await trimAudio({
        file: originalFile,
        startTime,
        endTime,
        format,
        fadeOut,
        onProgress: setProgress,
      });

      if (trimmedPreview) URL.revokeObjectURL(trimmedPreview);
      setTrimmedFile(result);
      setTrimmedPreview(URL.createObjectURL(result));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to trim audio.");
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
        <div className="text-center space-y-3">
          <Badge variant="secondary" className="gap-1.5 px-3 py-1">
            <Scissors className="w-3.5 h-3.5 text-primary" />
            100% Client-Side • Powered by FFmpeg WASM
          </Badge>
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight">
            Trim Audio
          </h1>
          <p className="text-muted-foreground max-w-xl mx-auto text-sm sm:text-base">
            Cut ringtones or trim clips from any audio file directly in your
            browser.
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
                onChange={(e) => handleFileSelect(e.target.files?.[0])}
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
                    Supports MP3, WAV, OGG, and M4A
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
                {duration > 0 && (
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between text-xs text-muted-foreground">
                      <span>Timeline</span>
                      <span className="font-mono text-primary">
                        Clip: {formatSeconds(clipDuration)}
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

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <Label htmlFor="start-time">Start (HH:MM:SS)</Label>
                    <Input
                      id="start-time"
                      className="font-mono"
                      value={startInput}
                      onChange={(e) => setStartInput(e.target.value)}
                      onBlur={applyStartInput}
                      onKeyDown={(e) => e.key === "Enter" && applyStartInput()}
                    />
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      className="w-full h-7 text-xs"
                      onClick={() => setToCurrentTime("start")}
                    >
                      <Clock className="w-3 h-3 mr-1" />
                      Use Current
                    </Button>
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="end-time">End (HH:MM:SS)</Label>
                    <Input
                      id="end-time"
                      className="font-mono"
                      value={endInput}
                      onChange={(e) => setEndInput(e.target.value)}
                      onBlur={applyEndInput}
                      onKeyDown={(e) => e.key === "Enter" && applyEndInput()}
                    />
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      className="w-full h-7 text-xs"
                      onClick={() => setToCurrentTime("end")}
                    >
                      <Clock className="w-3 h-3 mr-1" />
                      Use Current
                    </Button>
                  </div>
                </div>

                <Separator />

                <div className="space-y-2">
                  <Label htmlFor="output-format">Output Format</Label>
                  <Select
                    value={format}
                    onValueChange={(val) => setFormat(val as TrimAudioFormat)}
                  >
                    <SelectTrigger id="output-format" className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="mp3">MP3</SelectItem>
                      <SelectItem value="wav">WAV (Lossless)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="flex items-center justify-between gap-2">
                  <div className="space-y-0.5">
                    <Label htmlFor="fade-out" className="cursor-pointer">
                      Fade Out (last 2s)
                    </Label>
                    <p className="text-[11px] text-muted-foreground">
                      Smoothly lowers volume at the end of the clip.
                    </p>
                  </div>
                  <Switch
                    id="fade-out"
                    checked={fadeOut}
                    onCheckedChange={setFadeOut}
                  />
                </div>

                {isTrimming && (
                  <div className="space-y-1.5">
                    <div className="flex justify-between text-xs text-muted-foreground">
                      <span>Trimming audio...</span>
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
                      "Trim Audio"
                    )}
                  </Button>

                  {trimmedFile && (
                    <Button
                      variant="outline"
                      onClick={handleDownload}
                      className="w-full"
                    >
                      <Download className="w-4 h-4 mr-2" />
                      Download Trimmed Audio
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
                      Original ({formatSeconds(duration)})
                    </p>
                    <p className="text-lg font-semibold font-mono">
                      {formatBytes(originalFile.size)}
                    </p>
                  </div>

                  <ArrowRight className="w-5 h-5 text-muted-foreground hidden sm:block" />

                  <div>
                    <p className="text-xs text-muted-foreground">
                      Trimmed ({formatSeconds(clipDuration)})
                    </p>
                    <p className="text-lg font-semibold font-mono text-primary">
                      {trimmedFile ? formatBytes(trimmedFile.size) : "—"}
                    </p>
                  </div>

                  {trimmedFile && (
                    <Badge variant="secondary" className="gap-1.5 py-1.5 px-3">
                      <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                      Ready
                    </Badge>
                  )}
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-5 space-y-4">
                  <p className="text-sm font-medium truncate">
                    {originalFile.name}
                  </p>
                  {originalPreview && (
                    <audio
                      ref={audioRef}
                      src={originalPreview}
                      controls
                      onLoadedMetadata={handleLoadedMetadata}
                      className="w-full"
                    />
                  )}
                </CardContent>
              </Card>

              {trimmedPreview && trimmedFile && (
                <Card className="border-emerald-500/30 bg-emerald-500/5">
                  <CardContent className="p-5 space-y-4">
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0" />
                        <p className="text-sm font-medium truncate">
                          {trimmedFile.name} ({formatSeconds(startTime)} –{" "}
                          {formatSeconds(endTime)})
                        </p>
                      </div>
                      <Badge variant="default" className="text-[10px] shrink-0">
                        {format.toUpperCase()}
                      </Badge>
                    </div>
                    <audio src={trimmedPreview} controls className="w-full" />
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