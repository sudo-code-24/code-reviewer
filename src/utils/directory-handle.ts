import type { FileEntry } from "@/types/review";
import { shouldSkipProjectPath } from "@/utils/file-handling";

const PROGRESS_EVERY = 2000;

/** Chromium directory iteration; TS `lib.dom` may omit async iterators. */
export function directoryValues(
  dir: FileSystemDirectoryHandle
): AsyncIterable<FileSystemHandle> {
  return (
    dir as unknown as {
      values(): AsyncIterable<FileSystemHandle>;
    }
  ).values();
}

/**
 * Walks a directory from the File System Access API, yielding to the event loop
 * so the UI can update. Skips paths per {@link shouldSkipProjectPath}.
 */
export async function collectEntriesFromDirectoryHandle(
  root: FileSystemDirectoryHandle,
  isCancelled: () => boolean,
  onProgress: (processed: number) => void
): Promise<FileEntry[]> {
  const out: FileEntry[] = [];

  async function walk(
    dir: FileSystemDirectoryHandle,
    basePath: string
  ): Promise<void> {
    for await (const entry of directoryValues(dir)) {
      if (isCancelled()) return;

      const name = entry.name;
      const rel = basePath ? `${basePath}/${name}` : name;

      if (entry.kind === "directory") {
        if (shouldSkipProjectPath(rel)) continue;
        await walk(entry as FileSystemDirectoryHandle, rel);
        continue;
      }

      if (shouldSkipProjectPath(rel)) continue;

      const fh = entry as FileSystemFileHandle;
      const file = await fh.getFile();
      out.push({ file, relativePath: rel });

      const n = out.length;
      if (n % PROGRESS_EVERY === 0) {
        onProgress(n);
        await new Promise((r) => setTimeout(r, 0));
      }
    }
  }

  await walk(root, "");
  onProgress(out.length);
  out.sort((a, b) => a.relativePath.localeCompare(b.relativePath));
  return out;
}

export function isDirectoryPickerSupported(): boolean {
  return (
    typeof window !== "undefined" &&
    typeof window.showDirectoryPicker === "function"
  );
}
