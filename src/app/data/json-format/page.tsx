"use client";

import React, { useState } from "react";
import { FileCode } from "lucide-react";
import { formatJson } from "../../../../hook/data/data-utils";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export default function JsonFormatPage() {
  const [input, setInput] = useState('{"a":1,"b":[2,3]}');
  const [output, setOutput] = useState("");
  const [error, setError] = useState("");

  const run = (minify: boolean) => {
    try {
      setError("");
      setOutput(formatJson(input, 2, minify));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Invalid JSON");
    }
  };

  return (
    <div className="min-h-screen bg-background text-foreground py-10 px-4 max-w-4xl mx-auto space-y-6">
      <div className="text-center space-y-2">
        <Badge variant="secondary"><FileCode className="w-3.5 h-3.5 mr-1.5 text-primary" />JSON Tool</Badge>
        <h1 className="text-3xl font-bold">JSON Formatter & Minifier</h1>
      </div>
      <textarea value={input} onChange={(e) => setInput(e.target.value)} className="w-full h-44 rounded-lg border bg-background p-3 font-mono text-xs" />
      <div className="grid grid-cols-2 gap-3">
        <Button onClick={() => run(false)}>Format / Prettify</Button>
        <Button variant="outline" onClick={() => run(true)}>Minify</Button>
      </div>
      {error && <p className="text-sm text-destructive">{error}</p>}
      {output && <textarea readOnly value={output} className="w-full h-44 rounded-lg border bg-muted p-3 font-mono text-xs" />}
    </div>
  );
}
