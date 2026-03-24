import type { FileEntry } from "@/types/review";

/**
 * Extensions we treat as binary / non-text — not selectable for review.
 * Everything else (including .md, .txt, .json, source code) is reviewable.
 */
const NON_REVIEWABLE_EXTENSIONS = new Set([
  "png",
  "jpg",
  "jpeg",
  "gif",
  "webp",
  "ico",
  "bmp",
  "tif",
  "tiff",
  "pdf",
  "zip",
  "gz",
  "tar",
  "7z",
  "rar",
  "br",
  "xz",
  "exe",
  "dll",
  "so",
  "dylib",
  "wasm",
  "mp3",
  "mp4",
  "webm",
  "ogg",
  "mkv",
  "mov",
  "avi",
  "wmv",
  "woff",
  "woff2",
  "ttf",
  "otf",
  "eot",
  "pyc",
  "pyo",
  "class",
  "jar",
  "sqlite",
  "db",
  "bin",
  "dmg",
  "iso",
  "egg",
  "whl",
  "pak",
  "asar",
]);

function extensionOf(path: string): string {
  const base = path.split("/").pop() ?? path;
  const dot = base.lastIndexOf(".");
  if (dot <= 0 || dot === base.length - 1) return "";
  return base.slice(dot + 1).toLowerCase();
}

export function getRelativePath(file: File): string {
  const w = (file as File & { webkitRelativePath?: string }).webkitRelativePath;
  return w && w.length > 0 ? w : file.name;
}

/** Path segments to skip (lowercase). Avoids indexing huge dirs like node_modules. */
const SKIP_DIR_SEGMENTS = new Set([
  "node_modules",
  ".git",
  ".svn",
  ".hg",
  ".next",
  "dist",
  "build",
  ".cache",
  "coverage",
  ".turbo",
  ".nuxt",
  ".output",
  "vendor",
  ".venv",
  "venv",
  "__pycache__",
  ".parcel-cache",
  ".vercel",
  ".svelte-kit",
  "target",
  "pods",
  ".gradle",
  ".idea",
  ".vs",
  "out",
  "obj",
]);

/** True if any path segment should be excluded from the project tree. */
export function shouldSkipProjectPath(relativePath: string): boolean {
  for (const segment of relativePath.split("/")) {
    if (!segment) continue;
    if (SKIP_DIR_SEGMENTS.has(segment.toLowerCase())) return true;
  }
  return false;
}

const SCAN_CHUNK = 4000;

/**
 * Walks the browser FileList in chunks (with yields) so the tab stays responsive.
 * Filters out heavy/irrelevant directories via {@link shouldSkipProjectPath}.
 */
export function processFileListToEntriesChunked(
  list: FileList,
  onProgress?: (processed: number, total: number) => void
): Promise<FileEntry[]> {
  const total = list.length;
  const out: FileEntry[] = [];
  let i = 0;

  return new Promise((resolve) => {
    function step() {
      const end = Math.min(i + SCAN_CHUNK, total);
      for (; i < end; i++) {
        const file = list.item(i);
        if (!file) continue;
        const relativePath = getRelativePath(file);
        if (shouldSkipProjectPath(relativePath)) continue;
        out.push({ file, relativePath });
      }
      onProgress?.(i, total);
      if (i < total) {
        setTimeout(step, 0);
      } else {
        out.sort((a, b) => a.relativePath.localeCompare(b.relativePath));
        resolve(out);
      }
    }
    setTimeout(step, 0);
  });
}

/** Synchronous path; prefer {@link processFileListToEntriesChunked} for folder picks. */
export function fileListToEntries(list: FileList | null): FileEntry[] {
  if (!list || list.length === 0) return [];
  const out: FileEntry[] = [];
  for (let j = 0; j < list.length; j++) {
    const file = list.item(j);
    if (!file) continue;
    const relativePath = getRelativePath(file);
    if (shouldSkipProjectPath(relativePath)) continue;
    out.push({ file, relativePath });
  }
  return out.sort((a, b) => a.relativePath.localeCompare(b.relativePath));
}

/** True if the path can be selected for text review (e.g. source, markdown, configs). */
export function isReviewableFile(relativePath: string): boolean {
  const ext = extensionOf(relativePath).toLowerCase();
  if (!ext) return true;
  return !NON_REVIEWABLE_EXTENSIONS.has(ext);
}

export function entriesToMap(entries: FileEntry[]): Map<string, File> {
  const map = new Map<string, File>();
  for (const e of entries) {
    map.set(e.relativePath, e.file);
  }
  return map;
}
