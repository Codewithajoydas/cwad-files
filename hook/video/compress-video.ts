// hook/video/compress-video.ts
import { fetchFile } from "@ffmpeg/util";
import { getFFmpeg } from "./ffmpeg-client";

export type VideoPreset =
  | "ultrafast"
  | "superfast"
  | "veryfast"
  | "fast"
  | "medium";

export interface CompressVideoParams {
  file: File;
  crf: number; // 18 (best quality) to 40 (smallest size)
  preset: VideoPreset;
  removeAudio: boolean;
  onProgress?: (percent: number) => void;
}

export default async function compressVideo({
  file,
  crf,
  preset,
  removeAudio,
  onProgress,
}: CompressVideoParams): Promise<File> {
  const ffmpeg = await getFFmpeg(onProgress);

  const ext = file.name.split(".").pop()?.toLowerCase() || "mp4";
  const inputName = `input-${Date.now()}.${ext}`;
  const outputName = `output-${Date.now()}.mp4`;

  await ffmpeg.writeFile(inputName, await fetchFile(file));

  const args = [
    "-i",
    inputName,
    "-c:v",
    "libx264",
    "-crf",
    String(crf),
    "-preset",
    preset,
    "-movflags",
    "+faststart",
  ];

  if (removeAudio) {
    args.push("-an");
  } else {
    args.push("-c:a", "aac", "-b:a", "128k");
  }

  args.push(outputName);

  try {
    await ffmpeg.exec(args);
    const data = await ffmpeg.readFile(outputName);

    const bytes =
      data instanceof Uint8Array
        ? new Uint8Array(data)
        : new TextEncoder().encode(data);

    const baseName = file.name.replace(/\.[^/.]+$/, "") || "compressed";
    const blob = new Blob([bytes], { type: "video/mp4" });

    return new File([blob], `${baseName}-compressed.mp4`, {
      type: "video/mp4",
    });
  } finally {
    // Clean up virtual filesystem to free browser RAM
    await ffmpeg.deleteFile(inputName).catch(() => {});
    await ffmpeg.deleteFile(outputName).catch(() => {});
  }
}
