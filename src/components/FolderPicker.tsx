"use client";

import { useCallback, useRef, useSyncExternalStore } from "react";
import type { FolderScanState } from "@/types/review";
import { isDirectoryPickerSupported } from "@/utils/directory-handle";

const FOLDER_HINT_DEFAULT =
  "Select the project directory to load its file tree";
const FOLDER_HINT_FAST_PICKER =
  "Uses a fast folder dialog when supported; otherwise the browser picker.";

const emptySubscribe = () => () => {};

type FolderPickerProps = {
  folderScan: FolderScanState;
  onFolderChange: (files: FileList | null) => void;
  loadFolderFromDirectoryHandle: (
    handle: FileSystemDirectoryHandle,
  ) => Promise<void>;
  inputKey: number;
};

export function FolderPicker({
  folderScan,
  onFolderChange,
  loadFolderFromDirectoryHandle,
  inputKey,
}: FolderPickerProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);

  const supportsFastPicker = useSyncExternalStore(
    emptySubscribe,
    isDirectoryPickerSupported,
    () => false,
  );
  const folderHint = supportsFastPicker
    ? FOLDER_HINT_FAST_PICKER
    : FOLDER_HINT_DEFAULT;

  const setInputRef = useCallback((el: HTMLInputElement | null) => {
    inputRef.current = el;
    if (!el) return;
    el.setAttribute("webkitdirectory", "");
    el.multiple = true;
  }, []);

  const scanning = folderScan.phase === "scanning";
  const processed = scanning ? folderScan.processed : 0;
  const scanTotal =
    scanning && folderScan.phase === "scanning" ? folderScan.total : undefined;
  const indeterminate = scanning && scanTotal === undefined;
  const total = scanTotal ?? 0;
  const pct =
    !indeterminate && total > 0
      ? Math.min(100, Math.round((processed / total) * 100))
      : 0;

  const pickFolder = useCallback(async () => {
    const picker = window.showDirectoryPicker;
    if (typeof picker === "function") {
      try {
        const dir = await picker();
        await loadFolderFromDirectoryHandle(dir);
      } catch (e) {
        if (e instanceof Error && e.name === "AbortError") return;
        console.error(e);
      }
    } else {
      inputRef.current?.click();
    }
  }, [loadFolderFromDirectoryHandle]);

  return (
    <div className="flex flex-col gap-2 rounded-xl border border-zinc-200 bg-white p-4 shadow-sm dark:border-zinc-800 dark:bg-zinc-950">
      <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-50">
        Project folder
      </h2>
      <div
        className={`flex flex-wrap items-center gap-3 rounded-lg border border-zinc-200 bg-white px-3 py-2.5 text-sm text-zinc-800 transition dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100 ${
          scanning ? "opacity-50" : ""
        }`}
      >
        <button
          type="button"
          disabled={scanning}
          onClick={pickFolder}
          className="inline-flex shrink-0 items-center rounded-md bg-zinc-900 px-3 py-1.5 text-xs font-medium text-white dark:bg-zinc-100 dark:text-zinc-900 disabled:cursor-not-allowed"
        >
          Choose folder
        </button>
        <span className="min-w-0 flex-1 text-zinc-500 dark:text-zinc-400">
          {scanning ? "Processing folder in browser…" : folderHint}
        </span>
        <input
          key={inputKey}
          ref={setInputRef}
          type="file"
          disabled={scanning}
          className="sr-only"
          onChange={(e) => onFolderChange(e.target.files)}
        />
      </div>

      {scanning && (
        <div
          className="overflow-hidden rounded-lg border border-zinc-200 bg-gradient-to-r from-zinc-50 via-white to-zinc-50 px-3 py-3 shadow-sm dark:border-zinc-700 dark:from-zinc-900/80 dark:via-zinc-950 dark:to-zinc-900/80"
          role="status"
          aria-live="polite"
          aria-busy="true"
        >
          <div className="flex items-start gap-3">
            <span
              className="relative mt-0.5 inline-flex h-9 w-9 shrink-0 items-center justify-center"
              aria-hidden
            >
              <span className="absolute inset-0 rounded-full border-2 border-zinc-200 dark:border-zinc-700" />
              <span className="absolute inset-0 animate-spin rounded-full border-2 border-transparent border-t-zinc-800 dark:border-t-zinc-100" />
              <span className="relative h-2 w-2 rounded-full bg-zinc-800 dark:bg-zinc-100" />
            </span>
            <div className="min-w-0 flex-1 space-y-2">
              <div>
                <p className="text-sm font-medium text-zinc-900 dark:text-zinc-50">
                  Loading folder
                </p>
                <p className="mt-0.5 font-mono text-xs tabular-nums text-zinc-600 dark:text-zinc-400">
                  {indeterminate ? (
                    <>
                      Indexed{" "}
                      <span className="text-zinc-800 dark:text-zinc-200">
                        {processed.toLocaleString()}
                      </span>{" "}
                      files…
                    </>
                  ) : (
                    <>
                      {processed.toLocaleString()} / {total.toLocaleString()}{" "}
                      paths
                      <span className="ml-2 text-zinc-500">({pct}%)</span>
                    </>
                  )}
                </p>
              </div>
              {indeterminate ? (
                <div className="h-2 w-full overflow-hidden rounded-full bg-zinc-200/90 dark:bg-zinc-800">
                  <div className="h-full w-full animate-pulse bg-gradient-to-r from-zinc-300/50 via-zinc-500/70 to-zinc-300/50 dark:from-zinc-600/40 dark:via-zinc-400/60 dark:to-zinc-600/40" />
                </div>
              ) : (
                <div className="h-2 w-full overflow-hidden rounded-full bg-zinc-200/90 dark:bg-zinc-800">
                  <div
                    className="h-full rounded-full bg-zinc-800 transition-[width] duration-200 ease-out dark:bg-zinc-100"
                    style={{ width: `${pct}%` }}
                  />
                </div>
              )}
              <div className="flex gap-1">
                {[0, 1, 2, 3, 4].map((i) => (
                  <span
                    key={i}
                    className="h-1 flex-1 rounded-full bg-zinc-300/80 animate-pulse dark:bg-zinc-600/80"
                    style={{
                      animationDelay: `${i * 120}ms`,
                      animationDuration: "1s",
                    }}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      <p className="text-xs text-zinc-600 dark:text-zinc-400">
        The browser may pause briefly after you confirm a folder while it lists
        files (especially on large trees). The progress bar appears as soon as
        listing starts. Paths use{" "}
        <code className="rounded bg-zinc-100 px-1 py-0.5 font-mono text-[11px] dark:bg-zinc-800">
          webkitRelativePath
        </code>{" "}
        with the classic picker.
      </p>
    </div>
  );
}
