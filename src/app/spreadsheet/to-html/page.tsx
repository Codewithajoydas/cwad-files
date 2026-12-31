// app/spreadsheet/to-html/page.tsx
"use client";

import React, { useState, useRef } from "react";
import {
    Upload,
    Download,
    Table,
    Copy,
    Check,
    Trash2,
    SlidersHorizontal,
    Code2,
    Eye,
    AlertCircle,
} from "lucide-react";

import {
    readWorkbook,
    getSheetNames,
    convertWorkbookFormat,
} from "../../../../hook/spreadsheet/excel-utils";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";

function wrapWithStyles(rawHtml: string, title: string): string {
    return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${title}</title>
  <style>
    body {
      font-family: system-ui, -apple-system, sans-serif;
      padding: 24px;
      color: #18181b;
      background: #fafafa;
    }
    table {
      width: 100%;
      border-collapse: collapse;
      background: #ffffff;
      font-size: 14px;
    }
    th, td {
      border: 1px solid #e4e4e7;
      padding: 8px 12px;
      text-align: left;
    }
    tr:first-child td, th {
      background: #f4f4f5;
      font-weight: 600;
    }
    tr:nth-child(even) td {
      background: #fcfcfd;
    }
  </style>
</head>
<body>
${rawHtml}
</body>
</html>`;
}

function extractTableMarkup(fullHtml: string): string {
    const match = fullHtml.match(/<table[\s\S]*?<\/table>/i);
    return match ? match[0] : fullHtml;
}

export default function ExcelToHtmlPage() {
    const fileInputRef = useRef<HTMLInputElement>(null);

    const [file, setFile] = useState<File | null>(null);
    const [sheets, setSheets] = useState<string[]>([]);
    const [sheetIndex, setSheetIndex] = useState<number>(0);
    const [includeStyles, setIncludeStyles] = useState<boolean>(true);

    const [htmlOutput, setHtmlOutput] = useState<string>("");
    const [previewHtml, setPreviewHtml] = useState<string>("");
    const [viewMode, setViewMode] = useState<"preview" | "code">("preview");
    const [copied, setCopied] = useState<boolean>(false);
    const [isDragging, setIsDragging] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);

    const generateHtml = async (
        targetFile: File,
        targetSheetIndex: number,
        withStyles: boolean,
    ) => {
        try {
            setError(null);
            const outFile = await convertWorkbookFormat(
                targetFile,
                "html",
                targetSheetIndex,
            );
            const fullText = await outFile.text();
            const tableOnly = extractTableMarkup(fullText);

            setPreviewHtml(tableOnly);
            setHtmlOutput(
                withStyles
                    ? wrapWithStyles(
                          tableOnly,
                          targetFile.name.replace(/\.[^/.]+$/, ""),
                      )
                    : tableOnly,
            );
        } catch (err) {
            setError(
                err instanceof Error
                    ? err.message
                    : "Failed to convert file to HTML.",
            );
        }
    };

    const handleFileSelect = async (selected?: File) => {
        if (!selected) return;
        setFile(selected);
        setCopied(false);

        try {
            setError(null);
            const wb = await readWorkbook(selected);
            const names = getSheetNames(wb);
            setSheets(names);
            setSheetIndex(0);
            await generateHtml(selected, 0, includeStyles);
        } catch (err) {
            setError(
                err instanceof Error
                    ? err.message
                    : "Could not read spreadsheet. Please upload a valid .xlsx, .xls, or .csv file.",
            );
        }
    };

    const handleSheetChange = async (val: string | null) => {
        if (val === null) return;
        const idx = Number(val);
        setSheetIndex(idx);
        if (file) await generateHtml(file, idx, includeStyles);
    };

    const handleStylesToggle = async (checked: boolean) => {
        setIncludeStyles(checked);
        if (file) await generateHtml(file, sheetIndex, checked);
    };

    const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        setIsDragging(false);
        handleFileSelect(e.dataTransfer.files?.[0]);
    };

    const handleCopy = async () => {
        if (!htmlOutput) return;
        await navigator.clipboard.writeText(htmlOutput);
        setCopied(true);
        setTimeout(() => setCopied(false), 1800);
    };

    const handleDownload = () => {
        if (!htmlOutput || !file) return;
        const baseName = file.name.replace(/\.[^/.]+$/, "") || "table";
        const blob = new Blob([htmlOutput], {
            type: "text/html;charset=utf-8",
        });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `${baseName}.html`;
        a.click();
        URL.revokeObjectURL(url);
    };

    const handleReset = () => {
        setFile(null);
        setSheets([]);
        setSheetIndex(0);
        setHtmlOutput("");
        setPreviewHtml("");
        setError(null);
        setCopied(false);
        if (fileInputRef.current) fileInputRef.current.value = "";
    };

    return (
        <div className="min-h-screen bg-background text-foreground py-10 px-4 sm:px-6 lg:px-8">
            <div className="max-w-5xl mx-auto space-y-8">
                {/* Header */}
                <div className="text-center space-y-3">
                    <Badge variant="secondary" className="gap-1.5 px-3 py-1">
                        <Table className="w-3.5 h-3.5 text-primary" />
                        100% Client-Side • Powered by SheetJS
                    </Badge>
                    <h1 className="text-3xl sm:text-4xl font-bold tracking-tight">
                        Excel to HTML Table
                    </h1>
                    <p className="text-muted-foreground max-w-xl mx-auto text-sm sm:text-base">
                        Convert XLSX, XLS, ODS, or CSV spreadsheets into clean,
                        copyable HTML tables directly in your browser.
                    </p>
                </div>

                {/* Upload Zone */}
                {!file ? (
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
                                accept=".xlsx,.xls,.ods,.csv"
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
                                        Drop your spreadsheet here, or click to
                                        browse
                                    </p>
                                    <p className="text-sm text-muted-foreground">
                                        Supports XLSX, XLS, ODS, and CSV
                                    </p>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                ) : (
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                        {/* Options Panel */}
                        <Card className="h-fit">
                            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
                                <CardTitle className="text-base font-semibold flex items-center gap-2">
                                    <SlidersHorizontal className="w-4 h-4 text-primary" />
                                    HTML Options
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
                                    <p className="text-xs text-muted-foreground">
                                        Selected File
                                    </p>
                                    <p className="text-sm font-medium truncate">
                                        {file.name}
                                    </p>
                                </div>

                                {sheets.length > 0 && (
                                    <div className="space-y-2">
                                        <Label htmlFor="sheet-select">
                                            Sheet Tab
                                        </Label>
                                        <Select
                                            value={String(sheetIndex)}
                                            onValueChange={handleSheetChange}
                                        >
                                            <SelectTrigger
                                                id="sheet-select"
                                                className="w-full"
                                            >
                                                <SelectValue placeholder="Choose sheet" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                {sheets.map((name, idx) => (
                                                    <SelectItem
                                                        key={name}
                                                        value={String(idx)}
                                                    >
                                                        {name}
                                                    </SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                    </div>
                                )}

                                <div className="flex items-center justify-between gap-2">
                                    <div className="space-y-0.5">
                                        <Label
                                            htmlFor="include-styles"
                                            className="cursor-pointer"
                                        >
                                            Include CSS Styles
                                        </Label>
                                        <p className="text-[11px] text-muted-foreground">
                                            Wrap in a full standalone HTML
                                            document with table styling.
                                        </p>
                                    </div>
                                    <Switch
                                        id="include-styles"
                                        checked={includeStyles}
                                        onCheckedChange={handleStylesToggle}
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
                                        onClick={handleDownload}
                                        disabled={!htmlOutput}
                                        className="w-full"
                                    >
                                        <Download className="w-4 h-4 mr-2" />
                                        Download .html
                                    </Button>
                                    <Button
                                        variant="outline"
                                        onClick={handleCopy}
                                        disabled={!htmlOutput}
                                        className="w-full"
                                    >
                                        {copied ? (
                                            <>
                                                <Check className="w-4 h-4 mr-2 text-emerald-500" />
                                                Copied HTML
                                            </>
                                        ) : (
                                            <>
                                                <Copy className="w-4 h-4 mr-2" />
                                                Copy HTML Code
                                            </>
                                        )}
                                    </Button>
                                </div>
                            </CardContent>
                        </Card>

                        {/* Preview / Code Panel */}
                        <Card className="lg:col-span-2 overflow-hidden">
                            <CardHeader className="px-4 py-3 border-b flex flex-row items-center justify-between space-y-0">
                                <div className="flex items-center gap-1.5">
                                    <Button
                                        size="sm"
                                        variant={
                                            viewMode === "preview"
                                                ? "secondary"
                                                : "ghost"
                                        }
                                        onClick={() => setViewMode("preview")}
                                        className="h-8 text-xs"
                                    >
                                        <Eye className="w-3.5 h-3.5 mr-1.5" />
                                        Preview
                                    </Button>
                                    <Button
                                        size="sm"
                                        variant={
                                            viewMode === "code"
                                                ? "secondary"
                                                : "ghost"
                                        }
                                        onClick={() => setViewMode("code")}
                                        className="h-8 text-xs"
                                    >
                                        <Code2 className="w-3.5 h-3.5 mr-1.5" />
                                        HTML Code
                                    </Button>
                                </div>
                                <span className="text-xs text-muted-foreground font-mono">
                                    {sheets[sheetIndex] ?? "Sheet1"}
                                </span>
                            </CardHeader>

                            <CardContent className="p-4">
                                {viewMode === "preview" ? (
                                    <div
                                        className="overflow-auto max-h-[480px] rounded-md border p-2 text-sm [&_table]:w-full [&_table]:border-collapse [&_td]:border [&_td]:px-3 [&_td]:py-1.5 [&_th]:border [&_th]:px-3 [&_th]:py-1.5 [&_th]:bg-muted [&_tr:first-child_td]:bg-muted/60 [&_tr:first-child_td]:font-medium"
                                        dangerouslySetInnerHTML={{
                                            __html: previewHtml,
                                        }}
                                    />
                                ) : (
                                    <textarea
                                        readOnly
                                        value={htmlOutput}
                                        className="w-full h-[480px] rounded-md border bg-muted/40 p-3 font-mono text-xs resize-none focus:outline-none"
                                    />
                                )}
                            </CardContent>
                        </Card>
                    </div>
                )}
            </div>
        </div>
    );
}
