"use client";

import { useState } from "react";
import { useCodeReview } from "@/hooks/useCodeReview";
import { FolderPicker } from "@/components/FolderPicker";
import { FileExplorer } from "@/components/FileExplorer";
import { SkillFilePicker } from "@/components/SkillFilePicker";
import { ReviewOutput } from "@/components/ReviewOutput";

export function CodeReviewApp() {
  const [folderInputKey, setFolderInputKey] = useState(0);
  const [skillInputKey, setSkillInputKey] = useState(0);
  const [filesPanelExpanded, setFilesPanelExpanded] = useState(true);

  const {
    folderEpoch,
    folderScan,
    folderIndexedEmpty,
    entries,
    selectedPaths,
    selectedList,
    skillFileName,
    reviewResults,
    loading,
    reviewProgress,
    error,
    onFolderChange,
    loadFolderFromDirectoryHandle,
    onSkillFileChange,
    togglePath,
    addPathToSelection,
    selectAllReviewable,
    clearSelection,
    runReview,
    isReviewableFile,
  } = useCodeReview();

  return (
    <div
      className={`mx-auto flex w-full flex-col gap-6 px-4 py-8 sm:px-6 ${
        filesPanelExpanded ? "max-w-6xl" : "max-w-7xl"
      }`}
    >
      <header className="space-y-1">
        <h1 className="text-2xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
          Local AI Code Reviewer
        </h1>
        <p className="max-w-2xl text-sm text-zinc-600 dark:text-zinc-400">
          Pick a project folder, choose code files and a review skill (.md),
          then send everything to Ollama (
          <code className="rounded bg-zinc-100 px-1 font-mono text-xs dark:bg-zinc-800">
            qwen2.5-coder:14b
          </code>
          ) on{" "}
          <code className="rounded bg-zinc-100 px-1 font-mono text-xs dark:bg-zinc-800">
            http://localhost:11434
          </code>
          . All processing stays in your browser and on your machine.
        </p>
      </header>

      <div className="flex flex-col gap-6 lg:flex-row lg:items-start">
        <div className="flex w-full flex-col gap-4 lg:max-w-md lg:flex-shrink-0 xl:max-w-lg">
          <FolderPicker
            folderScan={folderScan}
            inputKey={folderInputKey}
            loadFolderFromDirectoryHandle={loadFolderFromDirectoryHandle}
            onFolderChange={onFolderChange}
          />
          <SkillFilePicker
            inputKey={skillInputKey}
            skillFileName={skillFileName}
            onSkillFileChange={onSkillFileChange}
          />

          {selectedList.length > 0 && (
            <div className="rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2 text-xs text-zinc-700 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300">
              <span className="font-medium text-zinc-900 dark:text-zinc-100">
                {selectedList.length}
              </span>{" "}
              file{selectedList.length === 1 ? "" : "s"} selected:
              <ul className="mt-1 max-h-28 list-none space-y-1 overflow-auto font-mono">
                {selectedList.map((p) => (
                  <li
                    key={p}
                    className="group flex items-start gap-1.5 rounded-md py-0.5 pr-0.5 hover:bg-zinc-100/80 dark:hover:bg-zinc-800/80"
                  >
                    <span className="min-w-0 flex-1 break-all text-[11px] leading-snug sm:text-xs">
                      {p}
                    </span>
                    <button
                      type="button"
                      onClick={() => togglePath(p)}
                      aria-label={`Remove ${p} from review selection`}
                      title="Remove from selection"
                      className="shrink-0 rounded p-0.5 text-zinc-500 transition hover:bg-zinc-200 hover:text-zinc-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-zinc-400 dark:text-zinc-500 dark:hover:bg-zinc-700 dark:hover:text-zinc-100 dark:focus-visible:outline-zinc-500"
                    >
                      <span aria-hidden className="block text-base leading-none">
                        ×
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={runReview}
              disabled={loading}
              className="inline-flex items-center justify-center rounded-lg bg-zinc-900 px-4 py-2.5 text-sm font-medium text-white shadow-sm transition hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-white"
            >
              {loading && reviewProgress
                ? `Reviewing ${reviewProgress.current}/${reviewProgress.total}…`
                : loading
                  ? "Reviewing…"
                  : "Run Review"}
            </button>
            <button
              type="button"
              onClick={() => {
                setFolderInputKey((k) => k + 1);
                setSkillInputKey((k) => k + 1);
                onFolderChange(null);
                onSkillFileChange(null);
              }}
              className="text-sm font-medium text-zinc-600 underline-offset-4 hover:text-zinc-900 hover:underline dark:text-zinc-400 dark:hover:text-zinc-100"
            >
              Reset inputs
            </button>
          </div>

          {error && (
            <div
              role="alert"
              className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-900 dark:border-red-900/60 dark:bg-red-950/50 dark:text-red-100"
            >
              {error}
            </div>
          )}
        </div>

        <div className="flex min-h-0 w-full min-w-0 flex-1 flex-col gap-4">
          {filesPanelExpanded ? (
            <FileExplorer
              onCollapse={() => setFilesPanelExpanded(false)}
              folderEpoch={folderEpoch}
              folderScan={folderScan}
              folderIndexedEmpty={folderIndexedEmpty}
              entries={entries}
              selectedPaths={selectedPaths}
              isReviewableFile={isReviewableFile}
              onToggle={togglePath}
              onAddPathToSelection={addPathToSelection}
              onSelectAllReviewable={selectAllReviewable}
              onClearSelection={clearSelection}
            />
          ) : (
            <button
              type="button"
              onClick={() => setFilesPanelExpanded(true)}
              className="flex w-full items-center justify-between gap-3 rounded-xl border border-zinc-200 bg-white px-4 py-3 text-left shadow-sm transition hover:border-zinc-300 hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-950 dark:hover:border-zinc-600 dark:hover:bg-zinc-900"
            >
              <span className="text-sm font-semibold text-zinc-900 dark:text-zinc-50">
                Files to review
              </span>
              <span className="shrink-0 text-xs text-zinc-500 dark:text-zinc-400">
                {selectedPaths.size} selected ·{" "}
                <span className="font-medium text-emerald-700 dark:text-emerald-400">
                  Expand
                </span>
              </span>
            </button>
          )}
          <ReviewOutput
            results={reviewResults}
            loading={loading}
            reviewProgress={reviewProgress}
            expanded={!filesPanelExpanded}
          />
        </div>
      </div>
    </div>
  );
}
