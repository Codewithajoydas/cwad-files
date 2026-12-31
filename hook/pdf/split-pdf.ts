// hook/pdf/split-pdf.ts
import { PDFDocument } from "pdf-lib";
import JSZip from "jszip";

export type SplitMode = "range" | "all";

export interface SplitPdfParams {
  file: File;
  mode: SplitMode;
  ranges?: string; // e.g. "1-3, 5, 8-10"
  onProgress?: (percent: number) => void;
}

export interface SplitPdfResult {
  file: File;
  pageCount: number;
  extractedCount: number;
}

/**
 * Parses a human-readable page range string like "1-3, 5, 7-9"
 * into sorted, unique 0-based page indices.
 */
export function parsePageRanges(
  rangeStr: string,
  totalPages: number,
): number[] {
  const indices = new Set<number>();
  const parts = rangeStr
    .split(",")
    .map((p) => p.trim())
    .filter(Boolean);

  if (parts.length === 0) {
    throw new Error(
      "Please enter at least one page number or range (e.g. 1-3, 5).",
    );
  }

  for (const part of parts) {
    if (part.includes("-")) {
      const [startRaw, endRaw] = part.split("-").map((n) => n.trim());
      const start = Number(startRaw);
      const end = Number(endRaw);

      if (
        !Number.isInteger(start) ||
        !Number.isInteger(end) ||
        start < 1 ||
        end < 1
      ) {
        throw new Error(
          `Invalid range "${part}". Use positive numbers like 1-3.`,
        );
      }
      if (start > end) {
        throw new Error(
          `Invalid range "${part}". Start page cannot be greater than end page.`,
        );
      }
      if (end > totalPages) {
        throw new Error(
          `Page ${end} exceeds the document length (${totalPages} pages).`,
        );
      }

      for (let p = start; p <= end; p++) {
        indices.add(p - 1);
      }
    } else {
      const pageNum = Number(part);
      if (!Number.isInteger(pageNum) || pageNum < 1) {
        throw new Error(`Invalid page number "${part}".`);
      }
      if (pageNum > totalPages) {
        throw new Error(
          `Page ${pageNum} exceeds the document length (${totalPages} pages).`,
        );
      }
      indices.add(pageNum - 1);
    }
  }

  return Array.from(indices).sort((a, b) => a - b);
}

export async function getPdfPageCount(file: File): Promise<number> {
  const buffer = await file.arrayBuffer();
  const pdfDoc = await PDFDocument.load(buffer, { ignoreEncryption: true });
  return pdfDoc.getPageCount();
}

export default async function splitPdf({
  file,
  mode,
  ranges = "",
  onProgress,
}: SplitPdfParams): Promise<SplitPdfResult> {
  const arrayBuffer = await file.arrayBuffer();
  const sourcePdf = await PDFDocument.load(arrayBuffer, {
    ignoreEncryption: true,
  });
  const totalPages = sourcePdf.getPageCount();
  const baseName = file.name.replace(/\.[^/.]+$/, "") || "document";

  if (mode === "range") {
    const selectedIndices = parsePageRanges(ranges, totalPages);
    onProgress?.(30);

    const newPdf = await PDFDocument.create();
    const copiedPages = await newPdf.copyPages(sourcePdf, selectedIndices);
    copiedPages.forEach((page) => newPdf.addPage(page));

    onProgress?.(85);
    const pdfBytes = await newPdf.save({ useObjectStreams: true });
    onProgress?.(100);

    const blob = new Blob([new Uint8Array(pdfBytes)], {
      type: "application/pdf",
    });

    return {
      file: new File([blob], `${baseName}-extracted.pdf`, {
        type: "application/pdf",
      }),
      pageCount: totalPages,
      extractedCount: selectedIndices.length,
    };
  }

  // mode === "all": split every page into its own PDF inside a ZIP
  const zip = new JSZip();

  for (let i = 0; i < totalPages; i++) {
    const singlePdf = await PDFDocument.create();
    const [copiedPage] = await singlePdf.copyPages(sourcePdf, [i]);
    singlePdf.addPage(copiedPage);

    const bytes = await singlePdf.save({ useObjectStreams: true });
    const padded = String(i + 1).padStart(String(totalPages).length, "0");
    zip.file(`${baseName}-page-${padded}.pdf`, bytes);

    onProgress?.(Math.round(((i + 1) / totalPages) * 85));
  }

  const zipBlob = await zip.generateAsync({ type: "blob" });
  onProgress?.(100);

  return {
    file: new File([zipBlob], `${baseName}-split-pages.zip`, {
      type: "application/zip",
    }),
    pageCount: totalPages,
    extractedCount: totalPages,
  };
}
