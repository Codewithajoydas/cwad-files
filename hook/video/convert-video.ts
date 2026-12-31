// hook/video/convert-video.ts
import { fetchFile } from "@ffmpeg/util";
import { getFFmpeg } from "./ffmpeg-client";

export type OutputVideoFormat = "mp4" | "webm" | "mov" | "mkv" | "gif";

export interface ConvertVideoParams {
  file: File;
  format: OutputVideoFormat;
  fps?: number;
  onProgress?: (percent: number) => void;
}

const MIME_MAP: Record<OutputVideoFormat, string> = {
  mp4: "video/mp4",
  webm: "video/webm",
  mov: "video/quicktime",
  mkv: "video/x-matroska",
  gif: "image/gif",
};

export default async function convertVideo({
  file,
  format,
  fps = 30,
  onProgress,
}: ConvertVideoParams): Promise<File> {
  const ffmpeg = await getFFmpeg(onProgress);

  const inputExt = file.name.split(".").pop()?.toLowerCase() || "mp4";
  const inputName = `input-${Date.now()}.${inputExt}`;
  const outputName = `output-${Date.now()}.${format}`;

  await ffmpeg.writeFile(inputName, await fetchFile(file));

  let args: string[] = [];

  if (format === "gif") {
    // High-compatibility GIF conversion capped at 480px wide for reasonable file size
    args = [
      "-i",
      inputName,
      "-vf",
      `fps=${Math.min(fps, 15)},scale=480:-1:flags=lanczos`,
      "-loop",
      "0",
      outputName,
    ];
  } else if (format === "webm") {
    args = [
      "-i",
      inputName,
      "-c:v",
      "libvpx",
      "-b:v",
      "1M",
      "-r",
      String(fps),
      "-c:a",
      "libvorbis",
      outputName,
    ];
  } else {
    // mp4, mov, mkv
    args = [
      "-i",
      inputName,
      "-c:v",
      "libx264",
      "-preset",
      "fast",
      "-crf",
      "23",
      "-r",
      String(fps),
      "-c:a",
      "aac",
      "-b:a",
      "128k",
    ];
    if (format === "mp4" || format === "mov") {
      args.push("-movflags", "+faststart");
    }
    args.push(outputName);
  }

  try {
    await ffmpeg.exec(args);
    const data = await ffmpeg.readFile(outputName);

    const bytes =
      data instanceof Uint8Array
        ? new Uint8Array(data)
        : new TextEncoder().encode(data);

    const baseName = file.name.replace(/\.[^/.]+$/, "") || "converted";
    const mimeType = MIME_MAP[format];
    const blob = new Blob([bytes], { type: mimeType });

    return new File([blob], `${baseName}.${format}`, { type: mimeType });
  } finally {
    await ffmpeg.deleteFile(inputName).catch(() => {});
    await ffmpeg.deleteFile(outputName).catch(() => {});
  }
}