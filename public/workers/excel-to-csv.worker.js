// public/workers/excel-to-csv.worker.js
importScripts("/workers/xlsx.full.min.js");

let cachedWorkbook = null;

self.onmessage = function (e) {
  const { type, buffer, sheetIndex, delimiter, skipEmpty, includeBom, maxPreviewRows } = e.data;

  try {
    if (type === "LOAD") {
      self.postMessage({ type: "STATUS", message: "Parsing workbook..." });
      cachedWorkbook = XLSX.read(buffer, {
        type: "array",
        cellStyles: false,
        cellHTML: false,
        cellNF: false,
      });

      self.postMessage({
        type: "LOADED",
        sheetNames: cachedWorkbook.SheetNames,
      });
      return;
    }

    if (type === "PREVIEW") {
      if (!cachedWorkbook) throw new Error("No workbook loaded.");
      const sheetName = cachedWorkbook.SheetNames[sheetIndex] || cachedWorkbook.SheetNames[0];
      const ws = cachedWorkbook.Sheets[sheetName];
      const range = ws["!ref"] ? XLSX.utils.decode_range(ws["!ref"]) : null;

      if (!range) {
        self.postMessage({
          type: "PREVIEW_READY",
          previewRows: [],
          totalRows: 0,
          totalCols: 0,
        });
        return;
      }

      const totalRows = range.e.r - range.s.r + 1;
      const totalCols = range.e.c - range.s.c + 1;

      // Only decode the first N rows for instant preview (uses almost zero RAM)
      const previewRange = {
        s: { r: range.s.r, c: range.s.c },
        e: { r: Math.min(range.e.r, range.s.r + (maxPreviewRows || 50) - 1), c: range.e.c },
      };

      const rows = XLSX.utils.sheet_to_json(ws, {
        header: 1,
        range: previewRange,
        blankrows: !skipEmpty,
        defval: "",
      });

      const previewRows = rows.map((r) =>
        Array.from({ length: totalCols }, (_, i) => String(r[i] ?? ""))
      );

      self.postMessage({
        type: "PREVIEW_READY",
        previewRows,
        totalRows,
        totalCols,
      });
      return;
    }

    if (type === "EXPORT_CSV") {
      if (!cachedWorkbook) throw new Error("No workbook loaded.");
      self.postMessage({ type: "STATUS", message: "Generating CSV..." });

      const sheetName = cachedWorkbook.SheetNames[sheetIndex] || cachedWorkbook.SheetNames[0];
      const ws = cachedWorkbook.Sheets[sheetName];

      const csv = XLSX.utils.sheet_to_csv(ws, {
        FS: delimiter,
        blankrows: !skipEmpty,
      });

      const finalCsv = includeBom ? "\uFEFF" + csv : csv;
      const blob = new Blob([finalCsv], {
        type: delimiter === "\t"
          ? "text/tab-separated-values;charset=utf-8"
          : "text/csv;charset=utf-8",
      });

      self.postMessage({
        type: "EXPORT_READY",
        blob,
        sheetName,
      });
      return;
    }

    if (type === "DISPOSE") {
      cachedWorkbook = null;
    }
  } catch (err) {
    self.postMessage({
      type: "ERROR",
      message: err && err.message ? err.message : "Failed to process spreadsheet.",
    });
  }
};