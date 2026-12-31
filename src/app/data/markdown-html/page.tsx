"use client";

import React, { useState } from "react";
import { FileCode } from "lucide-react";
import { markdownToHtml, htmlToMarkdown } from "../../../../hook/data/data-utils";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export default function MarkdownHtmlPage() {
  const [input, setInput] = useState("# Hello World\n\nThis is **Markdown**.");
  const [output, setOutput] = useState("");

  return (
    <div className="min-h-screen bg-background text-foreground py-10 px-4 max-w-4xl mx-auto space-y-6">
      <div className="text-center space-y-2">
        <Badge variant="secondary"><FileCode className="w-3.5 h-3.5 mr-1.5 text-primary" />Markdown â†” HTML</Badge>
        <h1 className="text-3xl font-bold">Markdown â†” HTML Converter</h1>
      </div>
      <textarea value={input} onChange={(e) => setInput(e.target.value)} className="w-full h-44 rounded-lg border bg-background p-3 font-mono text-xs" />
      <div className="grid grid-cols-2 gap-3">
        <Button onClick={() => setOutput(markdownToHtml(input))}>Markdown â†’ HTML</Button>
        <Button variant="outline" onClick={() => setOutput(htmlToMarkdown(input))}>HTML â†’ Markdown</Button>
      </div>
      {output && <textarea readOnly value={output} className="w-full h-44 rounded-lg border bg-muted p-3 font-mono text-xs" />}
    </div>
  );
}
