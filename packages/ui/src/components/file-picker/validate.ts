export type FileRejection = {file: File; reason: "type" | "size" | "count"};
export type FileLimits = {
  /** Comma-separated extensions, MIME types or type wildcards, as on a native file input. */
  accept?: string;
  multiple?: boolean;
  /** Maximum size of each file in bytes. */
  maxSize?: number;
  /** Maximum accepted files per selection when multiple is enabled. */
  maxFiles?: number;
};

function matches(file: File, pattern: string) {
  if (pattern.startsWith(".")) return file.name.toLowerCase().endsWith(pattern);
  if (pattern.endsWith("/*")) return file.type.toLowerCase().startsWith(pattern.slice(0, -1));
  return file.type.toLowerCase() === pattern;
}

export function validateFiles(files: FileList, {accept = "", multiple, maxSize = Infinity, maxFiles = Infinity}: FileLimits) {
  const patterns = accept
    .toLowerCase()
    .split(",")
    .map((pattern) => pattern.trim())
    .filter(Boolean);
  const limit = multiple ? Math.floor(maxFiles) : 1;
  const accepted: File[] = [];
  const rejected: FileRejection[] = [];
  for (const file of files) {
    if (patterns.length && !patterns.some((pattern) => matches(file, pattern))) rejected.push({file, reason: "type"});
    else if (file.size > maxSize) rejected.push({file, reason: "size"});
    else if (accepted.length >= limit) rejected.push({file, reason: "count"});
    else accepted.push(file);
  }
  return {accepted, rejected};
}
