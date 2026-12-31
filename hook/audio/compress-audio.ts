// hook/audio/compress-audio.ts
import { fetchFile } from "@ffmpeg/util";
import { getFFmpeg } from "../video/ffmpeg-client";

export type CompressAudioFormat = "mp3" | "m4a" | "ogg";
export type CompressBitrate = "48k" | "64k" | "96k" | "128k";

export interface CompressAudioParams {
  file: File;
  format: CompressAudioFormat;
  bitrate: CompressBitrate;
  channels: 1 | 2;
  onProgress?: (percent: number) => void;
}

const MIME_MAP: Record<CompressAudioFormat, string> = {
  mp3: "audio/mpeg",
  m4a: "audio/mp4",
  ogg: "audio/ogg",
};

export default async function compressAudio({
  file,
  format,
  bitrate,
  channels,
  onProgress,
}: CompressAudioParams): Promise<File> {
  const ffmpeg = await getFFmpeg(onProgress);

  const inputExt = file.name.split(".").pop()?.toLowerCase() || "mp3";
  const inputName = `input-${Date.now()}.${inputExt}`;
  const outputName = `output-${Date.now()}.${format}`;

  await ffmpeg.writeFile(inputName, await fetchFile(file));

  const args: string[] = [
    "-i",
    inputName,
    "-ac",
    String(channels),
    "-b:a",
    bitrate,
  ];

  if (format === "mp3") {
    args.push("-c:a", "libmp3lame");
  } else if (format === "ogg") {
    args.push("-c:a", "libvorbis");
  } else {
    args.push("-c:a", "aac");
  }

  args.push(outputName);

  try {
    await ffmpeg.exec(args);
    const data = await ffmpeg.readFile(outputName);

    const bytes =
      data instanceof Uint8Array
        ? new Uint8Array(data)
        : new TextEncoder().encode(data);

    const baseName = file.name.replace(/\.[^/.]+$/, "") || "compressed-audio";
    const mimeType = MIME_MAP[format];
    const blob = new Blob([bytes], { type: mimeType });

    return new File([blob], `${baseName}-compressed.${format}`, {
      type: mimeType,
    });
  } finally {
    await ffmpeg.deleteFile(inputName).catch(() => {});
    await ffmpeg.deleteFile(outputName).catch(() => {});
  }
}
