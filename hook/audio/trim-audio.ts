// hook/audio/trim-audio.ts
import { fetchFile } from "@ffmpeg/util";
import { getFFmpeg } from "../video/ffmpeg-client";
import { formatSeconds } from "../video/trim-video";

export type TrimAudioFormat = "mp3" | "wav";

export interface TrimAudioParams {
  file: File;
  startTime: number; // seconds
  endTime: number; // seconds
  format: TrimAudioFormat;
  fadeOut?: boolean;
  onProgress?: (percent: number) => void;
}

const MIME_MAP: Record<TrimAudioFormat, string> = {
  mp3: "audio/mpeg",
  wav: "audio/wav",
};

export default async function trimAudio({
  file,
  startTime,
  endTime,
  format,
  fadeOut = false,
  onProgress,
}: TrimAudioParams): Promise<File> {
  if (endTime <= startTime) {
    throw new Error("End time must be greater than start time.");
  }

  const ffmpeg = await getFFmpeg(onProgress);

  const inputExt = file.name.split(".").pop()?.toLowerCase() || "mp3";
  const inputName = `input-${Date.now()}.${inputExt}`;
  const outputName = `output-${Date.now()}.${format}`;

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

  if (fadeOut && duration > 2) {
    const fadeStart = Math.max(0, duration - 2);
    args.push("-af", `afade=t=out:st=${fadeStart}:d=2`);
  }

  if (format === "mp3") {
    args.push("-c:a", "libmp3lame", "-b:a", "192k");
  } else {
    args.push("-c:a", "pcm_s16le");
  }

  args.push(outputName);

  try {
    await ffmpeg.exec(args);
    const data = await ffmpeg.readFile(outputName);

    const bytes =
      data instanceof Uint8Array
        ? new Uint8Array(data)
        : new TextEncoder().encode(data);

    const baseName = file.name.replace(/\.[^/.]+$/, "") || "trimmed-audio";
    const mimeType = MIME_MAP[format];
    const blob = new Blob([bytes], { type: mimeType });

    return new File([blob], `${baseName}-trimmed.${format}`, {
      type: mimeType,
    });
  } finally {
    await ffmpeg.deleteFile(inputName).catch(() => {});
    await ffmpeg.deleteFile(outputName).catch(() => {});
  }
}
