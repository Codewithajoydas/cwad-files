// src/lib/detect-tools.ts
export interface SuggestedTool {
  title: string;
  description: string;
  href: string;
  primary?: boolean;
}

export function getSuggestedToolsForFile(file: File): SuggestedTool[] {
  const ext = file.name.split(".").pop()?.toLowerCase() ?? "";

  if (["mp4", "mov", "avi", "mkv", "webm"].includes(ext)) {
    return [
      {
        title: "Video to Audio",
        description: "Extract MP3, WAV, or AAC track",
        href: "/video/to-audio",
        primary: true,
      },
      {
        title: "Trim Video",
        description: "Cut start & end timestamps",
        href: "/video/trim",
      },
    ];
  }

  if (["mp3", "wav", "ogg", "aac", "flac", "m4a"].includes(ext)) {
    return [
      {
        title: "Convert Audio",
        description: "Switch audio format",
        href: "/audio/convert",
        primary: true,
      },
      {
        title: "Compress Audio",
        description: "Reduce bitrate & size",
        href: "/audio/compress",
      },
      {
        title: "Trim Audio",
        description: "Cut audio segment",
        href: "/audio/trim",
      },
      {
        title: "Merge Audio",
        description: "Join with other tracks",
        href: "/audio/merge",
      },
    ];
  }

  if (["zip", "tar", "gz", "tgz"].includes(ext)) {
    return [
      {
        title: "Inspect Archive",
        description: "Preview files & folder tree",
        href: "/archive/inspect",
        primary: true,
      },
      {
        title: "Extract Archive",
        description: "Download files inside",
        href: "/archive/extract",
      },
      {
        title: "Archive Converter",
        description: "Convert ZIP / TAR / TAR.GZ",
        href: "/archive/convert",
      },
      {
        title: "Merge ZIPs",
        description: "Combine with other archives",
        href: "/archive/merge",
      },
    ];
  }

  if (["xlsx", "xls", "ods"].includes(ext)) {
    return [
      {
        title: "XLS / XLSX to CSV",
        description: "Fast Web Worker CSV export",
        href: "/spreadsheet/to-csv",
        primary: true,
      },
      {
        title: "Excel to JSON",
        description: "Export sheet as JSON array",
        href: "/spreadsheet/to-json",
      },
      {
        title: "Excel to HTML Table",
        description: "Generate clean HTML table",
        href: "/spreadsheet/to-html",
      },
      {
        title: "Merge Sheets",
        description: "Combine multiple spreadsheets",
        href: "/spreadsheet/merge",
      },
    ];
  }

  if (ext === "csv" || ext === "tsv") {
    return [
      {
        title: "CSV to JSON",
        description: "Convert rows to JSON",
        href: "/data/csv-to-json",
        primary: true,
      },
      {
        title: "CSV to Excel",
        description: "Export to .xlsx / .xls / .ods",
        href: "/spreadsheet/to-excel",
      },
      {
        title: "CSV to SQL",
        description: "Generate INSERT statements",
        href: "/data/to-sql",
      },
      {
        title: "Merge Sheets",
        description: "Combine with other CSV/Excel files",
        href: "/spreadsheet/merge",
      },
    ];
  }

  if (ext === "json") {
    return [
      {
        title: "JSON Formatter",
        description: "Prettify, validate, or minify",
        href: "/data/json-format",
        primary: true,
      },
      {
        title: "JSON to CSV",
        description: "Export as CSV file",
        href: "/data/json-to-csv",
      },
      {
        title: "JSON to SQL",
        description: "Generate INSERT statements",
        href: "/data/to-sql",
      },
      {
        title: "YAML / XML / JSON",
        description: "Convert data format",
        href: "/data/convert",
      },
    ];
  }

  if (["yaml", "yml", "xml"].includes(ext)) {
    return [
      {
        title: "YAML / XML / JSON",
        description: "Convert data format",
        href: "/data/convert",
        primary: true,
      },
    ];
  }

  if (["md", "markdown", "html", "htm"].includes(ext)) {
    return [
      {
        title: "Markdown ↔ HTML",
        description: "Convert between MD and HTML",
        href: "/data/markdown-html",
        primary: true,
      },
    ];
  }

  // Fallback for any unknown file type -> can still zip or tar it!
  return [
    {
      title: "Create ZIP",
      description: "Compress this file into a .zip",
      href: "/archive/zip",
      primary: true,
    },
    {
      title: "Create TAR / GZ",
      description: "Package as .tar or .tar.gz",
      href: "/archive/tar",
    },
  ];
}
