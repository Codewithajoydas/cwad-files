# CWAD Files

A fast, free, ad-free, 100% client-side file converter, compressor, and utility toolkit. Every file is processed directly in the browser using native Web APIs and Web Workers — nothing is ever uploaded to a server.

## Features

- **Zero uploads:** All conversions run locally in memory inside your browser.
- **Large file support:** Heavy spreadsheet parsing runs in a dedicated Web Worker (`public/workers/excel-to-csv.worker.js`) so the UI never freezes on 50MB+ workbooks.
- **Smart dropzone:** Drop any file on `/` to auto-detect compatible tools and hand the file off in memory via `pending-file.ts` without re-uploading.
- **Keyboard-first UI:** Press `/` to focus search anywhere on the directory.
- **Minimalist layout:** Hairline-divided tool directory, collapsible sidebar with active-tab highlighting, and responsive dark/light theme support.

## Included Tools

### Video
- **Trim Video** (`/video/trim`) — Cut start and end timestamps locally.
- **Video to Audio** (`/video/to-audio`) — Extract MP3, WAV, or AAC tracks.

### Audio
- **Convert Audio** (`/audio/convert`) — Switch between MP3, WAV, OGG, AAC, and FLAC.
- **Compress Audio** (`/audio/compress`) — Reduce audio bitrate and file size.
- **Trim Audio** (`/audio/trim`) — Cut exact segments from any track.
- **Merge Audio** (`/audio/merge`) — Join multiple audio tracks into one file.

### Archive
- **Create ZIP** (`/archive/zip`) — Bundle files into a compressed `.zip` archive.
- **Extract Archive** (`/archive/extract`) — Browse and save individual files from a ZIP.
- **Merge ZIPs** (`/archive/merge`) — Combine two or more ZIP archives into one.
- **Create TAR / GZ** (`/archive/tar`) — Package files into `.tar`, `.tar.gz`, or `.gz` using `CompressionStream`.
- **Archive Converter** (`/archive/convert`) — Convert between ZIP, TAR, TAR.GZ, and GZ.
- **Inspect Archive** (`/archive/inspect`) — Preview folder trees, sizes, and export manifests as JSON or TXT.

### Spreadsheet
- **XLSX to XLS** (`/spreadsheet/xlsx-to-xls`) — Convert `.xlsx` workbooks to legacy `.xls`.
- **XLS to XLSX** (`/spreadsheet/xls-to-xlsx`) — Upgrade legacy `.xls` spreadsheets to `.xlsx`.
- **XLS / XLSX to CSV** (`/spreadsheet/to-csv`) — Web Worker-backed CSV/TSV export with delimiter picker, UTF-8 BOM option, and low-memory 50-row preview.
- **CSV / JSON to Excel** (`/spreadsheet/to-excel`) — Export CSV, TSV, or JSON datasets to XLSX, XLS, or ODS.
- **Excel to JSON** (`/spreadsheet/to-json`) — Convert sheet tabs into JSON arrays.
- **Excel to HTML Table** (`/spreadsheet/to-html`) — Generate clean or styled HTML table markup with live preview.
- **Merge Sheets** (`/spreadsheet/merge`) — Combine multiple Excel or CSV files into one sheet.

### Data
- **JSON to CSV** (`/data/json-to-csv`) — Convert JSON arrays to downloadable CSV.
- **CSV to JSON** (`/data/csv-to-json`) — Parse CSV text into typed JSON.
- **JSON / CSV to SQL** (`/data/to-sql`) — Generate single-row or batched SQL `INSERT` statements.
- **YAML / XML / JSON** (`/data/convert`) — Convert smoothly between JSON, YAML, and XML.
- **Markdown ↔ HTML** (`/data/markdown-html`) — Switch between Markdown source and HTML.
- **JSON Formatter** (`/data/json-format`) — Prettify, validate, or minify JSON.

## Tech Stack

- **Framework:** Next.js (App Router, Turbopack), React, TypeScript
- **UI:** Tailwind CSS, shadcn/ui, Lucide Icons
- **Processing:**
  - `jszip` (ZIP creation, extraction, inspection, merging)
  - `xlsx` / SheetJS (Spreadsheet read/write + offline Web Worker)
  - `papaparse` (CSV parsing and unparsing)
  - `js-yaml` (YAML parsing/dumping via namespace import `import * as yaml`)
  - `fast-xml-parser` (XML conversion)
  - `marked` & `turndown` (Markdown ↔ HTML)
  - Native `CompressionStream` / `DecompressionStream` (GZip / TAR.GZ)

## Getting Started

```bash
# 1. Install dependencies
npm install

# 2. Install converter libraries (if starting fresh)
npm install jszip xlsx papaparse js-yaml fast-xml-parser marked turndown
npm install -D @types/papaparse @types/js-yaml @types/turndown

# 3. Copy SheetJS locally so the Excel-to-CSV Web Worker runs offline
cp node_modules/xlsx/dist/xlsx.full.min.js public/workers/xlsx.full.min.js

# 4. Run development server
npm run dev
```

Open `http://localhost:3000` in your browser.

> **Windows PowerShell:** Use `Copy-Item node_modules\xlsx\dist\xlsx.full.min.js public\workers\xlsx.full.min.js` for step 3.

## Project Structure

```text
├── public/
│   ├── icon.svg
│   └── workers/
│       ├── excel-to-csv.worker.js
│       └── xlsx.full.min.js
├── hook/
│   ├── archive/          # archive-utils, archive-convert, create-tar, inspect-archive
│   ├── spreadsheet/      # excel-utils
│   └── data/             # data-utils
├── src/
│   ├── app/
│   │   ├── archive/
│   │   ├── audio/
│   │   ├── data/
│   │   ├── spreadsheet/
│   │   ├── video/
│   │   └── page.tsx
│   ├── components/
│   └── lib/
│       ├── detect-tools.ts
│       └── pending-file.ts
```

## Author

Built by **Ajoy Das** ([codewithajoydas.in](https://codewithajoydas.in))

## License

MIT