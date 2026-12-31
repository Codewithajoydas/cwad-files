// hook/pdf/images-to-pdf.ts
import { PDFDocument } from "pdf-lib";

export type PdfPageSize = "a4" | "letter" | "fit";
export type PdfOrientation = "portrait" | "landscape";

export interface ImagesToPdfParams {
  files: File[];
  pageSize: PdfPageSize;
  orientation: PdfOrientation;
  margin: number; // points (e.g. 0 to 60)
  outputFileName?: string;
  onProgress?: (percent: number) => void;
}

export interface ImagesToPdfResult {
  file: File;
  pageCount: number;
}

const PAGE_DIMENSIONS: Record<Exclude<PdfPageSize, "fit">, [number, number]> = {
  a4: [595.28, 841.89],
  letter: [612, 792],
};

async function fileToPngBytes(file: File): Promise<Uint8Array> {
  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const image = new Image();
      image.onload = () => resolve(image);
      image.onerror = () =>
        reject(new Error(`Failed to load image: ${file.name}`));
      image.src = objectUrl;
    });

    const canvas = document.createElement("canvas");
    canvas.width = img.naturalWidth;
    canvas.height = img.naturalHeight;

    const ctx = canvas.getContext("2d");
    if (!ctx) {
      throw new Error("Could not initialize canvas context.");
    }

    ctx.drawImage(img, 0, 0);

    const blob = await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob(
        (b) =>
          b ? resolve(b) : reject(new Error(`Failed to convert ${file.name}`)),
        "image/png",
      );
    });

    return new Uint8Array(await blob.arrayBuffer());
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

export default async function imagesToPdf({
  files,
  pageSize,
  orientation,
  margin,
  outputFileName = "images-to-pdf.pdf",
  onProgress,
}: ImagesToPdfParams): Promise<ImagesToPdfResult> {
  if (files.length === 0) {
    throw new Error("Please select at least 1 image.");
  }

  const pdfDoc = await PDFDocument.create();

  for (let i = 0; i < files.length; i++) {
    const file = files[i];
    const isJpeg = file.type === "image/jpeg" || /\.(jpe?g)$/i.test(file.name);
    const isPng = file.type === "image/png" || /\.png$/i.test(file.name);

    let embeddedImage;
    if (isJpeg) {
      const bytes = await file.arrayBuffer();
      embeddedImage = await pdfDoc.embedJpg(bytes);
    } else if (isPng) {
      const bytes = await file.arrayBuffer();
      embeddedImage = await pdfDoc.embedPng(bytes);
    } else {
      // Convert WebP / GIF / BMP / etc. to PNG for pdf-lib compatibility
      const pngBytes = await fileToPngBytes(file);
      embeddedImage = await pdfDoc.embedPng(pngBytes);
    }

    const imgWidth = embeddedImage.width;
    const imgHeight = embeddedImage.height;

    if (pageSize === "fit") {
      const page = pdfDoc.addPage([
        imgWidth + margin * 2,
        imgHeight + margin * 2,
      ]);
      page.drawImage(embeddedImage, {
        x: margin,
        y: margin,
        width: imgWidth,
        height: imgHeight,
      });
    } else {
      const [baseW, baseH] = PAGE_DIMENSIONS[pageSize];
      const pageW = orientation === "portrait" ? baseW : baseH;
      const pageH = orientation === "portrait" ? baseH : baseW;

      const page = pdfDoc.addPage([pageW, pageH]);
      const maxDrawW = Math.max(10, pageW - margin * 2);
      const maxDrawH = Math.max(10, pageH - margin * 2);

      const scale = Math.min(maxDrawW / imgWidth, maxDrawH / imgHeight);
      const drawW = imgWidth * scale;
      const drawH = imgHeight * scale;

      const x = (pageW - drawW) / 2;
      const y = (pageH - drawH) / 2;

      page.drawImage(embeddedImage, { x, y, width: drawW, height: drawH });
    }

    onProgress?.(Math.round(((i + 1) / files.length) * 90));
  }

  const pdfBytes = await pdfDoc.save({ useObjectStreams: true });
  onProgress?.(100);

  const safeName = outputFileName.toLowerCase().endsWith(".pdf")
    ? outputFileName
    : `${outputFileName}.pdf`;

  const blob = new Blob([new Uint8Array(pdfBytes)], {
    type: "application/pdf",
  });

  return {
    file: new File([blob], safeName, { type: "application/pdf" }),
    pageCount: pdfDoc.getPageCount(),
  };
}
