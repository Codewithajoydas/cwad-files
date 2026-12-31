// hook/video/trim-video.ts
import { fetchFile } from "@ffmpeg/util";
import { getFFmpeg } from "./ffmpeg-client";

export interface TrimVideoParams {
  file: File;
  startTime: number; // seconds
  endTime: number; // seconds
  fastCopy?: boolean; // true = -c copy (instant), false = re-encode (frame-accurate)
  onProgress?: (percent: number) => void;
}

export function formatSeconds(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const hrs = Math.floor(safe / 3600);
  const mins = Math.floor((safe % 3600) / 60);
  const secs = safe % 60;
  return [hrs, mins, secs].map((v) => String(v).padStart(2, "0")).join(":");
}

export function parseTimeToSeconds(timeStr: string): number | null {
  const parts = timeStr.trim().split(":").map(Number);
  if (parts.some((n) => Number.isNaN(n) || n < 0)) return null;

  if (parts.length === 3) {
    return parts[0] * 3600 + parts[1] * 60 + parts[2];
  }
  if (parts.length === 2) {
    return parts[0] * 60 + parts[1];
  }
  if (parts.length === 1) {
    return parts[0];
  }
  return null;
}

export default async function trimVideo({
  file,
  startTime,
  endTime,
  fastCopy = true,
  onProgress,
}: TrimVideoParams): Promise<File> {
  if (endTime <= startTime) {
    throw new Error("End time must be greater than start time.");
  }

  const ffmpeg = await getFFmpeg(onProgress);

  const ext = file.name.split(".").pop()?.toLowerCase() || "mp4";
  const outputExt = fastCopy ? ext : "mp4";
  const inputName = `input-${Date.now()}.${ext}`;
  const outputName = `output-${Date.now()}.${outputExt}`;

  await ffmpeg.writeFile(inputName, await fetchFile(file));

  const duration = endTime - startTime;
  const args: string[] = [
    "-ss",
    formatSeconds(startTime),
    "-i",
    inputName,
    "-t",
    String(duration),
  ];

  if (fastCopy) {
    args.push("-c", "copy");
  } else {
    args.push(
      "-c:v",
      "libx264",
      "-preset",
      "fast",
      "-crf",
      "23",
      "-c:a",
      "aac",
      "-b:a",
      "128k",
      "-movflags",
      "+faststart",
    );
  }

  args.push(outputName);

  try {
    await ffmpeg.exec(args);
    const data = await ffmpeg.readFile(outputName);

    const bytes =
      data instanceof Uint8Array
        ? new Uint8Array(data)
        : new TextEncoder().encode(data);

    const baseName = file.name.replace(/\.[^/.]+$/, "") || "trimmed";
    const mimeType = fastCopy ? file.type || `video/${outputExt}` : "video/mp4";

    const blob = new Blob([bytes], { type: mimeType });
    return new File([blob], `${baseName}-trimmed.${outputExt}`, {
      type: mimeType,
    });
  } finally {
    await ffmpeg.deleteFile(inputName).catch(() => {});
    await ffmpeg.deleteFile(outputName).catch(() => {});
  }
}
