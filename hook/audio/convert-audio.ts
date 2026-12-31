// hook/audio/convert-audio.ts
import { fetchFile } from "@ffmpeg/util";
import { getFFmpeg } from "../video/ffmpeg-client";

export type AudioConvertFormat = "mp3" | "wav" | "ogg" | "m4a";
export type AudioBitrate = "96k" | "128k" | "192k" | "256k" | "320k";
export type AudioSampleRate = 22050 | 44100 | 48000;

export interface ConvertAudioParams {
  file: File;
  format: AudioConvertFormat;
  bitrate?: AudioBitrate;
  sampleRate?: AudioSampleRate;
  onProgress?: (percent: number) => void;
}

const MIME_MAP: Record<AudioConvertFormat, string> = {
  mp3: "audio/mpeg",
  wav: "audio/wav",
  ogg: "audio/ogg",
  m4a: "audio/mp4",
};

export default async function convertAudio({
  file,
  format,
  bitrate = "192k",
  sampleRate = 44100,
  onProgress,
}: ConvertAudioParams): Promise<File> {
  const ffmpeg = await getFFmpeg(onProgress);

  const inputExt = file.name.split(".").pop()?.toLowerCase() || "mp3";
  const inputName = `input-${Date.now()}.${inputExt}`;
  const outputName = `output-${Date.now()}.${format}`;

  await ffmpeg.writeFile(inputName, await fetchFile(file));

  const args: string[] = ["-i", inputName, "-ar", String(sampleRate)];

  if (format === "mp3") {
    args.push("-c:a", "libmp3lame", "-b:a", bitrate);
  } else if (format === "wav") {
    args.push("-c:a", "pcm_s16le");
  } else if (format === "ogg") {
    args.push("-c:a", "libvorbis", "-b:a", bitrate);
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

    const baseName = file.name.replace(/\.[^/.]+$/, "") || "converted-audio";
    const mimeType = MIME_MAP[format];
    const blob = new Blob([bytes], { type: mimeType });

    return new File([blob], `${baseName}.${format}`, { type: mimeType });
  } finally {
    await ffmpeg.deleteFile(inputName).catch(() => {});
    await ffmpeg.deleteFile(outputName).catch(() => {});
  }
}
