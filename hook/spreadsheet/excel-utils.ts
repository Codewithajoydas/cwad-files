import * as XLSX from "xlsx";

export async function readWorkbook(file: File): Promise<XLSX.WorkBook> {
  const buffer = await file.arrayBuffer();
  return XLSX.read(buffer, { type: "array" });
}

export function getSheetNames(wb: XLSX.WorkBook): string[] {
  return wb.SheetNames;
}

export async function convertWorkbookFormat(
  file: File,
  bookType: "xlsx" | "xls" | "ods" | "csv" | "html",
  sheetIndex = 0
): Promise<File> {
  const wb = await readWorkbook(file);
  const baseName = file.name.replace(/\.[^/.]+$/, "") || "converted";

  if (bookType === "csv") {
    const sheetName = wb.SheetNames[sheetIndex] ?? wb.SheetNames[0];
    const csv = XLSX.utils.sheet_to_csv(wb.Sheets[sheetName]);
    return new File([csv], `${baseName}.csv`, { type: "text/csv;charset=utf-8" });
  }

  if (bookType === "html") {
    const sheetName = wb.SheetNames[sheetIndex] ?? wb.SheetNames[0];
    const html = XLSX.utils.sheet_to_html(wb.Sheets[sheetName]);
    return new File([html], `${baseName}.html`, { type: "text/html;charset=utf-8" });
  }

  const out = XLSX.write(wb, { bookType, type: "array" });
  const mimeMap = {
    xlsx: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    xls: "application/vnd.ms-excel",
    ods: "application/vnd.oasis.opendocument.spreadsheet",
  };
  return new File([out], `${baseName}.${bookType}`, { type: mimeMap[bookType] });
}

export async function excelToJsonFile(
  file: File,
  sheetIndex = 0,
  prettyPrint = true
): Promise<{ file: File; json: string }> {
  const wb = await readWorkbook(file);
  const sheetName = wb.SheetNames[sheetIndex] ?? wb.SheetNames[0];
  const rows = XLSX.utils.sheet_to_json(wb.Sheets[sheetName], { defval: null });
  const json = JSON.stringify(rows, null, prettyPrint ? 2 : 0);
  const baseName = file.name.replace(/\.[^/.]+$/, "") || "data";
  return {
    file: new File([json], `${baseName}.json`, { type: "application/json" }),
    json,
  };
}

export async function jsonOrCsvToExcel(
  file: File,
  bookType: "xlsx" | "xls" | "ods" = "xlsx",
  sheetName = "Sheet1"
): Promise<File> {
  const ext = file.name.split(".").pop()?.toLowerCase();
  const text = await file.text();
  let ws: XLSX.WorkSheet;

  if (ext === "json") {
    const parsed = JSON.parse(text);
    const arr = Array.isArray(parsed) ? parsed : [parsed];
    ws = XLSX.utils.json_to_sheet(arr);
  } else {
    const wbTemp = XLSX.read(text, { type: "string" });
    ws = wbTemp.Sheets[wbTemp.SheetNames[0]];
  }

  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, sheetName);
  const out = XLSX.write(wb, { bookType, type: "array" });
  const baseName = file.name.replace(/\.[^/.]+$/, "") || "spreadsheet";
  const mimeMap = {
    xlsx: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    xls: "application/vnd.ms-excel",
    ods: "application/vnd.oasis.opendocument.spreadsheet",
  };
  return new File([out], `${baseName}.${bookType}`, { type: mimeMap[bookType] });
}

export async function mergeSpreadsheets(
  files: File[],
  outputType: "xlsx" | "csv" = "xlsx",
  includeSource = false
): Promise<File> {
  const mergedRows: Record<string, unknown>[] = [];
  for (const file of files) {
    const wb = await readWorkbook(file);
    for (const sName of wb.SheetNames) {
      const rows = XLSX.utils.sheet_to_json<Record<string, unknown>>(
        wb.Sheets[sName],
        { defval: "" }
      );
      for (const row of rows) {
        mergedRows.push(
          includeSource ? { _source: `${file.name} (${sName})`, ...row } : row
        );
      }
    }
  }

  const ws = XLSX.utils.json_to_sheet(mergedRows);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, "Merged");

  if (outputType === "csv") {
    const csv = XLSX.utils.sheet_to_csv(ws);
    return new File([csv], "merged.csv", { type: "text/csv;charset=utf-8" });
  }

  const out = XLSX.write(wb, { bookType: "xlsx", type: "array" });
  return new File([out], "merged.xlsx", {
    type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  });
}
