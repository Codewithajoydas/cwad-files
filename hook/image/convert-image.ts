// hook/image/convert-image.ts
import {
  ImageMagick,
  MagickFormat,
  initializeImageMagick,
} from "@imagemagick/magick-wasm";

export type OutputImageFormat =
  | "jpeg"
  | "jpg"
  | "png"
  | "webp"
  | "avif"
  | "gif"
  | "bmp"
  | "tiff"
  | "ico";

const FORMAT_MAP: Record<OutputImageFormat, MagickFormat> = {
  jpeg: MagickFormat.Jpeg,
  jpg: MagickFormat.Jpeg,
  png: MagickFormat.Png,
  webp: MagickFormat.WebP,
  avif: MagickFormat.Avif,
  gif: MagickFormat.Gif,
  bmp: MagickFormat.Bmp,
  tiff: MagickFormat.Tiff,
  ico: MagickFormat.Ico,
};

let initialized = false;

async function ensureMagick() {
  if (initialized) return;
  const wasmUrl = new URL(
    "@imagemagick/magick-wasm/magick.wasm",
    import.meta.url,
  );
  const res = await fetch(wasmUrl);
  const wasmBytes = await res.arrayBuffer();
  await initializeImageMagick(wasmBytes);
  initialized = true;
}

export interface ConvertImageParams {
  file: File;
  format: OutputImageFormat;
  quality?: number; // 1 to 100
  backgroundColor?: string;
}

export default async function convertImage({
  file,
  format,
  quality = 90,
}: ConvertImageParams): Promise<File> {
  await ensureMagick();

  const bytes = new Uint8Array(await file.arrayBuffer());
  const magickFormat = FORMAT_MAP[format];

  return new Promise<File>((resolve, reject) => {
    try {
      ImageMagick.read(bytes, (image) => {
        image.quality = quality;

        image.write(magickFormat, (outputBytes) => {
          const ext = format === "jpeg" ? "jpg" : format;
          const mimeType = format === "jpg" ? "image/jpeg" : `image/${format}`;
          const baseName = file.name.replace(/\.[^/.]+$/, "") || "converted";

          const blob = new Blob([new Uint8Array(outputBytes)], {
            type: mimeType,
          });
          resolve(new File([blob], `${baseName}.${ext}`, { type: mimeType }));
        });
      });
    } catch (err) {
      reject(
        err instanceof Error ? err : new Error("Image conversion failed."),
      );
    }
  });
}
