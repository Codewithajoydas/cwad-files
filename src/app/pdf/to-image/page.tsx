"use client";

import React, { useState, useRef, useEffect } from "react";
import {
    Upload,
    Download,
    Image as ImageIcon,
    Loader2,
    Trash2,
    SlidersHorizontal,
    FileText,
    CheckCircle2,
    AlertCircle,
    FolderArchive,
} from "lucide-react";



import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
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
import pdfToImage, { ConvertedPdfPage, PdfOutputImageFormat } from "../../../../hook/pdf/pdf-to-image";

function formatBytes(bytes: number): string {
    if (bytes === 0) return "0 Bytes";
    const k = 1024;
    const sizes = ["Bytes", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return `${parseFloat((bytes / Math.pow(k, i)).toFixed(2))} ${sizes[i]}`;
}

export default function PdfToImagePage() {
    const fileInputRef = useRef<HTMLInputElement>(null);

    const [originalFile, setOriginalFile] = useState<File | null>(null);
    const [format, setFormat] = useState<PdfOutputImageFormat>("png");
    const [dpi, setDpi] = useState<72 | 150 | 300>(150);
    const [quality, setQuality] = useState<number>(90);

    const [pages, setPages] = useState<ConvertedPdfPage[]>([]);
    const [zipFile, setZipFile] = useState<File | null>(null);

    const [progress, setProgress] = useState<number>(0);
    const [isConverting, setIsConverting] = useState<boolean>(false);
    const [isDragging, setIsDragging] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        return () => {
            pages.forEach((p) => URL.revokeObjectURL(p.previewUrl));
        };
    }, [pages]);

    const clearResults = () => {
        pages.forEach((p) => URL.revokeObjectURL(p.previewUrl));
        setPages([]);
        setZipFile(null);
        setProgress(0);
    };

    const handleFileSelect = (file: File | undefined) => {
        if (!file) return;
        if (
            file.type !== "application/pdf" &&
            !file.name.toLowerCase().endsWith(".pdf")
        ) {
            setError("Please select a valid PDF file.");
            return;
        }

        setError(null);
        clearResults();
        setOriginalFile(file);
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
        clearResults();

        try {
            const result = await pdfToImage({
                file: originalFile,
                format,
                dpi,
                quality: quality / 100,
                onProgress: setProgress,
            });

            setPages(result.pages);
            setZipFile(result.zipFile);
        } catch (err) {
            setError(
                err instanceof Error
                    ? err.message
                    : "Failed to convert PDF to images.",
            );
        } finally {
            setIsConverting(false);
        }
    };

    const downloadBlob = (file: File) => {
        const url = URL.createObjectURL(file);
        const link = document.createElement("a");
        link.href = url;
        link.download = file.name;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
    };

    const handleReset = () => {
        clearResults();
        setOriginalFile(null);
        setError(null);
        if (fileInputRef.current) fileInputRef.current.value = "";
    };

    return (
        <div className="min-h-screen bg-background text-foreground py-10 px-4 sm:px-6 lg:px-8">
            <div className="max-w-5xl mx-auto space-y-8">
                {/* Header */}
                <div className="text-center space-y-3">
                    <Badge variant="secondary" className="gap-1.5 px-3 py-1">
                        <ImageIcon className="w-3.5 h-3.5 text-primary" />
                        100% Client-Side • PDF Pages to PNG / JPG
                    </Badge>
                    <h1 className="text-3xl sm:text-4xl font-bold tracking-tight">
                        PDF to Image
                    </h1>
                    <p className="text-muted-foreground max-w-xl mx-auto text-sm sm:text-base">
                        Render every page of your PDF as a high-quality PNG or
                        JPG image directly in your browser.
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
                                accept="application/pdf,.pdf"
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
                                        Drop your PDF here, or click to browse
                                    </p>
                                    <p className="text-sm text-muted-foreground">
                                        Supports PDF documents up to 100 MB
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
                                    Export Options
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
                                        Image Format
                                    </Label>
                                    <Select
                                        value={format}
                                        onValueChange={(val) =>
                                            setFormat(
                                                val as PdfOutputImageFormat,
                                            )
                                        }
                                    >
                                        <SelectTrigger
                                            id="output-format"
                                            className="w-full"
                                        >
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="png">
                                                PNG (Sharp / Lossless)
                                            </SelectItem>
                                            <SelectItem value="jpeg">
                                                JPG (Smaller size)
                                            </SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>

                                <div className="space-y-2">
                                    <Label htmlFor="dpi">
                                        Resolution (DPI)
                                    </Label>
                                    <Select
                                        value={String(dpi)}
                                        onValueChange={(val) =>
                                            setDpi(
                                                Number(val) as 72 | 150 | 300,
                                            )
                                        }
                                    >
                                        <SelectTrigger
                                            id="dpi"
                                            className="w-full"
                                        >
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="72">
                                                72 DPI (Fast / Web)
                                            </SelectItem>
                                            <SelectItem value="150">
                                                150 DPI (Standard — Recommended)
                                            </SelectItem>
                                            <SelectItem value="300">
                                                300 DPI (High / Print Quality)
                                            </SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>

                                {format === "jpeg" && (
                                    <div className="space-y-2.5">
                                        <div className="flex items-center justify-between">
                                            <Label htmlFor="quality">
                                                JPG Quality
                                            </Label>
                                            <span className="text-sm font-mono text-primary">
                                                {quality}%
                                            </span>
                                        </div>
                                        <Slider
                                            id="quality"
                                            min={30}
                                            max={100}
                                            step={5}
                                            value={[quality]}
                                            onValueChange={(val) =>
                                                setQuality(
                                                    typeof val === "number"
                                                        ? val
                                                        : val[0],
                                                )
                                            }
                                        />
                                    </div>
                                )}

                                {isConverting && (
                                    <div className="space-y-1.5">
                                        <div className="flex justify-between text-xs text-muted-foreground">
                                            <span>Rendering pages...</span>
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
                                            `Convert to ${format === "jpeg" ? "JPG" : "PNG"}`
                                        )}
                                    </Button>

                                    {zipFile && (
                                        <Button
                                            variant="outline"
                                            onClick={() =>
                                                downloadBlob(zipFile)
                                            }
                                            className="w-full"
                                        >
                                            <FolderArchive className="w-4 h-4 mr-2" />
                                            Download All as ZIP
                                        </Button>
                                    )}
                                </div>
                            </CardContent>
                        </Card>

                        {/* Preview & Download Grid */}
                        <div className="lg:col-span-2 space-y-4">
                            {pages.length > 0 ? (
                                <>
                                    <Card className="border-emerald-500/30 bg-emerald-500/5">
                                        <CardContent className="p-4 flex flex-wrap items-center justify-between gap-4">
                                            <div className="flex items-center gap-3">
                                                <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0" />
                                                <div>
                                                    <p className="text-sm font-medium">
                                                        Converted {pages.length}{" "}
                                                        page
                                                        {pages.length === 1
                                                            ? ""
                                                            : "s"}
                                                    </p>
                                                    <p className="text-xs text-muted-foreground">
                                                        {originalFile.name} •{" "}
                                                        {zipFile
                                                            ? formatBytes(
                                                                  zipFile.size,
                                                              )
                                                            : ""}
                                                    </p>
                                                </div>
                                            </div>
                                            {zipFile && (
                                                <Button
                                                    size="sm"
                                                    onClick={() =>
                                                        downloadBlob(zipFile)
                                                    }
                                                >
                                                    <Download className="w-4 h-4 mr-1.5" />
                                                    Download ZIP
                                                </Button>
                                            )}
                                        </CardContent>
                                    </Card>

                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                        {pages.map((page) => (
                                            <Card
                                                key={page.pageNumber}
                                                className="overflow-hidden"
                                            >
                                                <CardHeader className="px-4 py-2.5 border-b flex flex-row items-center justify-between space-y-0">
                                                    <span className="text-xs font-medium text-muted-foreground">
                                                        Page {page.pageNumber}
                                                    </span>
                                                    <Badge
                                                        variant="outline"
                                                        className="text-[10px] font-mono"
                                                    >
                                                        {page.width}×
                                                        {page.height}
                                                    </Badge>
                                                </CardHeader>
                                                <CardContent className="p-3 bg-muted/30 flex items-center justify-center aspect-[3/4]">
                                                    <img
                                                        src={page.previewUrl}
                                                        alt={`Page ${page.pageNumber}`}
                                                        className="max-h-full max-w-full object-contain rounded-sm border bg-white"
                                                    />
                                                </CardContent>
                                                <div className="px-3 py-2 border-t flex items-center justify-between gap-2">
                                                    <span className="text-xs text-muted-foreground font-mono">
                                                        {formatBytes(
                                                            page.file.size,
                                                        )}
                                                    </span>
                                                    <Button
                                                        variant="outline"
                                                        size="sm"
                                                        className="h-7 text-xs"
                                                        onClick={() =>
                                                            downloadBlob(
                                                                page.file,
                                                            )
                                                        }
                                                    >
                                                        <Download className="w-3.5 h-3.5 mr-1" />
                                                        Download
                                                    </Button>
                                                </div>
                                            </Card>
                                        ))}
                                    </div>
                                </>
                            ) : (
                                <Card>
                                    <CardContent className="p-8 flex flex-col items-center justify-center text-center gap-4 min-h-[260px]">
                                        <div className="w-16 h-16 rounded-2xl bg-muted flex items-center justify-center">
                                            <FileText className="w-8 h-8 text-primary" />
                                        </div>
                                        <div className="space-y-1 max-w-md">
                                            <p className="font-semibold truncate">
                                                {originalFile.name}
                                            </p>
                                            <p className="text-sm text-muted-foreground">
                                                {formatBytes(originalFile.size)}
                                            </p>
                                        </div>
                                        <p className="text-xs text-muted-foreground max-w-sm">
                                            Choose your output format and DPI,
                                            then click &ldquo;Convert to{" "}
                                            {format === "jpeg" ? "JPG" : "PNG"}
                                            &rdquo;.
                                        </p>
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
