"use client";

import type { FileEntry, FolderScanState } from "@/types/review";
import { FileSearchInput } from "@/components/FileSearchInput";
import { FileTree } from "@/components/FileTree";

type FileExplorerProps = {
  /** Collapses the files panel so the review output can grow. */
  onCollapse?: () => void;
  /** Bumps when the project folder changes so the file tree resets expand state. */
  folderEpoch: number;
  folderScan: FolderScanState;
  folderIndexedEmpty: boolean;
  entries: FileEntry[];
  selectedPaths: Set<string>;
  /** Git: highlight paths changed vs HEAD. */
  highlightPaths?: Set<string>;
  isReviewableFile: (path: string) => boolean;
  onToggle: (relativePath: string) => void;
  onAddPathToSelection: (relativePath: string) => void;
  onSelectAllReviewable: () => void;
  onClearSelection: () => void;
};

function CollapseChevron({ up }: { up: boolean }) {
  return (
    <svg
      aria-hidden
      className="h-4 w-4 shrink-0 text-zinc-500 transition-colors group-hover:text-zinc-700 dark:text-zinc-400 dark:group-hover:text-zinc-200"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
    >
      {up ? (
        <path d="M18 15l-6-6-6 6" strokeLinecap="round" strokeLinejoin="round" />
      ) : (
        <path d="M6 9l6 6 6-6" strokeLinecap="round" strokeLinejoin="round" />
      )}
    </svg>
  );
}

export function FileExplorer({
  onCollapse,
  folderEpoch,
  folderScan,
  folderIndexedEmpty,
  entries,
  selectedPaths,
  highlightPaths,
  isReviewableFile,
  onToggle,
  onAddPathToSelection,
  onSelectAllReviewable,
  onClearSelection,
}: FileExplorerProps) {
  const reviewableCount = entries.filter((e) =>
    isReviewableFile(e.relativePath)
  ).length;
  const searchDisabled =
    folderScan.phase === "scanning" || entries.length === 0;

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-3 rounded-xl border border-zinc-200 bg-white p-4 shadow-sm dark:border-zinc-800 dark:bg-zinc-950">
      <div className="flex flex-wrap items-center justify-between gap-2">
        {onCollapse ? (
          <button
            type="button"
            onClick={onCollapse}
            className="group flex min-w-0 flex-1 items-center justify-between gap-2 rounded-lg px-1 py-1.5 text-left transition hover:bg-zinc-100/90 dark:hover:bg-zinc-800/70"
            aria-expanded={true}
            aria-controls="files-to-review-content"
            aria-label="Collapse Files to review"
            title="Collapse to enlarge review output"
          >
            <span
              id="files-to-review-heading"
              className="text-sm font-semibold text-zinc-900 dark:text-zinc-50"
            >
              Files to review
            </span>
            <CollapseChevron up />
          </button>
        ) : (
          <h2
            id="files-to-review-heading"
            className="flex-1 text-sm font-semibold text-zinc-900 dark:text-zinc-50"
          >
            Files to review
          </h2>
        )}
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={onSelectAllReviewable}
            disabled={reviewableCount === 0}
            className="rounded-md border border-zinc-200 bg-zinc-50 px-2.5 py-1 text-xs font-medium text-zinc-800 transition hover:bg-zinc-100 disabled:cursor-not-allowed disabled:opacity-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:bg-zinc-800"
          >
            Select all
          </button>
          <button
            type="button"
            onClick={onClearSelection}
            disabled={selectedPaths.size === 0}
            className="rounded-md border border-zinc-200 bg-white px-2.5 py-1 text-xs font-medium text-zinc-800 transition hover:bg-zinc-50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100 dark:hover:bg-zinc-900"
          >
            Clear
          </button>
        </div>
      </div>

      <div
        id="files-to-review-content"
        role="region"
        aria-labelledby="files-to-review-heading"
        className="flex min-h-0 flex-1 flex-col gap-3"
      >
        <FileSearchInput
          entries={entries}
          selectedPaths={selectedPaths}
          isReviewableFile={isReviewableFile}
          onAddPath={onAddPathToSelection}
          disabled={searchDisabled}
        />

        <FileTree
          key={folderEpoch}
          folderScan={folderScan}
          folderIndexedEmpty={folderIndexedEmpty}
          entries={entries}
          selectedPaths={selectedPaths}
          highlightPaths={highlightPaths}
          isReviewableFile={isReviewableFile}
          onToggle={onToggle}
        />
      </div>
    </div>
  );
}
