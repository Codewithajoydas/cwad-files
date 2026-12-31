// hook/pdf/compress-pdf.ts
import { PDFDocument } from "pdf-lib";

export type CompressionLevel = "low" | "medium" | "high";

export interface CompressPdfParams {
  file: File;
  level: CompressionLevel;
  onProgress?: (percent: number) => void;
}

export interface CompressPdfResult {
  file: File;
  pageCount: number;
}

const LEVEL_SETTINGS: Record<
  Exclude<CompressionLevel, "low">,
  { scale: number; quality: number }
> = {
  medium: { scale: 1.4, quality: 0.72 },
  high: { scale: 1.0, quality: 0.48 },
};

export default async function compressPdf({
  file,
  level,
  onProgress,
}: CompressPdfParams): Promise<CompressPdfResult> {
  const arrayBuffer = await file.arrayBuffer();
  const baseName = file.name.replace(/\.[^/.]+$/, "") || "compressed";

  // LOW: Lossless structural optimization (keeps text selectable)
  if (level === "low") {
    onProgress?.(25);
    const pdfDoc = await PDFDocument.load(arrayBuffer, {
      ignoreEncryption: true,
    });
    pdfDoc.setTitle("");
    pdfDoc.setAuthor("");
    pdfDoc.setSubject("");
    pdfDoc.setKeywords([]);
    pdfDoc.setProducer("");
    pdfDoc.setCreator("");

    onProgress?.(75);
    const compressedBytes = await pdfDoc.save({
      useObjectStreams: true,
      addDefaultPage: false,
    });

    onProgress?.(100);
    const blob = new Blob([new Uint8Array(compressedBytes)], {
      type: "application/pdf",
    });

    return {
      file: new File([blob], `${baseName}-compressed.pdf`, {
        type: "application/pdf",
      }),
      pageCount: pdfDoc.getPageCount(),
    };
  }

  // MEDIUM / HIGH: Rasterize pages to compressed JPEG and rebuild PDF
  const pdfjsLib = await import("pdfjs-dist");
  pdfjsLib.GlobalWorkerOptions.workerSrc = `https://unpkg.com/pdfjs-dist@${pdfjsLib.version}/build/pdf.worker.min.mjs`;

  const loadingTask = pdfjsLib.getDocument({ data: arrayBuffer });
  const sourcePdf = await loadingTask.promise;
  const pageCount = sourcePdf.numPages;

  const newPdf = await PDFDocument.create();
  const { scale, quality } = LEVEL_SETTINGS[level];

  for (let i = 1; i <= pageCount; i++) {
    const page = await sourcePdf.getPage(i);
    const originalViewport = page.getViewport({ scale: 1 });
    const renderViewport = page.getViewport({ scale });

    const canvas = document.createElement("canvas");
    canvas.width = Math.floor(renderViewport.width);
    canvas.height = Math.floor(renderViewport.height);

    const ctx = canvas.getContext("2d");
    if (!ctx) {
      throw new Error("Could not initialize canvas context.");
    }

    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    await page.render({
      canvasContext: ctx,
      viewport: renderViewport,
      canvas,
    }).promise;

    const jpegDataUrl = canvas.toDataURL("image/jpeg", quality);
    const jpegBytes = await fetch(jpegDataUrl).then((res) => res.arrayBuffer());
    const embeddedImage = await newPdf.embedJpg(jpegBytes);

    const pdfPage = newPdf.addPage([
      originalViewport.width,
      originalViewport.height,
    ]);
    pdfPage.drawImage(embeddedImage, {
      x: 0,
      y: 0,
      width: originalViewport.width,
      height: originalViewport.height,
    });

    onProgress?.(Math.round((i / pageCount) * 95));
  }

  const finalBytes = await newPdf.save({ useObjectStreams: true });
  onProgress?.(100);

  const blob = new Blob([new Uint8Array(finalBytes)], {
    type: "application/pdf",
  });

  return {
    file: new File([blob], `${baseName}-compressed.pdf`, {
      type: "application/pdf",
    }),
    pageCount,
  };
}
