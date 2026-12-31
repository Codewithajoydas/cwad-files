"use client";

import React, { useState, useRef } from "react";
import { Upload, Download, Table } from "lucide-react";
import { mergeSpreadsheets } from "../../../../hook/spreadsheet/excel-utils";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export default function MergeSpreadsheetsPage() {
  const inputRef = useRef<HTMLInputElement>(null);
  const [files, setFiles] = useState<File[]>([]);

  const handleMerge = async (outType: "xlsx" | "csv") => {
    if (!files.length) return;
    const out = await mergeSpreadsheets(files, outType, true);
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
        <h1 className="text-3xl font-bold">Merge Excel / CSV Sheets</h1>
        <p className="text-muted-foreground text-sm">Combine multiple Excel workbooks or CSV files into one sheet.</p>
      </div>
      <Card onClick={() => inputRef.current?.click()} className="cursor-pointer border-2 border-dashed">
        <CardContent className="p-10 text-center space-y-2">
          <input ref={inputRef} type="file" multiple accept=".xlsx,.xls,.csv" className="hidden" onChange={(e) => setFiles(Array.from(e.target.files ?? []))} />
          <Upload className="w-8 h-8 mx-auto text-primary" />
          <p className="font-medium">{files.length ? `${files.length} file(s) selected` : "Upload Excel or CSV files"}</p>
        </CardContent>
      </Card>
      {files.length > 0 && (
        <div className="grid grid-cols-2 gap-3">
          <Button onClick={() => handleMerge("xlsx")}><Download className="w-4 h-4 mr-2" />Download Merged XLSX</Button>
          <Button variant="outline" onClick={() => handleMerge("csv")}><Download className="w-4 h-4 mr-2" />Download Merged CSV</Button>
        </div>
      )}
    </div>
  );
}
