// app/data/to-sql/page.tsx
"use client";

import React, { useState, useRef } from "react";
import Papa from "papaparse";
import {
  Upload,
  Download,
  Copy,
  Check,
  FileCode,
  Trash2,
  SlidersHorizontal,
  AlertCircle,
  CheckCircle2,
} from "lucide-react";

import { dataToSql } from "../../../../hook/data/data-utils";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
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

type InputFormat = "json" | "csv";

function buildBatchedSql(
  rows: Record<string, unknown>[],
  tableName: string,
  batchSize: number
): string {
  if (!rows.length) return "";
  if (batchSize <= 1) return dataToSql(rows, tableName);

  const columns = Object.keys(rows[0]);
  const colList = columns.map((c) => `\`${c}\``).join(", ");
  const chunks: string[] = [];

  for (let i = 0; i < rows.length; i += batchSize) {
    const slice = rows.slice(i, i + batchSize);
    const valuesList = slice.map((row) => {
      const vals = columns.map((c) => {
        const v = row[c];
        if (v === null || v === undefined || v === "") return "NULL";
        if (typeof v === "number") return String(v);
        if (typeof v === "boolean") return v ? "TRUE" : "FALSE";
        return `'${String(v).replace(/'/g, "''")}'`;
      });
      return `(${vals.join(", ")})`;
    });
    chunks.push(
      `INSERT INTO \`${tableName}\` (${colList}) VALUES\n  ${valuesList.join(",\n  ")};`
    );
  }

  return chunks.join("\n\n");
}

export default function DataToSqlPage() {
  const inputRef = useRef<HTMLInputElement>(null);

  const [format, setFormat] = useState<InputFormat>("json");
  const [tableName, setTableName] = useState<string>("records");
  const [batchInserts, setBatchInserts] = useState<boolean>(true);
  const [batchSize, setBatchSize] = useState<number>(100);

  const [rawInput, setRawInput] = useState<string>(
    '[\n  { "id": 1, "name": "Ajoy", "city": "Guwahati", "active": true },\n  { "id": 2, "name": "Riya", "city": "Nagaon", "active": false }\n]'
  );
  const [sqlOutput, setSqlOutput] = useState<string>("");
  const [rowCount, setRowCount] = useState<number>(0);
  const [colCount, setColCount] = useState<number>(0);
  const [fileName, setFileName] = useState<string | null>(null);

  const [copied, setCopied] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const handleFileUpload = async (file?: File) => {
    if (!file) return;
    const ext = file.name.split(".").pop()?.toLowerCase();
    if (ext === "csv" || ext === "tsv") {
      setFormat("csv");
    } else if (ext === "json") {
      setFormat("json");
    } else {
      setError("Please upload a .json or .csv file.");
      return;
    }

    setError(null);
    setFileName(file.name);
    const text = await file.text();
    setRawInput(text);
    setSqlOutput("");
  };

  const handleGenerate = () => {
    setError(null);
    setCopied(false);

    const cleanTable = tableName.trim().replace(/[^a-zA-Z0-9_]/g, "_") || "records";

    try {
      let rows: Record<string, unknown>[] = [];

      if (format === "json") {
        const parsed = JSON.parse(rawInput);
        rows = Array.isArray(parsed) ? parsed : [parsed];
      } else {
        const result = Papa.parse<Record<string, unknown>>(rawInput, {
          header: true,
          skipEmptyLines: true,
          dynamicTyping: true,
        });
        if (result.errors.length > 0 && result.data.length === 0) {
          throw new Error(result.errors[0].message);
        }
        rows = result.data;
      }

      if (rows.length === 0) {
        setError("No rows found to convert.");
        setSqlOutput("");
        setRowCount(0);
        setColCount(0);
        return;
      }

      const sql = batchInserts
        ? buildBatchedSql(rows, cleanTable, Math.max(1, batchSize))
        : dataToSql(rows, cleanTable);

      setSqlOutput(sql);
      setRowCount(rows.length);
      setColCount(Object.keys(rows[0]).length);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to parse input data."
      );
      setSqlOutput("");
      setRowCount(0);
      setColCount(0);
    }
  };

  const handleCopy = async () => {
    if (!sqlOutput) return;
    await navigator.clipboard.writeText(sqlOutput);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const handleDownload = () => {
    if (!sqlOutput) return;
    const baseName = fileName
      ? fileName.replace(/\.[^/.]+$/, "")
      : tableName.trim() || "records";
    const blob = new Blob([sqlOutput], { type: "application/sql;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${baseName}.sql`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleReset = () => {
    setRawInput("");
    setSqlOutput("");
    setFileName(null);
    setRowCount(0);
    setColCount(0);
    setError(null);
    setCopied(false);
    if (inputRef.current) inputRef.current.value = "";
  };

  return (
    <div className="min-h-screen bg-background text-foreground py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto space-y-8">
        {/* Header */}
        <div className="text-center space-y-3">
          <Badge variant="secondary" className="gap-1.5 px-3 py-1">
            <FileCode className="w-3.5 h-3.5 text-primary" />
            100% Client-Side • Zero Upload
          </Badge>
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight">
            JSON / CSV to SQL
          </h1>
          <p className="text-muted-foreground max-w-xl mx-auto text-sm sm:text-base">
            Generate ready-to-run SQL <code>INSERT</code> statements from JSON
            arrays or CSV files directly in your browser.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Options Panel */}
          <Card className="h-fit">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
              <CardTitle className="text-base font-semibold flex items-center gap-2">
                <SlidersHorizontal className="w-4 h-4 text-primary" />
                SQL Options
              </CardTitle>
              <Button
                variant="ghost"
                size="sm"
                onClick={handleReset}
                className="h-8 px-2 text-muted-foreground hover:text-destructive"
              >
                <Trash2 className="w-3.5 h-3.5 mr-1" />
                Clear
              </Button>
            </CardHeader>

            <CardContent className="space-y-5">
              <div className="space-y-2">
                <Label htmlFor="input-format">Input Format</Label>
                <Select
                  value={format}
                  onValueChange={(v) => setFormat(v as InputFormat)}
                >
                  <SelectTrigger id="input-format" className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="json">JSON</SelectItem>
                    <SelectItem value="csv">CSV / TSV</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="table-name">Table Name</Label>
                <Input
                  id="table-name"
                  value={tableName}
                  onChange={(e) => setTableName(e.target.value)}
                  placeholder="records"
                  className="font-mono"
                />
              </div>

              <div className="flex items-center justify-between gap-2">
                <div className="space-y-0.5">
                  <Label htmlFor="batch-toggle" className="cursor-pointer">
                    Batch INSERTs
                  </Label>
                  <p className="text-[11px] text-muted-foreground">
                    Group multiple rows into one statement.
                  </p>
                </div>
                <Switch
                  id="batch-toggle"
                  checked={batchInserts}
                  onCheckedChange={setBatchInserts}
                />
              </div>

              {batchInserts && (
                <div className="space-y-2">
                  <Label htmlFor="batch-size">Rows per INSERT</Label>
                  <Input
                    id="batch-size"
                    type="number"
                    min={1}
                    max={1000}
                    value={batchSize}
                    onChange={(e) => setBatchSize(Number(e.target.value) || 100)}
                    className="font-mono"
                  />
                </div>
              )}

              <div>
                <input
                  ref={inputRef}
                  type="file"
                  accept=".json,.csv,.tsv"
                  className="hidden"
                  onChange={(e) => handleFileUpload(e.target.files?.[0])}
                />
                <Button
                  variant="outline"
                  className="w-full"
                  onClick={() => inputRef.current?.click()}
                >
                  <Upload className="w-4 h-4 mr-2" />
                  {fileName ? `Loaded: ${fileName}` : "Upload .json / .csv"}
                </Button>
              </div>

              {error && (
                <Alert variant="destructive">
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription className="text-xs">
                    {error}
                  </AlertDescription>
                </Alert>
              )}

              <Button onClick={handleGenerate} className="w-full">
                Generate SQL
              </Button>
            </CardContent>
          </Card>

          {/* Editor & Output Panel */}
          <div className="lg:col-span-2 space-y-4">
            <Card>
              <CardHeader className="px-4 py-3 border-b flex flex-row items-center justify-between space-y-0">
                <CardTitle className="text-xs font-medium text-muted-foreground">
                  Input ({format.toUpperCase()})
                </CardTitle>
                {fileName && (
                  <Badge variant="outline" className="text-[10px] font-mono">
                    {fileName}
                  </Badge>
                )}
              </CardHeader>
              <CardContent className="p-3">
                <textarea
                  value={rawInput}
                  onChange={(e) => setRawInput(e.target.value)}
                  placeholder={
                    format === "json"
                      ? '[{"name":"Ajoy","city":"Guwahati"}]'
                      : "name,city\nAjoy,Guwahati"
                  }
                  className="w-full h-48 rounded-md border bg-background p-3 font-mono text-xs resize-y focus:outline-none focus:ring-1 focus:ring-ring"
                />
              </CardContent>
            </Card>

            {sqlOutput && (
              <Card className="border-emerald-500/30">
                <CardHeader className="px-4 py-3 border-b flex flex-wrap items-center justify-between gap-2 space-y-0">
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                    <span className="font-mono">
                      {rowCount.toLocaleString()} row{rowCount === 1 ? "" : "s"}{" "}
                      • {colCount} cols
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      className="h-8 text-xs"
                      onClick={handleCopy}
                    >
                      {copied ? (
                        <>
                          <Check className="w-3.5 h-3.5 mr-1.5 text-emerald-500" />
                          Copied
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5 mr-1.5" />
                          Copy SQL
                        </>
                      )}
                    </Button>
                    <Button
                      size="sm"
                      className="h-8 text-xs"
                      onClick={handleDownload}
                    >
                      <Download className="w-3.5 h-3.5 mr-1.5" />
                      Download .sql
                    </Button>
                  </div>
                </CardHeader>
                <CardContent className="p-3">
                  <textarea
                    readOnly
                    value={sqlOutput}
                    className="w-full h-64 rounded-md border bg-muted/40 p-3 font-mono text-xs resize-y focus:outline-none"
                  />
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}