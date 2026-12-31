// hook/archive/create-tar.ts
export type TarOutputFormat = "tar" | "tar.gz" | "gz";

const encoder = new TextEncoder();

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

function bytesToBlob(bytes: Uint8Array, type: string): Blob {
  const copy = new Uint8Array(bytes.length);
  copy.set(bytes);
  return new Blob([copy.buffer], { type });
}

async function gzipBytes(input: Uint8Array): Promise<Uint8Array> {
  const stream = bytesToBlob(input, "application/octet-stream")
    .stream()
    .pipeThrough(new CompressionStream("gzip"));
  return new Uint8Array(await new Response(stream).arrayBuffer());
}

async function buildTarFromFiles(files: File[]): Promise<Uint8Array> {
  const items: { name: string; data: Uint8Array; mtime: number }[] = [];

  for (const file of files) {
    items.push({
      name: file.name,
      data: new Uint8Array(await file.arrayBuffer()),
      mtime: Math.floor((file.lastModified || Date.now()) / 1000),
    });
  }

  let totalSize = 0;
  for (const item of items) {
    totalSize += 512 + Math.ceil(item.data.length / 512) * 512;
  }
  totalSize += 1024; // Two zero-filled end-of-archive blocks

  const out = new Uint8Array(totalSize);
  let offset = 0;

  for (const item of items) {
    const header = new Uint8Array(512);
    writeString(header, 0, 100, item.name.slice(0, 100));
    writeOctal(header, 100, 8, 0o644);
    writeOctal(header, 108, 8, 0);
    writeOctal(header, 116, 8, 0);
    writeOctal(header, 124, 12, item.data.length);
    writeOctal(header, 136, 12, item.mtime);
    writeString(header, 148, 8, "        "); // Checksum placeholder
    header[156] = 48; // '0' regular file
    writeString(header, 257, 6, "ustar\0");
    writeString(header, 263, 2, "00");

    let checksum = 0;
    for (let i = 0; i < 512; i++) checksum += header[i];
    writeString(header, 148, 8, checksum.toString(8).padStart(6, "0") + "\0 ");

    out.set(header, offset);
    offset += 512;
    out.set(item.data, offset);
    offset += Math.ceil(item.data.length / 512) * 512;
  }

  return out;
}

export async function createTarOrGz(
  files: File[],
  format: TarOutputFormat,
  archiveName = "archive",
): Promise<File> {
  if (files.length === 0) {
    throw new Error("Please select at least 1 file.");
  }

  const cleanBase =
    archiveName.replace(/\.(tar\.gz|tgz|tar|gz)$/i, "").trim() || "archive";

  if (format === "tar") {
    const tarBytes = await buildTarFromFiles(files);
    const blob = bytesToBlob(tarBytes, "application/x-tar");
    return new File([blob], `${cleanBase}.tar`, { type: "application/x-tar" });
  }

  if (format === "tar.gz") {
    const tarBytes = await buildTarFromFiles(files);
    const gzBytes = await gzipBytes(tarBytes);
    const blob = bytesToBlob(gzBytes, "application/gzip");
    return new File([blob], `${cleanBase}.tar.gz`, {
      type: "application/gzip",
    });
  }

  // format === "gz"
  if (files.length === 1) {
    const raw = new Uint8Array(await files[0].arrayBuffer());
    const gzBytes = await gzipBytes(raw);
    const blob = bytesToBlob(gzBytes, "application/gzip");
    return new File([blob], `${files[0].name}.gz`, {
      type: "application/gzip",
    });
  }

  // GZ natively compresses a single stream, so wrap multiple files in TAR first
  const tarBytes = await buildTarFromFiles(files);
  const gzBytes = await gzipBytes(tarBytes);
  const blob = bytesToBlob(gzBytes, "application/gzip");
  return new File([blob], `${cleanBase}.tar.gz`, { type: "application/gzip" });
}
