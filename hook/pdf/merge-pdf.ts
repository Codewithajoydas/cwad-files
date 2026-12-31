// hook/pdf/merge-pdf.ts
import { PDFDocument } from "pdf-lib";

export interface MergePdfParams {
  files: File[];
  outputFileName?: string;
  onProgress?: (percent: number) => void;
}

export interface MergePdfResult {
  file: File;
  pageCount: number;
}

export default async function mergePdf({
  files,
  outputFileName = "merged-document.pdf",
  onProgress,
}: MergePdfParams): Promise<MergePdfResult> {
  if (files.length < 2) {
    throw new Error("Please select at least 2 PDF files to merge.");
  }

  const mergedPdf = await PDFDocument.create();
  let totalPages = 0;

  for (let i = 0; i < files.length; i++) {
    const file = files[i];
    const arrayBuffer = await file.arrayBuffer();
    const pdfDoc = await PDFDocument.load(arrayBuffer, {
      ignoreEncryption: true,
    });

    const copiedPages = await mergedPdf.copyPages(
      pdfDoc,
      pdfDoc.getPageIndices(),
    );

    copiedPages.forEach((page) => mergedPdf.addPage(page));
    totalPages += copiedPages.length;

    onProgress?.(Math.round(((i + 1) / files.length) * 90));
  }

  const mergedBytes = await mergedPdf.save({
    useObjectStreams: true,
  });

  onProgress?.(100);

  const safeName = outputFileName.toLowerCase().endsWith(".pdf")
    ? outputFileName
    : `${outputFileName}.pdf`;

  const blob = new Blob([new Uint8Array(mergedBytes)], {
    type: "application/pdf",
  });

  return {
    file: new File([blob], safeName, { type: "application/pdf" }),
    pageCount: totalPages,
  };
}
