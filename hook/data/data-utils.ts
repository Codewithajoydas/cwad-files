// hook/data/data-utils.ts
import Papa from "papaparse";
import * as yaml from "js-yaml";
import { XMLParser, XMLBuilder } from "fast-xml-parser";
import { marked } from "marked";
import TurndownService from "turndown";

export function jsonToCsv(
  jsonStr: string,
  delimiter = ",",
  header = true,
): string {
  const parsed = JSON.parse(jsonStr);
  const arr = Array.isArray(parsed) ? parsed : [parsed];
  return Papa.unparse(arr, { delimiter, header });
}

export function csvToJson(
  csvStr: string,
  pretty = true,
  dynamicTyping = true,
): string {
  const result = Papa.parse(csvStr, {
    header: true,
    skipEmptyLines: true,
    dynamicTyping,
  });
  return JSON.stringify(result.data, null, pretty ? 2 : 0);
}

export function convertDataFormat(
  content: string,
  from: "json" | "yaml" | "xml",
  to: "json" | "yaml" | "xml",
  indent = 2,
): string {
  let obj: unknown;
  if (from === "json") {
    obj = JSON.parse(content);
  } else if (from === "yaml") {
    obj = yaml.load(content);
  } else {
    const parser = new XMLParser({ ignoreAttributes: false });
    obj = parser.parse(content);
  }

  if (to === "json") {
    return JSON.stringify(obj, null, indent);
  }
  if (to === "yaml") {
    return yaml.dump(obj, { indent });
  }
  const builder = new XMLBuilder({
    ignoreAttributes: false,
    format: true,
    indentBy: " ".repeat(indent),
  });
  return builder.build(obj as Record<string, unknown>);
}

export function dataToSql(
  rows: Record<string, unknown>[],
  tableName = "records",
): string {
  if (!rows.length) return "";
  const columns = Object.keys(rows[0]);
  const colList = columns.map((c) => `\`${c}\``).join(", ");
  const lines = rows.map((row) => {
    const vals = columns.map((c) => {
      const v = row[c];
      if (v === null || v === undefined) return "NULL";
      if (typeof v === "number") return String(v);
      if (typeof v === "boolean") return v ? "TRUE" : "FALSE";
      return `'${String(v).replace(/'/g, "''")}'`;
    });
    return `INSERT INTO \`${tableName}\` (${colList}) VALUES (${vals.join(", ")});`;
  });
  return lines.join("\n");
}

export function markdownToHtml(md: string): string {
  return marked.parse(md, { async: false }) as string;
}

export function htmlToMarkdown(html: string): string {
  const td = new TurndownService();
  return td.turndown(html);
}

export function formatJson(raw: string, indent = 2, minify = false): string {
  const parsed = JSON.parse(raw);
  return minify ? JSON.stringify(parsed) : JSON.stringify(parsed, null, indent);
}
