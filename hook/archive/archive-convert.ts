// hook/archive/archive-convert.ts
import JSZip from "jszip";

export type ArchiveFormat = "zip" | "tar" | "tar.gz" | "gz";

export interface ExtractedEntry {
  name: string;
  data: Uint8Array;
}

const encoder = new TextEncoder();
const decoder = new TextDecoder();

function toBlobPart(input: Uint8Array): ArrayBuffer {
  const copy = new ArrayBuffer(input.byteLength);
  new Uint8Array(copy).set(input);
  return copy;
}

function detectFormat(fileName: string): ArchiveFormat {
  const lower = fileName.toLowerCase();
  if (lower.endsWith(".tar.gz") || lower.endsWith(".tgz")) return "tar.gz";
  if (lower.endsWith(".gz")) return "gz";
  if (lower.endsWith(".tar")) return "tar";
  return "zip";
}

function writeString(
  buf: Uint8Array,
  offset: number,
  length: number,
  str: string,
) {
  const bytes = encoder.encode(str);
  for (let i = 0; i < length; i++) {
    buf[offset + i] = i < bytes.length ? bytes[i] : 0;
  }
}

function writeOctal(
  buf: Uint8Array,
  offset: number,
  length: number,
  value: number,
) {
  const str = value.toString(8).padStart(length - 1, "0") + "\0";
  writeString(buf, offset, length, str);
}

function parseTar(tarBytes: Uint8Array): ExtractedEntry[] {
  const entries: ExtractedEntry[] = [];
  let offset = 0;

  while (offset + 512 <= tarBytes.length) {
    const header = tarBytes.subarray(offset, offset + 512);
    // Empty block signals end of archive
    if (header.every((b) => b === 0)) break;

    const name = decoder.decode(header.subarray(0, 100)).replace(/\0.*$/, "");
    const sizeStr = decoder
      .decode(header.subarray(124, 136))
      .replace(/\0.*$/, "")
      .trim();
    const typeFlag = header[156];
    const size = parseInt(sizeStr || "0", 8);

    offset += 512;

    if (name && typeFlag !== 53 /* '5' directory */ && size >= 0) {
      entries.push({
        name,
        data: tarBytes.slice(offset, offset + size),
      });
    }

    offset += Math.ceil(size / 512) * 512;
  }

  return entries;
}

function buildTar(entries: ExtractedEntry[]): Uint8Array {
  let totalSize = 0;
  for (const entry of entries) {
    totalSize += 512 + Math.ceil(entry.data.length / 512) * 512;
  }
  totalSize += 1024; // Two zero-filled end-of-archive blocks

  const out = new Uint8Array(totalSize);
  let offset = 0;

  for (const entry of entries) {
    const header = new Uint8Array(512);
    writeString(header, 0, 100, entry.name.slice(0, 100));
    writeOctal(header, 100, 8, 0o644);
    writeOctal(header, 108, 8, 0);
    writeOctal(header, 116, 8, 0);
    writeOctal(header, 124, 12, entry.data.length);
    writeOctal(header, 136, 12, Math.floor(Date.now() / 1000));
    writeString(header, 148, 8, "        "); // Checksum placeholder
    header[156] = 48; // '0' regular file
    writeString(header, 257, 6, "ustar\0");
    writeString(header, 263, 2, "00");

    let checksum = 0;
    for (let i = 0; i < 512; i++) checksum += header[i];
    const chkStr = checksum.toString(8).padStart(6, "0") + "\0 ";
    writeString(header, 148, 8, chkStr);

    out.set(header, offset);
    offset += 512;
    out.set(entry.data, offset);
    offset += Math.ceil(entry.data.length / 512) * 512;
  }

  return out;
}

async function gzipBytes(input: Uint8Array): Promise<Uint8Array> {
  const stream = new Blob([toBlobPart(input)])
    .stream()
    .pipeThrough(new CompressionStream("gzip"));
  return new Uint8Array(await new Response(stream).arrayBuffer());
}

async function gunzipBytes(input: Uint8Array): Promise<Uint8Array> {
  const stream = new Blob([toBlobPart(input)])
    .stream()
    .pipeThrough(new DecompressionStream("gzip"));
  return new Uint8Array(await new Response(stream).arrayBuffer());
}

export async function convertArchive(
  file: File,
  targetFormat: ArchiveFormat,
  compressionLevel = 6,
): Promise<{ file: File; entryCount: number; inputFormat: ArchiveFormat }> {
  const inputFormat = detectFormat(file.name);
  const rawBytes = new Uint8Array(await file.arrayBuffer());
  const baseName =
    file.name.replace(/\.(tar\.gz|tgz|tar|gz|zip)$/i, "") || "archive";

  // 1. Unpack source archive into entries
  let entries: ExtractedEntry[] = [];

  if (inputFormat === "zip") {
    const zip = await JSZip.loadAsync(rawBytes);
    for (const path of Object.keys(zip.files)) {
      const item = zip.files[path];
      if (!item.dir) {
        entries.push({
          name: path,
          data: await item.async("uint8array"),
        });
      }
    }
  } else if (inputFormat === "tar") {
    entries = parseTar(rawBytes);
  } else if (inputFormat === "tar.gz") {
    const tarBytes = await gunzipBytes(rawBytes);
    entries = parseTar(tarBytes);
  } else {
    const innerBytes = await gunzipBytes(rawBytes);
    entries = [{ name: baseName, data: innerBytes }];
  }

  if (entries.length === 0) {
    throw new Error("No files found inside the uploaded archive.");
  }

  // 2. Pack into target format
  if (targetFormat === "zip") {
    const zip = new JSZip();
    for (const entry of entries) {
      zip.file(entry.name, entry.data);
    }
    const blob = await zip.generateAsync({
      type: "blob",
      compression: "DEFLATE",
      compressionOptions: { level: compressionLevel },
    });
    return {
      file: new File([blob], `${baseName}.zip`, { type: "application/zip" }),
      entryCount: entries.length,
      inputFormat,
    };
  }

  if (targetFormat === "tar") {
    const tarBytes = buildTar(entries);
    const blob = new Blob([toBlobPart(tarBytes)], {
      type: "application/x-tar",
    });
    return {
      file: new File([blob], `${baseName}.tar`, { type: "application/x-tar" }),
      entryCount: entries.length,
      inputFormat,
    };
  }

  if (targetFormat === "tar.gz") {
    const tarBytes = buildTar(entries);
    const gzBytes = await gzipBytes(tarBytes);
    const blob = new Blob([toBlobPart(gzBytes)], { type: "application/gzip" });
    return {
      file: new File([blob], `${baseName}.tar.gz`, {
        type: "application/gzip",
      }),
      entryCount: entries.length,
      inputFormat,
    };
  }

  // Single .gz output (if multiple files, gzip the tar stream)
  const payload = entries.length === 1 ? entries[0].data : buildTar(entries);
  const gzBytes = await gzipBytes(payload);
  const outName =
    entries.length === 1 ? `${entries[0].name}.gz` : `${baseName}.tar.gz`;
  const blob = new Blob([toBlobPart(gzBytes)], { type: "application/gzip" });

  return {
    file: new File([blob], outName, { type: "application/gzip" }),
    entryCount: entries.length,
    inputFormat,
  };
}
