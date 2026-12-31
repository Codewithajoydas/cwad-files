"use client";

import React, { useState, useRef } from "react";
import { Upload, Download, Table } from "lucide-react";
import { jsonOrCsvToExcel } from "../../../../hook/spreadsheet/excel-utils";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export default function ToExcelPage() {
  const inputRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [outType, setOutType] = useState<"xlsx" | "xls" | "ods">("xlsx");

  const handleConvert = async () => {
    if (!file) return;
    const out = await jsonOrCsvToExcel(file, outType);
    const url = URL.createObjectURL(out);
    const a = document.createElement("a");
    a.href = url;
    a.download = out.name;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-screen bg-background text-foreground py-10 px-4 max-w-3xl mx-auto space-y-6">
      <div className="text-center space-y-2">
        <Badge variant="secondary"><Table className="w-3.5 h-3.5 mr-1.5 text-primary" />SheetJS</Badge>
        <h1 className="text-3xl font-bold">CSV / JSON to Excel</h1>
        <p className="text-muted-foreground text-sm">Export CSV, TSV, or JSON datasets into XLSX, XLS, or ODS.</p>
      </div>
      <Card onClick={() => inputRef.current?.click()} className="cursor-pointer border-2 border-dashed">
        <CardContent className="p-10 text-center space-y-2">
          <input ref={inputRef} type="file" accept=".csv,.tsv,.json" className="hidden" onChange={(e) => setFile(e.target.files?.[0] ?? null)} />
          <Upload className="w-8 h-8 mx-auto text-primary" />
          <p className="font-medium">{file ? file.name : "Upload CSV, TSV, or JSON file"}</p>
        </CardContent>
      </Card>
      {file && (
        <div className="space-y-4">
          <Select value={outType} onValueChange={(v) => setOutType(v as "xlsx" | "xls" | "ods")}>
            <SelectTrigger><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="xlsx">.xlsx (Excel Modern)</SelectItem>
              <SelectItem value="xls">.xls (Excel 97â€“2003)</SelectItem>
              <SelectItem value="ods">.ods (OpenDocument)</SelectItem>
            </SelectContent>
          </Select>
          <Button onClick={handleConvert} className="w-full"><Download className="w-4 h-4 mr-2" />Download .{outType}</Button>
        </div>
      )}
    </div>
  );
}
