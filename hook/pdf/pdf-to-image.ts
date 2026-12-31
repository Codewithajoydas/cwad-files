// hook/pdf/pdf-to-image.ts
import JSZip from "jszip";

export type PdfOutputImageFormat = "png" | "jpeg";

export interface PdfToImageParams {
  file: File;
  format: PdfOutputImageFormat;
  dpi: 72 | 150 | 300;
  quality?: number; // 0.1 to 1 (used for JPEG)
  onProgress?: (percent: number) => void;
}

export interface ConvertedPdfPage {
  pageNumber: number;
  file: File;
  previewUrl: string;
  width: number;
  height: number;
}

export interface PdfToImageResult {
  pages: ConvertedPdfPage[];
  zipFile: File;
  pageCount: number;
}

export default async function pdfToImage({
  file,
  format,
  dpi,
  quality = 0.9,
  onProgress,
}: PdfToImageParams): Promise<PdfToImageResult> {
  const pdfjsLib = await import("pdfjs-dist");
  pdfjsLib.GlobalWorkerOptions.workerSrc = `https://unpkg.com/pdfjs-dist@${pdfjsLib.version}/build/pdf.worker.min.mjs`;

  const arrayBuffer = await file.arrayBuffer();
  const loadingTask = pdfjsLib.getDocument({ data: arrayBuffer });
  const sourcePdf = await loadingTask.promise;
  const pageCount = sourcePdf.numPages;

  const baseName = file.name.replace(/\.[^/.]+$/, "") || "document";
  const ext = format === "jpeg" ? "jpg" : "png";
  const mimeType = format === "jpeg" ? "image/jpeg" : "image/png";
  // PDF base unit is 72 DPI
  const scale = dpi / 72;

  const zip = new JSZip();
  const pages: ConvertedPdfPage[] = [];

  for (let i = 1; i <= pageCount; i++) {
    const page = await sourcePdf.getPage(i);
    const viewport = page.getViewport({ scale });

    const canvas = document.createElement("canvas");
    canvas.width = Math.floor(viewport.width);
    canvas.height = Math.floor(viewport.height);

    const ctx = canvas.getContext("2d");
    if (!ctx) {
      throw new Error("Could not initialize canvas context.");
    }

    // White background so transparent PDFs don't turn black in JPG
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    await page.render({
      canvasContext: ctx,
      viewport,
      canvas,
    }).promise;

    const blob = await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob(
        (b) =>
          b ? resolve(b) : reject(new Error(`Failed to render page ${i}.`)),
        mimeType,
        format === "jpeg" ? quality : undefined,
      );
    });

    const padded = String(i).padStart(String(pageCount).length, "0");
    const fileName = `${baseName}-page-${padded}.${ext}`;
    const pageFile = new File([blob], fileName, { type: mimeType });
    const previewUrl = URL.createObjectURL(pageFile);

    zip.file(fileName, blob);
    pages.push({
      pageNumber: i,
      file: pageFile,
      previewUrl,
      width: canvas.width,
      height: canvas.height,
    });

    onProgress?.(Math.round((i / pageCount) * 85));
  }

  const zipBlob = await zip.generateAsync({ type: "blob" });
  onProgress?.(100);

  return {
    pages,
    zipFile: new File([zipBlob], `${baseName}-images.zip`, {
      type: "application/zip",
    }),
    pageCount,
  };
}
