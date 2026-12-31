// hook/video/extract-audio.ts
import { fetchFile } from "@ffmpeg/util";
import { getFFmpeg } from "./ffmpeg-client";

export type OutputAudioFormat = "mp3" | "wav" | "aac";
export type AudioBitrate = "96k" | "128k" | "192k" | "320k";

export interface ExtractAudioParams {
  file: File;
  format: OutputAudioFormat;
  bitrate?: AudioBitrate;
  onProgress?: (percent: number) => void;
}

const MIME_MAP: Record<OutputAudioFormat, string> = {
  mp3: "audio/mpeg",
  wav: "audio/wav",
  aac: "audio/aac",
};

const EXT_MAP: Record<OutputAudioFormat, string> = {
  mp3: "mp3",
  wav: "wav",
  aac: "m4a",
};

export default async function extractAudio({
  file,
  format,
  bitrate = "192k",
  onProgress,
}: ExtractAudioParams): Promise<File> {
  const ffmpeg = await getFFmpeg(onProgress);

  const inputExt = file.name.split(".").pop()?.toLowerCase() || "mp4";
  const outputExt = EXT_MAP[format];
  const inputName = `input-${Date.now()}.${inputExt}`;
  const outputName = `output-${Date.now()}.${outputExt}`;

  await ffmpeg.writeFile(inputName, await fetchFile(file));

  const args: string[] = ["-i", inputName, "-vn"];

  if (format === "mp3") {
    args.push("-c:a", "libmp3lame", "-b:a", bitrate);
  } else if (format === "wav") {
    args.push("-c:a", "pcm_s16le", "-ar", "44100");
  } else {
    args.push("-c:a", "aac", "-b:a", bitrate);
  }

  args.push(outputName);

  try {
    await ffmpeg.exec(args);
    const data = await ffmpeg.readFile(outputName);

    const bytes =
      data instanceof Uint8Array
        ? new Uint8Array(data)
        : new TextEncoder().encode(data);

    const baseName = file.name.replace(/\.[^/.]+$/, "") || "extracted-audio";
    const mimeType = MIME_MAP[format];
    const blob = new Blob([bytes], { type: mimeType });

    return new File([blob], `${baseName}.${outputExt}`, { type: mimeType });
  } finally {
    await ffmpeg.deleteFile(inputName).catch(() => {});
    await ffmpeg.deleteFile(outputName).catch(() => {});
  }
}
