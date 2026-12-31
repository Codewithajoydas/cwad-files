"use client";

import React, { useState } from "react";
import { Download, FileCode } from "lucide-react";
import { jsonToCsv } from "../../../../hook/data/data-utils";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export default function JsonToCsvPage() {
  const [input, setInput] = useState('[{"name":"Ajoy","city":"Guwahati"}]');
  const [output, setOutput] = useState("");
  const [error, setError] = useState("");

  const handleConvert = () => {
    try {
      setError("");
      setOutput(jsonToCsv(input));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Invalid JSON");
    }
  };

  const download = () => {
    const blob = new Blob([output], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "converted.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-screen bg-background text-foreground py-10 px-4 max-w-4xl mx-auto space-y-6">
      <div className="text-center space-y-2">
        <Badge variant="secondary"><FileCode className="w-3.5 h-3.5 mr-1.5 text-primary" />100% Client-Side</Badge>
        <h1 className="text-3xl font-bold">JSON to CSV</h1>
      </div>
      <textarea value={input} onChange={(e) => setInput(e.target.value)} className="w-full h-44 rounded-lg border bg-background p-3 font-mono text-xs" />
      <Button onClick={handleConvert} className="w-full">Convert to CSV</Button>
      {error && <p className="text-sm text-destructive">{error}</p>}
      {output && (
        <div className="space-y-2">
          <textarea readOnly value={output} className="w-full h-44 rounded-lg border bg-muted p-3 font-mono text-xs" />
          <Button variant="outline" onClick={download}><Download className="w-4 h-4 mr-2" />Download CSV</Button>
        </div>
      )}
    </div>
  );
}
