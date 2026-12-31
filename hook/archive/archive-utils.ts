import JSZip from "jszip";

export interface ArchiveEntry {
  name: string;
  isDir: boolean;
  size: number;
  compressedSize: number;
  date: Date;
}

export async function createZipFromFiles(
  files: File[],
  compressionLevel = 6,
  zipName = "archive.zip"
): Promise<File> {
  const zip = new JSZip();
  for (const file of files) {
    const buffer = await file.arrayBuffer();
    zip.file(file.name, buffer);
  }
  const blob = await zip.generateAsync({
    type: "blob",
    compression: "DEFLATE",
    compressionOptions: { level: compressionLevel },
  });
  const finalName = zipName.endsWith(".zip") ? zipName : `${zipName}.zip`;
  return new File([blob], finalName, { type: "application/zip" });
}

export async function inspectZip(file: File): Promise<ArchiveEntry[]> {
  const zip = await JSZip.loadAsync(await file.arrayBuffer());
  const entries: ArchiveEntry[] = [];
  zip.forEach((relativePath, entry) => {
    const data = entry as unknown as { _data?: { uncompressedSize?: number; compressedSize?: number } };
    entries.push({
      name: relativePath,
      isDir: entry.dir,
      size: data._data?.uncompressedSize ?? 0,
      compressedSize: data._data?.compressedSize ?? 0,
      date: entry.date,
    });
  });
  return entries.sort((a, b) => a.name.localeCompare(b.name));
}

export async function extractZipEntry(file: File, entryName: string): Promise<Blob> {
  const zip = await JSZip.loadAsync(await file.arrayBuffer());
  const entry = zip.file(entryName);
  if (!entry) throw new Error(`File not found in archive: ${entryName}`);
  return await entry.async("blob");
}

export async function mergeZipFiles(
  files: File[],
  compressionLevel = 6,
  handleDuplicates: "rename" | "overwrite" = "rename"
): Promise<File> {
  const merged = new JSZip();
  const seen = new Map<string, number>();

  for (const file of files) {
    const zip = await JSZip.loadAsync(await file.arrayBuffer());
    const entries = Object.keys(zip.files);
    for (const path of entries) {
      const entry = zip.files[path];
      if (entry.dir) continue;
      let targetPath = path;
      if (handleDuplicates === "rename" && seen.has(path)) {
        const count = seen.get(path)! + 1;
        seen.set(path, count);
        const dot = path.lastIndexOf(".");
        targetPath = dot > 0
          ? `${path.slice(0, dot)}-${count}${path.slice(dot)}`
          : `${path}-${count}`;
      } else {
        seen.set(path, 1);
      }
      const data = await entry.async("uint8array");
      merged.file(targetPath, data);
    }
  }

  const blob = await merged.generateAsync({
    type: "blob",
    compression: "DEFLATE",
    compressionOptions: { level: compressionLevel },
  });
  return new File([blob], "merged-archive.zip", { type: "application/zip" });
}
