"use client";

import { useCallback, useDeferredValue, useMemo, useState } from "react";
import {
  buildFileTree,
  collectDirPaths,
  type FileTreeDir,
  type FileTreeFile,
} from "@/utils/file-tree";
import type { FileEntry, FolderScanState } from "@/types/review";

type FileTreeProps = {
  folderScan: FolderScanState;
  /** Scan finished but every path was filtered out. */
  folderIndexedEmpty: boolean;
  entries: FileEntry[];
  selectedPaths: Set<string>;
  /** Git: paths that differ from HEAD (when available). */
  highlightPaths?: Set<string>;
  isReviewableFile: (path: string) => boolean;
  onToggle: (relativePath: string) => void;
};

function Chevron({ expanded }: { expanded: boolean }) {
  return (
    <svg
      aria-hidden
      className={`h-3.5 w-3.5 shrink-0 text-zinc-500 transition-transform dark:text-zinc-400 ${
        expanded ? "rotate-90" : ""
      }`}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
    >
      <path d="M9 6l6 6-6 6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function FolderGlyph() {
  return (
    <span className="mr-1 inline-flex h-4 w-4 shrink-0 items-center justify-center text-amber-600/90 dark:text-amber-400/90">
      <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="currentColor">
        <path d="M10 4H4c-1.1 0-1.99.9-1.99 2L2 18c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V8c0-1.1-.9-2-2-2h-8l-2-2z" />
      </svg>
    </span>
  );
}

function FileGlyph({ dim }: { dim?: boolean }) {
  return (
    <span
      className={`mr-1 inline-flex h-4 w-4 shrink-0 items-center justify-center ${
        dim ? "text-zinc-400 dark:text-zinc-500" : "text-sky-600/90 dark:text-sky-400/90"
      }`}
    >
      <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="currentColor">
        <path d="M14 2H6c-1.1 0-1.99.9-1.99 2L4 20c0 1.1.89 2 1.99 2H18c1.1 0 2-.9 2-2V8l-6-6zm2 16H8v-2h8v2zm0-4H8v-2h8v2zm-3-5V3.5L18.5 9H13z" />
      </svg>
    </span>
  );
}

type DirRowsProps = {
  dir: FileTreeDir;
  depth: number;
  collapsed: Set<string>;
  toggleCollapsed: (dirPath: string) => void;
  selectedPaths: Set<string>;
  highlightPaths?: Set<string>;
  onToggle: (relativePath: string) => void;
};

function DirRows({
  dir,
  depth,
  collapsed,
  toggleCollapsed,
  selectedPaths,
  highlightPaths,
  onToggle,
}: DirRowsProps) {
  const isRoot = dir.dirPath === "" && dir.name === "";
  const expanded = isRoot ? true : !collapsed.has(dir.dirPath);

  const pad = 10 + depth * 14;

  if (isRoot) {
    return (
      <>
        {dir.dirs.map((d) => (
          <DirRows
            key={d.dirPath}
            dir={d}
            depth={depth}
            collapsed={collapsed}
            toggleCollapsed={toggleCollapsed}
            selectedPaths={selectedPaths}
            highlightPaths={highlightPaths}
            onToggle={onToggle}
          />
        ))}
        {dir.files.map((f) => (
          <FileRow
            key={f.relativePath}
            file={f}
            depth={depth}
            selectedPaths={selectedPaths}
            highlightPaths={highlightPaths}
            onToggle={onToggle}
          />
        ))}
      </>
    );
  }

  return (
    <>
      <div
        className="flex items-center border-b border-zinc-100/80 py-0.5 dark:border-zinc-800/80"
        style={{ paddingLeft: pad }}
      >
        <button
          type="button"
          className="flex min-w-0 flex-1 items-center gap-0.5 rounded px-0.5 py-0.5 text-left text-xs text-zinc-800 hover:bg-zinc-100/80 dark:text-zinc-100 dark:hover:bg-zinc-800/80"
          onClick={() => toggleCollapsed(dir.dirPath)}
          aria-expanded={expanded}
        >
          <span className="inline-flex w-4 shrink-0 justify-center">
            <Chevron expanded={expanded} />
          </span>
          <FolderGlyph />
          <span className="min-w-0 truncate font-mono">{dir.name}</span>
        </button>
      </div>
      {expanded && (
        <>
          {dir.dirs.map((d) => (
            <DirRows
              key={d.dirPath}
              dir={d}
              depth={depth + 1}
              collapsed={collapsed}
              toggleCollapsed={toggleCollapsed}
              selectedPaths={selectedPaths}
              highlightPaths={highlightPaths}
              onToggle={onToggle}
            />
          ))}
          {dir.files.map((f) => (
            <FileRow
              key={f.relativePath}
              file={f}
              depth={depth + 1}
              selectedPaths={selectedPaths}
              highlightPaths={highlightPaths}
              onToggle={onToggle}
            />
          ))}
        </>
      )}
    </>
  );
}

type FileRowProps = {
  file: FileTreeFile;
  depth: number;
  selectedPaths: Set<string>;
  highlightPaths?: Set<string>;
  onToggle: (relativePath: string) => void;
};

function FileRow({
  file,
  depth,
  selectedPaths,
  highlightPaths,
  onToggle,
}: FileRowProps) {
  const checked = selectedPaths.has(file.relativePath);
  const highlight = highlightPaths?.has(file.relativePath);
  const pad = 10 + depth * 14;
  const rowId = `tree-file-${encodeURIComponent(file.relativePath)}`;

  return (
    <div
      className={`flex items-center gap-2 border-b border-zinc-100/80 py-0.5 dark:border-zinc-800/80 ${
        highlight
          ? "bg-amber-50/80 dark:bg-amber-950/30"
          : file.isReviewable
            ? "bg-white/50 dark:bg-zinc-950/50"
            : "bg-zinc-50/60 dark:bg-zinc-900/30"
      }`}
      style={{ paddingLeft: pad }}
    >
      <input
        id={rowId}
        type="checkbox"
        className="h-3.5 w-3.5 shrink-0 rounded border-zinc-300 text-zinc-900 focus:ring-zinc-500 disabled:cursor-not-allowed disabled:opacity-40 dark:border-zinc-600 dark:bg-zinc-900 dark:focus:ring-zinc-400"
        checked={checked}
        disabled={!file.isReviewable}
        onChange={() => onToggle(file.relativePath)}
        onClick={(e) => e.stopPropagation()}
        aria-label={`Select ${file.relativePath}`}
      />
      <label
        htmlFor={rowId}
        className={`flex min-w-0 flex-1 cursor-pointer items-center gap-0.5 py-0.5 font-mono text-xs leading-tight ${
          file.isReviewable
            ? "text-zinc-800 dark:text-zinc-100"
            : "cursor-not-allowed text-zinc-400 dark:text-zinc-500"
        }`}
      >
        <FileGlyph dim={!file.isReviewable} />
        <span className="min-w-0 truncate">{file.name}</span>
        {!file.isReviewable && (
          <span className="shrink-0 text-[10px] uppercase tracking-wide text-zinc-400">
            binary
          </span>
        )}
      </label>
    </div>
  );
}

export function FileTree({
  folderScan,
  folderIndexedEmpty,
  entries,
  selectedPaths,
  highlightPaths,
  isReviewableFile,
  onToggle,
}: FileTreeProps) {
  const deferredEntries = useDeferredValue(entries);
  const tree = useMemo(
    () => buildFileTree(deferredEntries, isReviewableFile),
    [deferredEntries, isReviewableFile]
  );

  const [collapsed, setCollapsed] = useState<Set<string>>(() => new Set());

  const toggleCollapsed = useCallback((dirPath: string) => {
    setCollapsed((prev) => {
      const next = new Set(prev);
      if (next.has(dirPath)) next.delete(dirPath);
      else next.add(dirPath);
      return next;
    });
  }, []);

  const expandAll = useCallback(() => {
    setCollapsed(new Set());
  }, []);

  const collapseAll = useCallback(() => {
    const paths = collectDirPaths(tree);
    setCollapsed(new Set(paths));
  }, [tree]);

  if (folderScan.phase === "scanning") {
    const indeterminate = folderScan.total === undefined;
    const scanTotal = folderScan.total;
    const pct =
      !indeterminate && scanTotal !== undefined && scanTotal > 0
        ? Math.round((folderScan.processed / scanTotal) * 100)
        : 0;
    return (
      <div className="space-y-2 rounded-lg border border-zinc-200/80 bg-zinc-50/50 px-3 py-4 dark:border-zinc-800 dark:bg-zinc-900/30">
        <div className="flex items-center gap-2 text-sm text-zinc-700 dark:text-zinc-300">
          <span
            className="inline-block h-4 w-4 shrink-0 animate-spin rounded-full border-2 border-zinc-300 border-t-zinc-700 dark:border-zinc-600 dark:border-t-zinc-200"
            aria-hidden
          />
          <span>
            Indexing folder…{" "}
            {indeterminate ? (
              <span className="font-mono tabular-nums">
                {folderScan.processed.toLocaleString()} files indexed…
              </span>
            ) : (
              <>
                <span className="font-mono tabular-nums">
                  {folderScan.processed.toLocaleString()} /{" "}
                  {(scanTotal ?? 0).toLocaleString()}
                </span>{" "}
                paths ({pct}%)
              </>
            )}
          </span>
        </div>
        <p className="text-xs text-zinc-500 dark:text-zinc-400">
          Skipping heavy folders (e.g.{" "}
          <code className="rounded bg-zinc-200/60 px-1 font-mono text-[11px] dark:bg-zinc-800">
            node_modules
          </code>
          ,{" "}
          <code className="rounded bg-zinc-200/60 px-1 font-mono text-[11px] dark:bg-zinc-800">
            .git
          </code>
          , build caches) so the UI stays responsive.
        </p>
      </div>
    );
  }

  if (deferredEntries.length === 0) {
    if (folderIndexedEmpty) {
      return (
        <p className="text-sm text-amber-800 dark:text-amber-200/90">
          No files left after skipping dependency and build folders (
          <code className="font-mono text-xs">node_modules</code>,{" "}
          <code className="font-mono text-xs">.git</code>, etc.). Choose a
          source folder or a smaller directory.
        </p>
      );
    }
    return (
      <p className="text-sm text-zinc-500 dark:text-zinc-400">
        Choose a folder to list files here.
      </p>
    );
  }

  return (
    <div className="flex min-h-0 flex-col gap-2">
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={expandAll}
          className="rounded border border-zinc-200 bg-white px-2 py-0.5 text-[11px] font-medium text-zinc-700 hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
        >
          Expand all
        </button>
        <button
          type="button"
          onClick={collapseAll}
          className="rounded border border-zinc-200 bg-white px-2 py-0.5 text-[11px] font-medium text-zinc-700 hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
        >
          Collapse all
        </button>
      </div>
      <div className="max-h-[min(280px,32vh)] overflow-auto rounded-lg border border-zinc-200/80 bg-zinc-50/30 dark:border-zinc-800 dark:bg-zinc-900/20">
        <DirRows
          dir={tree}
          depth={0}
          collapsed={collapsed}
          toggleCollapsed={toggleCollapsed}
          selectedPaths={selectedPaths}
          highlightPaths={highlightPaths}
          onToggle={onToggle}
        />
      </div>
    </div>
  );
}
