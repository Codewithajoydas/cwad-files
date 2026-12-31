"use client";

import React, { useState } from "react";
import { Download, FileCode } from "lucide-react";
import { csvToJson } from "../../../../hook/data/data-utils";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export default function CsvToJsonPage() {
  const [input, setInput] = useState("name,city\nAjoy,Guwahati");
  const [output, setOutput] = useState("");

  const handleConvert = () => setOutput(csvToJson(input, true, true));

  const download = () => {
    const blob = new Blob([output], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "converted.json";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-screen bg-background text-foreground py-10 px-4 max-w-4xl mx-auto space-y-6">
      <div className="text-center space-y-2">
        <Badge variant="secondary"><FileCode className="w-3.5 h-3.5 mr-1.5 text-primary" />100% Client-Side</Badge>
        <h1 className="text-3xl font-bold">CSV to JSON</h1>
      </div>
      <textarea value={input} onChange={(e) => setInput(e.target.value)} className="w-full h-44 rounded-lg border bg-background p-3 font-mono text-xs" />
      <Button onClick={handleConvert} className="w-full">Convert to JSON</Button>
      {output && (
        <div className="space-y-2">
          <textarea readOnly value={output} className="w-full h-44 rounded-lg border bg-muted p-3 font-mono text-xs" />
          <Button variant="outline" onClick={download}><Download className="w-4 h-4 mr-2" />Download JSON</Button>
        </div>
      )}
    </div>
  );
}
