// hook/archive/inspect-archive.ts
import JSZip from "jszip";

export interface InspectedEntry {
  path: string;
  name: string;
  isDir: boolean;
  size: number;
  compressedSize: number;
  date: Date | null;
  data?: Uint8Array;
}

export interface InspectResult {
  format: "zip" | "tar" | "tar.gz" | "gz";
  entries: InspectedEntry[];
  totalUncompressed: number;
  fileCount: number;
  folderCount: number;
}

const decoder = new TextDecoder();

function detectFormat(fileName: string): "zip" | "tar" | "tar.gz" | "gz" {
  const lower = fileName.toLowerCase();
  if (lower.endsWith(".tar.gz") || lower.endsWith(".tgz")) return "tar.gz";
  if (lower.endsWith(".gz")) return "gz";
  if (lower.endsWith(".tar")) return "tar";
  return "zip";
}

function parseTarEntries(tarBytes: Uint8Array): InspectedEntry[] {
  const entries: InspectedEntry[] = [];
  let offset = 0;

  while (offset + 512 <= tarBytes.length) {
    const header = tarBytes.subarray(offset, offset + 512);
    if (header.every((b) => b === 0)) break;

    const path = decoder.decode(header.subarray(0, 100)).replace(/\0.*$/, "");
    const sizeStr = decoder
      .decode(header.subarray(124, 136))
      .replace(/\0.*$/, "")
      .trim();
    const mtimeStr = decoder
      .decode(header.subarray(136, 148))
      .replace(/\0.*$/, "")
      .trim();
    const typeFlag = header[156];
    const isDir = typeFlag === 53 || path.endsWith("/");
    const size = parseInt(sizeStr || "0", 8);
    const mtime = parseInt(mtimeStr || "0", 8);

    offset += 512;

    if (path) {
      const cleanName = path.replace(/\/$/, "").split("/").pop() || path;
      entries.push({
        path,
        name: cleanName,
        isDir,
        size: isDir ? 0 : size,
        compressedSize: isDir ? 0 : size,
        date: mtime > 0 ? new Date(mtime * 1000) : null,
        data: isDir ? undefined : tarBytes.slice(offset, offset + size),
      });
    }

    offset += Math.ceil(size / 512) * 512;
  }

  return entries;
}

function toArrayBuffer(bytes: Uint8Array): ArrayBuffer {
  const copy = new Uint8Array(bytes.byteLength);
  copy.set(bytes);
  return copy.buffer;
}

async function gunzipBytes(input: Uint8Array): Promise<Uint8Array> {
  const stream = new Blob([toArrayBuffer(input)])
    .stream()
    .pipeThrough(new DecompressionStream("gzip"));
  return new Uint8Array(await new Response(stream).arrayBuffer());
}

export async function inspectArchiveFile(file: File): Promise<InspectResult> {
  const format = detectFormat(file.name);
  const rawBytes = new Uint8Array(await file.arrayBuffer());
  const baseName =
    file.name.replace(/\.(tar\.gz|tgz|tar|gz|zip)$/i, "") || "file";

  let entries: InspectedEntry[] = [];

  if (format === "zip") {
    const zip = await JSZip.loadAsync(rawBytes);
    zip.forEach((relativePath, entry) => {
      const meta = entry as unknown as {
        _data?: { uncompressedSize?: number; compressedSize?: number };
      };
      const cleanName =
        relativePath.replace(/\/$/, "").split("/").pop() || relativePath;
      entries.push({
        path: relativePath,
        name: cleanName,
        isDir: entry.dir,
        size: meta._data?.uncompressedSize ?? 0,
        compressedSize: meta._data?.compressedSize ?? 0,
        date: entry.date ?? null,
      });
    });
  } else if (format === "tar") {
    entries = parseTarEntries(rawBytes);
  } else if (format === "tar.gz") {
    const tarBytes = await gunzipBytes(rawBytes);
    entries = parseTarEntries(tarBytes);
  } else {
    const inner = await gunzipBytes(rawBytes);
    entries = [
      {
        path: baseName,
        name: baseName,
        isDir: false,
        size: inner.length,
        compressedSize: rawBytes.length,
        date: file.lastModified ? new Date(file.lastModified) : null,
        data: inner,
      },
    ];
  }

  entries.sort((a, b) => {
    if (a.isDir !== b.isDir) return a.isDir ? -1 : 1;
    return a.path.localeCompare(b.path);
  });

  const fileCount = entries.filter((e) => !e.isDir).length;
  const folderCount = entries.filter((e) => e.isDir).length;
  const totalUncompressed = entries.reduce((sum, e) => sum + e.size, 0);

  return {
    format,
    entries,
    totalUncompressed,
    fileCount,
    folderCount,
  };
}

export async function downloadInspectedEntry(
  sourceFile: File,
  entry: InspectedEntry,
  format: "zip" | "tar" | "tar.gz" | "gz",
): Promise<void> {
  let blob: Blob;

  if (format === "zip") {
    const zip = await JSZip.loadAsync(await sourceFile.arrayBuffer());
    const item = zip.file(entry.path);
    if (!item) throw new Error("Entry not found inside ZIP.");
    blob = await item.async("blob");
  } else if (entry.data) {
    blob = new Blob([toArrayBuffer(entry.data)]);
  } else {
    throw new Error("Cannot extract this entry.");
  }

  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = entry.name;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
