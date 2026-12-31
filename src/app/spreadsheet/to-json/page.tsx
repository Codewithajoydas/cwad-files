"use client";

import React, { useState, useRef } from "react";
import { Upload, Download, Table } from "lucide-react";
import { excelToJsonFile } from "../../../../hook/spreadsheet/excel-utils";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export default function ExcelToJsonPage() {
  const inputRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState("");

  const handleConvert = async () => {
    if (!file) return;
    const { file: out, json } = await excelToJsonFile(file, 0, true);
    setPreview(json.slice(0, 2000));
    const url = URL.createObjectURL(out);
    const a = document.createElement("a");
    a.href = url;
    a.download = out.name;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-screen bg-background text-foreground py-10 px-4 max-w-4xl mx-auto space-y-6">
      <div className="text-center space-y-2">
        <Badge variant="secondary"><Table className="w-3.5 h-3.5 mr-1.5 text-primary" />SheetJS</Badge>
        <h1 className="text-3xl font-bold">Excel to JSON</h1>
        <p className="text-muted-foreground text-sm">Convert XLSX/XLS/ODS spreadsheets into clean JSON arrays.</p>
      </div>
      <Card onClick={() => inputRef.current?.click()} className="cursor-pointer border-2 border-dashed">
        <CardContent className="p-10 text-center space-y-2">
          <input ref={inputRef} type="file" accept=".xlsx,.xls,.ods" className="hidden" onChange={(e) => setFile(e.target.files?.[0] ?? null)} />
          <Upload className="w-8 h-8 mx-auto text-primary" />
          <p className="font-medium">{file ? file.name : "Upload Excel file"}</p>
        </CardContent>
      </Card>
      {file && <Button onClick={handleConvert} className="w-full"><Download className="w-4 h-4 mr-2" />Convert & Download JSON</Button>}
      {preview && <pre className="p-4 rounded-lg bg-muted text-xs overflow-auto max-h-72">{preview}</pre>}
    </div>
  );
}
