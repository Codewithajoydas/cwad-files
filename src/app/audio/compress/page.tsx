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

import compressAudio, {
  type CompressAudioFormat,
  type CompressBitrate,
} from "../../../../hook/audio/compress-audio";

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

export default function CompressAudioPage() {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [originalFile, setOriginalFile] = useState<File | null>(null);
  const [originalPreview, setOriginalPreview] = useState<string | null>(null);

  const [compressedFile, setCompressedFile] = useState<File | null>(null);
  const [compressedPreview, setCompressedPreview] = useState<string | null>(null);

  const [format, setFormat] = useState<CompressAudioFormat>("mp3");
  const [bitrate, setBitrate] = useState<CompressBitrate>("96k");
  const [channels, setChannels] = useState<1 | 2>(2);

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
    if (!file.type.startsWith("audio/")) {
      setError("Please select a valid audio file (MP3, WAV, FLAC, M4A).");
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
      const result = await compressAudio({
        file: originalFile,
        format,
        bitrate,
        channels,
        onProgress: setProgress,
      });

      if (compressedPreview) URL.revokeObjectURL(compressedPreview);
      setCompressedFile(result);
      setCompressedPreview(URL.createObjectURL(result));
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to compress audio."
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
          ((originalFile.size - compressedFile.size) / originalFile.size) * 100
        )
      : 0;

  return (
    <div className="min-h-screen bg-background text-foreground py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto space-y-8">
        <div className="text-center space-y-3">
          <Badge variant="secondary" className="gap-1.5 px-3 py-1">
            <Music className="w-3.5 h-3.5 text-primary" />
            100% Client-Side • Powered by FFmpeg WASM
          </Badge>
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight">
            Compress Audio
          </h1>
          <p className="text-muted-foreground max-w-xl mx-auto text-sm sm:text-base">
            Lower audio bitrate and file size for podcasts, emails, or WhatsApp
            sharing directly in your browser.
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
                    Supports MP3, WAV, FLAC, and M4A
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
                <div className="space-y-2">
                  <Label htmlFor="output-format">Output Format</Label>
                  <Select
                    value={format}
                    onValueChange={(val) =>
                      setFormat(val as CompressAudioFormat)
                    }
                  >
                    <SelectTrigger id="output-format" className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="mp3">MP3</SelectItem>
                      <SelectItem value="m4a">M4A / AAC</SelectItem>
                      <SelectItem value="ogg">OGG</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="bitrate">Target Bitrate</Label>
                  <Select
                    value={bitrate}
                    onValueChange={(val) => setBitrate(val as CompressBitrate)}
                  >
                    <SelectTrigger id="bitrate" className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="48k">
                        48 kbps (Smallest / Voice note)
                      </SelectItem>
                      <SelectItem value="64k">64 kbps (Podcast voice)</SelectItem>
                      <SelectItem value="96k">
                        96 kbps (Balanced — Recommended)
                      </SelectItem>
                      <SelectItem value="128k">
                        128 kbps (Better music quality)
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="channels">Audio Channels</Label>
                  <Select
                    value={String(channels)}
                    onValueChange={(val) => setChannels(Number(val) as 1 | 2)}
                  >
                    <SelectTrigger id="channels" className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="1">
                        Mono (1 channel — smaller size)
                      </SelectItem>
                      <SelectItem value="2">Stereo (2 channels)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {isCompressing && (
                  <div className="space-y-1.5">
                    <div className="flex justify-between text-xs text-muted-foreground">
                      <span>Compressing audio...</span>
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
                      "Compress Audio"
                    )}
                  </Button>

                  {compressedFile && (
                    <Button
                      variant="outline"
                      onClick={handleDownload}
                      className="w-full"
                    >
                      <Download className="w-4 h-4 mr-2" />
                      Download Compressed Audio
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
                      {compressedFile ? formatBytes(compressedFile.size) : "—"}
                    </p>
                  </div>

                  {compressedFile && (
                    <Badge variant="secondary" className="gap-1.5 py-1.5 px-3">
                      <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                      {savingsPercent > 0
                        ? `Saved ${savingsPercent}%`
                        : "Already optimal"}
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
                    <audio src={originalPreview} controls className="w-full" />
                  )}
                </CardContent>
              </Card>

              {compressedPreview && compressedFile && (
                <Card className="border-emerald-500/30 bg-emerald-500/5">
                  <CardContent className="p-5 space-y-4">
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0" />
                        <p className="text-sm font-medium truncate">
                          {compressedFile.name}
                        </p>
                      </div>
                      <Badge variant="default" className="text-[10px] shrink-0">
                        {format.toUpperCase()}
                      </Badge>
                    </div>
                    <audio
                      src={compressedPreview}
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