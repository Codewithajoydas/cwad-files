"use client";

import React, { useState, useRef, useEffect } from "react";
import {
  Upload,
  Download,
  Music,
  Loader2,
  Trash2,
  SlidersHorizontal,
  ArrowRight,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";

import extractAudio, {
  type OutputAudioFormat,
  type AudioBitrate,
} from "../../../../hook/video/extract-audio";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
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

export default function VideoToAudioPage() {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [originalFile, setOriginalFile] = useState<File | null>(null);
  const [originalPreview, setOriginalPreview] = useState<string | null>(null);

  const [audioFile, setAudioFile] = useState<File | null>(null);
  const [audioPreview, setAudioPreview] = useState<string | null>(null);
  const [extractedFormat, setExtractedFormat] =
    useState<OutputAudioFormat | null>(null);

  const [format, setFormat] = useState<OutputAudioFormat>("mp3");
  const [bitrate, setBitrate] = useState<AudioBitrate>("192k");

  const [progress, setProgress] = useState<number>(0);
  const [isExtracting, setIsExtracting] = useState<boolean>(false);
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      if (originalPreview) URL.revokeObjectURL(originalPreview);
      if (audioPreview) URL.revokeObjectURL(audioPreview);
    };
  }, [originalPreview, audioPreview]);

  const handleFileSelect = (file: File | undefined) => {
    if (!file) return;
    if (!file.type.startsWith("video/")) {
      setError("Please select a valid video file (MP4, WebM, MOV, MKV).");
      return;
    }

    setError(null);
    if (originalPreview) URL.revokeObjectURL(originalPreview);
    if (audioPreview) URL.revokeObjectURL(audioPreview);

    setOriginalFile(file);
    setOriginalPreview(URL.createObjectURL(file));
    setAudioFile(null);
    setAudioPreview(null);
    setExtractedFormat(null);
    setProgress(0);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    handleFileSelect(e.dataTransfer.files?.[0]);
  };

  const handleExtract = async () => {
    if (!originalFile) return;

    setIsExtracting(true);
    setError(null);
    setProgress(0);

    try {
      const result = await extractAudio({
        file: originalFile,
        format,
        bitrate,
        onProgress: setProgress,
      });

      if (audioPreview) URL.revokeObjectURL(audioPreview);
      setAudioFile(result);
      setAudioPreview(URL.createObjectURL(result));
      setExtractedFormat(format);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to extract audio."
      );
    } finally {
      setIsExtracting(false);
    }
  };

  const handleDownload = () => {
    if (!audioFile || !audioPreview) return;
    const link = document.createElement("a");
    link.href = audioPreview;
    link.download = audioFile.name;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleReset = () => {
    if (originalPreview) URL.revokeObjectURL(originalPreview);
    if (audioPreview) URL.revokeObjectURL(audioPreview);
    setOriginalFile(null);
    setOriginalPreview(null);
    setAudioFile(null);
    setAudioPreview(null);
    setExtractedFormat(null);
    setProgress(0);
    setError(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const outputLabel = format.toUpperCase();

  return (
    <div className="min-h-screen bg-background text-foreground py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto space-y-8">
        {/* Header */}
        <div className="text-center space-y-3">
          <Badge variant="secondary" className="gap-1.5 px-3 py-1">
            <Music className="w-3.5 h-3.5 text-primary" />
            100% Client-Side • Powered by FFmpeg WASM
          </Badge>
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight">
            Extract Audio from Video
          </h1>
          <p className="text-muted-foreground max-w-xl mx-auto text-sm sm:text-base">
            Pull the audio track from any video file and save it as MP3, WAV, or
            AAC directly in your browser.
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
                onChange={(e) => handleFileSelect(e.target.files?.[0])}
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
                    Supports MP4, MOV, MKV, and WebM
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
                  Audio Options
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
                  <Label htmlFor="audio-format">Output Format</Label>
                  <Select
                    value={format}
                    onValueChange={(val) => setFormat(val as OutputAudioFormat)}
                  >
                    <SelectTrigger id="audio-format" className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="mp3">
                        MP3 (Best compatibility)
                      </SelectItem>
                      <SelectItem value="wav">
                        WAV (Lossless / Uncompressed)
                      </SelectItem>
                      <SelectItem value="aac">
                        AAC / M4A (Compact &amp; crisp)
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {format !== "wav" && (
                  <div className="space-y-2">
                    <Label htmlFor="bitrate">Audio Bitrate</Label>
                    <Select
                      value={bitrate}
                      onValueChange={(val) => setBitrate(val as AudioBitrate)}
                    >
                      <SelectTrigger id="bitrate" className="w-full">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="96k">
                          96 kbps (Voice / Smallest)
                        </SelectItem>
                        <SelectItem value="128k">
                          128 kbps (Standard)
                        </SelectItem>
                        <SelectItem value="192k">
                          192 kbps (High — Recommended)
                        </SelectItem>
                        <SelectItem value="320k">
                          320 kbps (Studio quality)
                        </SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                )}

                {isExtracting && (
                  <div className="space-y-1.5">
                    <div className="flex justify-between text-xs text-muted-foreground">
                      <span>Extracting {outputLabel}...</span>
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
                    onClick={handleExtract}
                    disabled={isExtracting}
                    className="w-full"
                  >
                    {isExtracting ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        Extracting...
                      </>
                    ) : (
                      `Extract as ${outputLabel}`
                    )}
                  </Button>

                  {audioFile && (
                    <Button
                      variant="outline"
                      onClick={handleDownload}
                      className="w-full"
                    >
                      <Download className="w-4 h-4 mr-2" />
                      Download {extractedFormat?.toUpperCase() ?? outputLabel}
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
                      Source Video
                    </p>
                    <p className="text-lg font-semibold font-mono">
                      {formatBytes(originalFile.size)}
                    </p>
                  </div>

                  <ArrowRight className="w-5 h-5 text-muted-foreground hidden sm:block" />

                  <div>
                    <p className="text-xs text-muted-foreground">
                      Extracted Audio (
                      {extractedFormat?.toUpperCase() ?? outputLabel})
                    </p>
                    <p className="text-lg font-semibold font-mono text-primary">
                      {audioFile ? formatBytes(audioFile.size) : "—"}
                    </p>
                  </div>

                  {audioFile && (
                    <Badge variant="secondary" className="gap-1.5 py-1.5 px-3">
                      <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                      Ready
                    </Badge>
                  )}
                </CardContent>
              </Card>

              {/* Source Video Card */}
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
                      src={originalPreview}
                      controls
                      className="w-full rounded-md max-h-[300px] bg-black"
                    />
                  )}
                </CardContent>
              </Card>

              {/* Extracted Audio Player */}
              {audioPreview && audioFile && (
                <Card className="border-emerald-500/30 bg-emerald-500/5">
                  <CardContent className="p-5 space-y-4">
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0" />
                        <p className="text-sm font-medium truncate">
                          {audioFile.name}
                        </p>
                      </div>
                      <Badge variant="default" className="text-[10px] shrink-0">
                        {extractedFormat?.toUpperCase()}
                      </Badge>
                    </div>
                    <audio src={audioPreview} controls className="w-full" />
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