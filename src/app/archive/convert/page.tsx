"use client";

import React, { useState, useRef } from "react";
import {
  Upload,
  Download,
  FolderArchive,
  Loader2,
  Trash2,
  SlidersHorizontal,
  ArrowRight,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";

import {
  convertArchive,
  type ArchiveFormat,
} from "../../../../hook/archive/archive-convert";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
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

export default function ArchiveConvertPage() {
  const inputRef = useRef<HTMLInputElement>(null);

  const [sourceFile, setSourceFile] = useState<File | null>(null);
  const [targetFormat, setTargetFormat] = useState<ArchiveFormat>("tar.gz");
  const [compressionLevel, setCompressionLevel] = useState<number>(6);

  const [outputFile, setOutputFile] = useState<File | null>(null);
  const [entryCount, setEntryCount] = useState<number>(0);

  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [isConverting, setIsConverting] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const handleSelect = (file?: File) => {
    if (!file) return;
    const lower = file.name.toLowerCase();
    const valid =
      lower.endsWith(".zip") ||
      lower.endsWith(".tar") ||
      lower.endsWith(".gz") ||
      lower.endsWith(".tgz");

    if (!valid) {
      setError("Please upload a .zip, .tar, .tar.gz, .tgz, or .gz archive.");
      return;
    }

    setError(null);
    setSourceFile(file);
    setOutputFile(null);
    setEntryCount(0);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    handleSelect(e.dataTransfer.files?.[0]);
  };

  const handleConvert = async () => {
    if (!sourceFile) return;
    setIsConverting(true);
    setError(null);

    try {
      const result = await convertArchive(
        sourceFile,
        targetFormat,
        compressionLevel
      );
      setOutputFile(result.file);
      setEntryCount(result.entryCount);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to convert archive."
      );
    } finally {
      setIsConverting(false);
    }
  };

  const handleDownload = () => {
    if (!outputFile) return;
    const url = URL.createObjectURL(outputFile);
    const a = document.createElement("a");
    a.href = url;
    a.download = outputFile.name;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleReset = () => {
    setSourceFile(null);
    setOutputFile(null);
    setEntryCount(0);
    setError(null);
    if (inputRef.current) inputRef.current.value = "";
  };

  return (
    <div className="min-h-screen bg-background text-foreground py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto space-y-8">
        {/* Header */}
        <div className="text-center space-y-3">
          <Badge variant="secondary" className="gap-1.5 px-3 py-1">
            <FolderArchive className="w-3.5 h-3.5 text-primary" />
            100% Client-Side • Zero Upload
          </Badge>
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight">
            Archive Converter
          </h1>
          <p className="text-muted-foreground max-w-xl mx-auto text-sm sm:text-base">
            Convert compressed archives between ZIP, TAR, TAR.GZ, and GZ
            directly in your browser.
          </p>
        </div>

        {/* Upload Zone */}
        {!sourceFile ? (
          <Card
            onClick={() => inputRef.current?.click()}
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
                ref={inputRef}
                type="file"
                accept=".zip,.tar,.gz,.tgz"
                className="hidden"
                onChange={(e) => handleSelect(e.target.files?.[0])}
              />
              <div className="flex flex-col items-center gap-4">
                <div className="w-14 h-14 rounded-xl bg-muted flex items-center justify-center">
                  <Upload className="w-7 h-7 text-primary" />
                </div>
                <div className="space-y-1">
                  <p className="text-lg font-medium">
                    Drop your archive here, or click to browse
                  </p>
                  <p className="text-sm text-muted-foreground">
                    Supports .zip, .tar, .tar.gz, .tgz, and .gz
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Options */}
            <Card>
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
                <div className="space-y-1">
                  <p className="text-xs text-muted-foreground">Source Archive</p>
                  <p className="text-sm font-medium truncate">{sourceFile.name}</p>
                  <p className="text-xs text-muted-foreground font-mono">
                    {formatBytes(sourceFile.size)}
                  </p>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="target-format">Output Format</Label>
                  <Select
                    value={targetFormat}
                    onValueChange={(v) => {
                      setTargetFormat(v as ArchiveFormat);
                      setOutputFile(null);
                    }}
                  >
                    <SelectTrigger id="target-format" className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="zip">ZIP (.zip)</SelectItem>
                      <SelectItem value="tar">TAR (.tar)</SelectItem>
                      <SelectItem value="tar.gz">TAR.GZ (.tar.gz)</SelectItem>
                      <SelectItem value="gz">GZip (.gz)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {targetFormat === "zip" && (
                  <div className="space-y-2">
                    <div className="flex justify-between text-xs">
                      <Label>Compression Level</Label>
                      <span className="font-mono text-primary">
                        {compressionLevel}
                      </span>
                    </div>
                    <Slider
                      min={0}
                      max={9}
                      step={1}
                      value={[compressionLevel]}
                      onValueChange={(value) => {
                        const nextLevel = typeof value === "number" ? value : value[0];
                        setCompressionLevel(nextLevel);
                      }}
                    />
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
                    `Convert to .${targetFormat}`
                  )}
                </Button>
              </CardContent>
            </Card>

            {/* Result Card */}
            <Card className="flex flex-col justify-between">
              <CardHeader>
                <CardTitle className="text-base font-semibold">
                  Output Summary
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="flex items-center justify-between gap-4 rounded-lg border bg-muted/30 p-4">
                  <div>
                    <p className="text-xs text-muted-foreground">Original</p>
                    <p className="text-lg font-semibold font-mono">
                      {formatBytes(sourceFile.size)}
                    </p>
                  </div>
                  <ArrowRight className="w-5 h-5 text-muted-foreground" />
                  <div>
                    <p className="text-xs text-muted-foreground">
                      Converted (.{targetFormat})
                    </p>
                    <p className="text-lg font-semibold font-mono text-primary">
                      {outputFile ? formatBytes(outputFile.size) : "—"}
                    </p>
                  </div>
                </div>

                {outputFile ? (
                  <div className="space-y-4">
                    <div className="flex items-center gap-2 text-sm text-emerald-600 dark:text-emerald-400">
                      <CheckCircle2 className="w-4 h-4 shrink-0" />
                      <span>
                        Ready — {entryCount} file{entryCount === 1 ? "" : "s"}{" "}
                        packed into <strong>{outputFile.name}</strong>
                      </span>
                    </div>
                    <Button
                      variant="outline"
                      onClick={handleDownload}
                      className="w-full"
                    >
                      <Download className="w-4 h-4 mr-2" />
                      Download {outputFile.name}
                    </Button>
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground text-center py-4">
                    Choose an output format and click Convert to generate your
                    archive.
                  </p>
                )}
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
}