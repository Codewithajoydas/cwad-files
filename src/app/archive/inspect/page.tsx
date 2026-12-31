"use client";

import React, { useState, useRef, useMemo } from "react";
import {
  Upload,
  Download,
  FolderArchive,
  FileText,
  Folder,
  Search,
  Trash2,
  Loader2,
  AlertCircle,
  FileJson,
} from "lucide-react";

import {
  inspectArchiveFile,
  downloadInspectedEntry,
  type InspectResult,
  type InspectedEntry,
} from "../../../../hook/archive/inspect-archive";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";

function formatBytes(bytes: number): string {
  if (bytes === 0) return "0 B";
  const k = 1024;
  const sizes = ["B", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(2))} ${sizes[i]}`;
}

export default function InspectArchivePage() {
  const inputRef = useRef<HTMLInputElement>(null);

  const [sourceFile, setSourceFile] = useState<File | null>(null);
  const [result, setResult] = useState<InspectResult | null>(null);
  const [search, setSearch] = useState<string>("");

  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [isInspecting, setIsInspecting] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const handleSelect = async (file?: File) => {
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
    setResult(null);
    setSearch("");
    setIsInspecting(true);

    try {
      const inspected = await inspectArchiveFile(file);
      setResult(inspected);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not inspect this archive."
      );
    } finally {
      setIsInspecting(false);
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    handleSelect(e.dataTransfer.files?.[0]);
  };

  const handleReset = () => {
    setSourceFile(null);
    setResult(null);
    setSearch("");
    setError(null);
    if (inputRef.current) inputRef.current.value = "";
  };

  const handleExportManifest = (type: "json" | "txt") => {
    if (!result || !sourceFile) return;
    const baseName = sourceFile.name.replace(/\.(tar\.gz|tgz|tar|gz|zip)$/i, "");
    let content: string;
    let mime: string;

    if (type === "json") {
      content = JSON.stringify(
        result.entries.map(({ path, isDir, size, compressedSize, date }) => ({
          path,
          type: isDir ? "directory" : "file",
          size,
          compressedSize,
          modified: date ? date.toISOString() : null,
        })),
        null,
        2
      );
      mime = "application/json";
    } else {
      content = result.entries
        .map((e) => `${e.isDir ? "[DIR] " : "[FILE]"} ${e.path} (${formatBytes(e.size)})`)
        .join("\n");
      mime = "text/plain;charset=utf-8";
    }

    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${baseName}-contents.${type}`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleExtractSingle = async (entry: InspectedEntry) => {
    if (!sourceFile || !result) return;
    try {
      await downloadInspectedEntry(sourceFile, entry, result.format);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Extraction failed.");
    }
  };

  const filteredEntries = useMemo(() => {
    if (!result) return [];
    const q = search.trim().toLowerCase();
    if (!q) return result.entries;
    return result.entries.filter((e) => e.path.toLowerCase().includes(q));
  }, [result, search]);

  return (
    <div className="min-h-screen bg-background text-foreground py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto space-y-8">
        {/* Header */}
        <div className="text-center space-y-3">
          <Badge variant="secondary" className="gap-1.5 px-3 py-1">
            <FolderArchive className="w-3.5 h-3.5 text-primary" />
            100% Client-Side • Zero Upload
          </Badge>
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight">
            Inspect Archive
          </h1>
          <p className="text-muted-foreground max-w-xl mx-auto text-sm sm:text-base">
            Preview folder trees, file sizes, and contents inside ZIP, TAR,
            TAR.GZ, and GZ archives without extracting.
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
          <div className="space-y-6">
            {/* Summary Bar */}
            <Card>
              <CardContent className="p-4 flex flex-wrap items-center justify-between gap-4">
                <div className="min-w-0">
                  <p className="text-xs text-muted-foreground">Archive</p>
                  <p className="text-sm font-semibold truncate max-w-xs">
                    {sourceFile.name}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Archive Size</p>
                  <p className="text-sm font-semibold font-mono">
                    {formatBytes(sourceFile.size)}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Uncompressed</p>
                  <p className="text-sm font-semibold font-mono text-primary">
                    {result ? formatBytes(result.totalUncompressed) : "—"}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Items</p>
                  <p className="text-sm font-semibold font-mono">
                    {result
                      ? `${result.fileCount} files, ${result.folderCount} folders`
                      : "—"}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  {result && (
                    <>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleExportManifest("json")}
                      >
                        <FileJson className="w-3.5 h-3.5 mr-1.5" />
                        JSON
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleExportManifest("txt")}
                      >
                        <FileText className="w-3.5 h-3.5 mr-1.5" />
                        TXT
                      </Button>
                    </>
                  )}
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={handleReset}
                    className="text-muted-foreground hover:text-destructive"
                  >
                    <Trash2 className="w-3.5 h-3.5 mr-1" />
                    Reset
                  </Button>
                </div>
              </CardContent>
            </Card>

            {error && (
              <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription className="text-xs">{error}</AlertDescription>
              </Alert>
            )}

            {/* Contents Table */}
            <Card>
              <CardHeader className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3">
                <CardTitle className="text-base font-semibold">
                  Archive Contents
                </CardTitle>
                <div className="relative w-full sm:w-64">
                  <Search className="w-4 h-4 text-muted-foreground absolute left-2.5 top-2.5" />
                  <Input
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Filter files or folders..."
                    className="pl-8 h-9"
                  />
                </div>
              </CardHeader>

              <CardContent>
                {isInspecting ? (
                  <div className="flex flex-col items-center justify-center py-14 gap-3 text-muted-foreground">
                    <Loader2 className="w-7 h-7 animate-spin text-primary" />
                    <p className="text-sm">Reading archive structure...</p>
                  </div>
                ) : filteredEntries.length > 0 ? (
                  <div className="overflow-auto max-h-125 rounded-md border">
                    <table className="w-full text-sm border-collapse">
                      <thead className="bg-muted/60 sticky top-0 text-xs text-muted-foreground">
                        <tr>
                          <th className="text-left font-medium px-3 py-2 border-b">
                            Path
                          </th>
                          <th className="text-right font-medium px-3 py-2 border-b w-28">
                            Size
                          </th>
                          <th className="text-right font-medium px-3 py-2 border-b w-32">
                            Action
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {filteredEntries.map((entry) => (
                          <tr
                            key={entry.path}
                            className="border-b last:border-b-0 hover:bg-muted/30"
                          >
                            <td className="px-3 py-2 font-mono text-xs">
                              <div className="flex items-center gap-2 min-w-0">
                                {entry.isDir ? (
                                  <Folder className="w-4 h-4 text-amber-500 shrink-0" />
                                ) : (
                                  <FileText className="w-4 h-4 text-primary shrink-0" />
                                )}
                                <span className="truncate">{entry.path}</span>
                              </div>
                            </td>
                            <td className="px-3 py-2 text-right font-mono text-xs text-muted-foreground">
                              {entry.isDir ? "—" : formatBytes(entry.size)}
                            </td>
                            <td className="px-3 py-2 text-right">
                              {!entry.isDir && (
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  className="h-7 px-2 text-xs"
                                  onClick={() => handleExtractSingle(entry)}
                                >
                                  <Download className="w-3.5 h-3.5 mr-1" />
                                  Save
                                </Button>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground text-center py-10">
                    No matching files found.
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