// hook/image/resize-image.ts
import Pica from "pica";

const pica = Pica();

export interface ResizeImageParams {
  file: File;
  width: number;
  height: number;
  mimeType?: "image/jpeg" | "image/png" | "image/webp";
  quality?: number; // 0 to 1
}

export default async function resizeImage({
  file,
  width,
  height,
  mimeType = "image/png",
  quality = 0.92,
}: ResizeImageParams): Promise<File> {
  const objectUrl = URL.createObjectURL(file);

  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const image = new Image();
      image.onload = () => resolve(image);
      image.onerror = () => reject(new Error("Failed to load image."));
      image.src = objectUrl;
    });

    const targetCanvas = document.createElement("canvas");
    targetCanvas.width = Math.max(1, Math.round(width));
    targetCanvas.height = Math.max(1, Math.round(height));

    await pica.resize(img, targetCanvas, {
      quality: 3, // Lanczos3 (highest sharpness)
    });

    const blob = await pica.toBlob(
      targetCanvas,
      mimeType,
      mimeType === "image/png" ? undefined : quality,
    );

    const ext =
      mimeType === "image/jpeg"
        ? "jpg"
        : mimeType === "image/webp"
          ? "webp"
          : "png";
    const baseName = file.name.replace(/\.[^/.]+$/, "") || "resized-image";

    return new File(
      [blob],
      `${baseName}-${targetCanvas.width}x${targetCanvas.height}.${ext}`,
      { type: mimeType },
    );
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}
