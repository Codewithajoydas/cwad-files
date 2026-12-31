// src/lib/pending-file.ts
let pendingFiles: File[] = [];

export function setPendingFiles(files: File[]) {
  pendingFiles = files;
}

export function consumePendingFiles(): File[] {
  const files = pendingFiles;
  pendingFiles = []; // clear after reading so reloads stay clean
  return files;
}