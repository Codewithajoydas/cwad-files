// app/spreadsheet/to-csv/page.tsx
"use client";

import React, { useState, useRef, useEffect } from "react";
import {
  Upload,
  Download,
  Table,
  Trash2,
  SlidersHorizontal,
  AlertCircle,
  CheckCircle2,
  Loader2,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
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

type DelimiterOption = "comma" | "semicolon" | "tab";

const DELIMITER_MAP: Record<DelimiterOption, { char: string; ext: string }> = {
  comma: { char: ",", ext: "csv" },
  semicolon: { char: ";", ext: "csv" },
  tab: { char: "\t", ext: "tsv" },
};

function formatBytes(bytes: number): string {
  if (bytes === 0) return "0 Bytes";
  const k = 1024;
  const sizes = ["Bytes", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(2))} ${sizes[i]}`;
}

export default function ExcelToCsvPage() {
  const inputRef = useRef<HTMLInputElement>(null);
  const workerRef = useRef<Worker | null>(null);

  const [file, setFile] = useState<File | null>(null);
  const [sheets, setSheets] = useState<string[]>([]);
  const [sheetIndex, setSheetIndex] = useState<number>(0);

  const [delimiter, setDelimiter] = useState<DelimiterOption>("comma");
  const [includeBom, setIncludeBom] = useState<boolean>(true);
  const [skipEmptyRows, setSkipEmptyRows] = useState<boolean>(true);

  const [previewRows, setPreviewRows] = useState<string[][]>([]);
  const [totalRows, setTotalRows] = useState<number>(0);
  const [totalCols, setTotalCols] = useState<number>(0);

  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isExporting, setIsExporting] = useState<boolean>(false);
  const [statusMessage, setStatusMessage] = useState<string>("");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const worker = new Worker("/workers/excel-to-csv.worker.js");
    workerRef.current = worker;

    worker.onmessage = (e) => {
      const data = e.data;

      if (data.type === "STATUS") {
        setStatusMessage(data.message);
        return;
      }

      if (data.type === "LOADED") {
        setSheets(data.sheetNames);
        setSheetIndex(0);
        setIsLoading(false);
        setStatusMessage("");
        worker.postMessage({
          type: "PREVIEW",
          sheetIndex: 0,
          skipEmpty: true,
          maxPreviewRows: 50,
        });
        return;
      }

      if (data.type === "PREVIEW_READY") {
        setPreviewRows(data.previewRows);
        setTotalRows(data.totalRows);
        setTotalCols(data.totalCols);
        return;
      }

      if (data.type === "EXPORT_READY") {
        const { blob, sheetName } = data as { blob: Blob; sheetName: string };
        const baseName = file?.name.replace(/\.[^/.]+$/, "") || "sheet";
        const safeSheet = sheetName.replace(/[^\w-]+/g, "_") || "Sheet1";
        const ext = DELIMITER_MAP[delimiter].ext;

        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `${baseName}-${safeSheet}.${ext}`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        setTimeout(() => URL.revokeObjectURL(url), 1000);

        setIsExporting(false);
        setStatusMessage("");
        return;
      }

      if (data.type === "ERROR") {
        setError(data.message);
        setIsLoading(false);
        setIsExporting(false);
        setStatusMessage("");
      }
    };

    return () => {
      worker.postMessage({ type: "DISPOSE" });
      worker.terminate();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Keep latest file/delimiter available inside export handler
  const exportMetaRef = useRef({ file, delimiter });
  useEffect(() => {
    exportMetaRef.current = { file, delimiter };
  }, [file, delimiter]);

  const handleFile = async (f?: File) => {
    if (!f || !workerRef.current) return;
    const ext = f.name.split(".").pop()?.toLowerCase() ?? "";
    if (!["xlsx", "xls", "ods"].includes(ext)) {
      setError("Please upload a valid .xlsx, .xls, or .ods spreadsheet.");
      return;
    }

    setError(null);
    setFile(f);
    setSheets([]);
    setPreviewRows([]);
    setIsLoading(true);
    setStatusMessage("Reading file into background worker...");

    const buffer = await f.arrayBuffer();
    // Transferable ArrayBuffer = zero-copy handoff to worker
    workerRef.current.postMessage({ type: "LOAD", buffer }, [buffer]);
  };

  const handleSheetChange = (val: string | null) => {
    if (val === null) return;

    const idx = Number(val);
    setSheetIndex(idx);
    workerRef.current?.postMessage({
      type: "PREVIEW",
      sheetIndex: idx,
      skipEmpty: skipEmptyRows,
      maxPreviewRows: 50,
    });
  };

  const handleSkipEmptyToggle = (checked: boolean) => {
    setSkipEmptyRows(checked);
    if (sheets.length > 0) {
      workerRef.current?.postMessage({
        type: "PREVIEW",
        sheetIndex,
        skipEmpty: checked,
        maxPreviewRows: 50,
      });
    }
  };

  const handleExport = () => {
    if (!workerRef.current || !file) return;
    setError(null);
    setIsExporting(true);
    setStatusMessage("Generating CSV in background...");

    workerRef.current.postMessage({
      type: "EXPORT_CSV",
      sheetIndex,
      delimiter: DELIMITER_MAP[delimiter].char,
      skipEmpty: skipEmptyRows,
      includeBom,
    });
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    handleFile(e.dataTransfer.files?.[0]);
  };

  const handleReset = () => {
    workerRef.current?.postMessage({ type: "DISPOSE" });
    setFile(null);
    setSheets([]);
    setSheetIndex(0);
    setPreviewRows([]);
    setTotalRows(0);
    setTotalCols(0);
    setIsLoading(false);
    setIsExporting(false);
    setStatusMessage("");
    setError(null);
    if (inputRef.current) inputRef.current.value = "";
  };

  const outExtLabel = DELIMITER_MAP[delimiter].ext.toUpperCase();

  return (
    <div className="min-h-screen bg-background text-foreground py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto space-y-8">
        {/* Header */}
        <div className="text-center space-y-3">
          <Badge variant="secondary" className="gap-1.5 px-3 py-1">
            <Table className="w-3.5 h-3.5 text-primary" />
            Web Worker Powered • Handles 50MB+ Files
          </Badge>
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight">
            XLS / XLSX to CSV
          </h1>
          <p className="text-muted-foreground max-w-xl mx-auto text-sm sm:text-base">
            Parses large Excel workbooks in a background thread so your browser
            never freezes.
          </p>
        </div>

        {/* Upload Zone */}
        {!file ? (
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
                accept=".xlsx,.xls,.ods"
                className="hidden"
                onChange={(e) => handleFile(e.target.files?.[0])}
              />
              <div className="flex flex-col items-center gap-4">
                <div className="w-14 h-14 rounded-xl bg-muted flex items-center justify-center">
                  <Upload className="w-7 h-7 text-primary" />
                </div>
                <div className="space-y-1">
                  <p className="text-lg font-medium">
                    Drop your spreadsheet here, or click to browse
                  </p>
                  <p className="text-sm text-muted-foreground">
                    Supports .xlsx, .xls, and .ods (non-blocking background parsing)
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
                <div className="space-y-1">
                  <p className="text-xs text-muted-foreground">Workbook</p>
                  <p className="text-sm font-medium truncate">{file.name}</p>
                  <p className="text-xs text-muted-foreground font-mono">
                    {formatBytes(file.size)}
                    {sheets.length > 0 &&
                      ` • ${sheets.length} sheet${sheets.length === 1 ? "" : "s"}`}
                  </p>
                </div>

                {isLoading && (
                  <div className="flex items-center gap-2 rounded-md border bg-muted/40 p-3 text-xs text-muted-foreground">
                    <Loader2 className="w-4 h-4 animate-spin text-primary shrink-0" />
                    <span>{statusMessage || "Parsing workbook..."}</span>
                  </div>
                )}

                {sheets.length > 0 && (
                  <div className="space-y-2">
                    <Label htmlFor="sheet-select">Select Sheet Tab</Label>
                    <Select
                      value={String(sheetIndex)}
                      onValueChange={handleSheetChange}
                      disabled={isExporting}
                    >
                      <SelectTrigger id="sheet-select" className="w-full">
                        <SelectValue placeholder="Choose sheet" />
                      </SelectTrigger>
                      <SelectContent>
                        {sheets.map((name, i) => (
                          <SelectItem key={`${name}-${i}`} value={String(i)}>
                            {name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                )}

                <div className="space-y-2">
                  <Label htmlFor="delimiter-select">Delimiter / Format</Label>
                  <Select
                    value={delimiter}
                    onValueChange={(v) => setDelimiter(v as DelimiterOption)}
                    disabled={isExporting}
                  >
                    <SelectTrigger id="delimiter-select" className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="comma">Comma (,) — .csv</SelectItem>
                      <SelectItem value="semicolon">
                        Semicolon (;) — .csv
                      </SelectItem>
                      <SelectItem value="tab">Tab (\t) — .tsv</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-3 pt-1">
                  <div className="flex items-center justify-between gap-2">
                    <div className="space-y-0.5">
                      <Label htmlFor="skip-empty" className="cursor-pointer">
                        Skip empty rows
                      </Label>
                      <p className="text-[11px] text-muted-foreground">
                        Remove blank lines from export.
                      </p>
                    </div>
                    <Switch
                      id="skip-empty"
                      checked={skipEmptyRows}
                      onCheckedChange={handleSkipEmptyToggle}
                    />
                  </div>

                  <div className="flex items-center justify-between gap-2">
                    <div className="space-y-0.5">
                      <Label htmlFor="utf8-bom" className="cursor-pointer">
                        UTF-8 BOM (Excel-safe)
                      </Label>
                      <p className="text-[11px] text-muted-foreground">
                        Preserves special characters in Excel.
                      </p>
                    </div>
                    <Switch
                      id="utf8-bom"
                      checked={includeBom}
                      onCheckedChange={setIncludeBom}
                    />
                  </div>
                </div>

                {error && (
                  <Alert variant="destructive">
                    <AlertCircle className="h-4 w-4" />
                    <AlertDescription className="text-xs">
                      {error}
                    </AlertDescription>
                  </Alert>
                )}

                <Button
                  onClick={handleExport}
                  disabled={isLoading || isExporting || sheets.length === 0}
                  className="w-full"
                >
                  {isExporting ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      {statusMessage || "Exporting..."}
                    </>
                  ) : (
                    <>
                      <Download className="w-4 h-4 mr-2" />
                      Export Sheet as .{outExtLabel.toLowerCase()}
                    </>
                  )}
                </Button>
              </CardContent>
            </Card>

            {/* Preview Panel */}
            <div className="lg:col-span-2 space-y-4">
              <Card>
                <CardContent className="p-4 flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <p className="text-xs text-muted-foreground">Active Sheet</p>
                    <p className="text-sm font-semibold">
                      {sheets[sheetIndex] ?? (isLoading ? "Loading..." : "—")}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Total Rows</p>
                    <p className="text-lg font-semibold font-mono">
                      {isLoading ? "—" : totalRows.toLocaleString()}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Columns</p>
                    <p className="text-lg font-semibold font-mono">
                      {isLoading ? "—" : totalCols}
                    </p>
                  </div>
                  {!isLoading && sheets.length > 0 && (
                    <Badge variant="secondary" className="gap-1.5 py-1.5 px-3">
                      <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                      Ready
                    </Badge>
                  )}
                </CardContent>
              </Card>

              <Card className="overflow-hidden">
                <CardHeader className="px-4 py-3 border-b flex flex-row items-center justify-between space-y-0">
                  <CardTitle className="text-xs font-medium text-muted-foreground">
                    First 50 Rows Preview (low-memory mode)
                  </CardTitle>
                  {totalRows > 50 && (
                    <span className="text-xs text-muted-foreground font-mono">
                      {totalRows.toLocaleString()} total rows
                    </span>
                  )}
                </CardHeader>

                <CardContent className="p-4">
                  {isLoading ? (
                    <div className="flex flex-col items-center justify-center py-16 gap-3 text-muted-foreground">
                      <Loader2 className="w-8 h-8 animate-spin text-primary" />
                      <p className="text-sm">
                        {statusMessage || "Parsing large workbook in background..."}
                      </p>
                    </div>
                  ) : previewRows.length > 0 ? (
                    <div className="overflow-auto max-h-[460px] rounded-md border">
                      <table className="w-full border-collapse text-xs">
                        <tbody>
                          {previewRows.map((row, rIdx) => (
                            <tr
                              key={rIdx}
                              className={
                                rIdx === 0
                                  ? "bg-muted font-semibold sticky top-0"
                                  : rIdx % 2 === 0
                                    ? "bg-muted/20"
                                    : ""
                              }
                            >
                              <td className="border-b border-r px-2.5 py-1.5 text-muted-foreground font-mono select-none">
                                {rIdx + 1}
                              </td>
                              {row.map((cell, cIdx) => (
                                <td
                                  key={cIdx}
                                  className="border-b border-r px-3 py-1.5 whitespace-nowrap max-w-[260px] truncate"
                                  title={cell}
                                >
                                  {cell}
                                </td>
                              ))}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  ) : (
                    <p className="text-sm text-muted-foreground text-center py-12">
                      No rows to preview.
                    </p>
                  )}
                </CardContent>
              </Card>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}