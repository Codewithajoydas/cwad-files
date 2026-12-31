"use client";

import React, { useState } from "react";
import { FileCode } from "lucide-react";
import { convertDataFormat } from "../../../../hook/data/data-utils";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export default function DataConvertPage() {
  const [from, setFrom] = useState<"json" | "yaml" | "xml">("json");
  const [to, setTo] = useState<"json" | "yaml" | "xml">("yaml");
  const [input, setInput] = useState('{"name":"converter","free":true}');
  const [output, setOutput] = useState("");
  const [error, setError] = useState("");

  const run = () => {
    try {
      setError("");
      setOutput(convertDataFormat(input, from, to, 2));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Conversion failed");
    }
  };

  return (
    <div className="min-h-screen bg-background text-foreground py-10 px-4 max-w-4xl mx-auto space-y-6">
      <div className="text-center space-y-2">
        <Badge variant="secondary"><FileCode className="w-3.5 h-3.5 mr-1.5 text-primary" />YAML / XML / JSON</Badge>
        <h1 className="text-3xl font-bold">Data Format Converter</h1>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <Select value={from} onValueChange={(v) => setFrom(v as "json" | "yaml" | "xml")}>
          <SelectTrigger><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="json">From JSON</SelectItem>
            <SelectItem value="yaml">From YAML</SelectItem>
            <SelectItem value="xml">From XML</SelectItem>
          </SelectContent>
        </Select>
        <Select value={to} onValueChange={(v) => setTo(v as "json" | "yaml" | "xml")}>
          <SelectTrigger><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="json">To JSON</SelectItem>
            <SelectItem value="yaml">To YAML</SelectItem>
            <SelectItem value="xml">To XML</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <textarea value={input} onChange={(e) => setInput(e.target.value)} className="w-full h-44 rounded-lg border bg-background p-3 font-mono text-xs" />
      <Button onClick={run} className="w-full">Convert</Button>
      {error && <p className="text-sm text-destructive">{error}</p>}
      {output && <textarea readOnly value={output} className="w-full h-44 rounded-lg border bg-muted p-3 font-mono text-xs" />}
    </div>
  );
}
