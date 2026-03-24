"use client";

import { useEffect, useMemo, useState } from "react";
import { useCodeReview } from "@/hooks/useCodeReview";
import { FolderPicker } from "@/components/FolderPicker";
import { FileExplorer } from "@/components/FileExplorer";
import { SkillFilePicker } from "@/components/SkillFilePicker";
import { CodePreview } from "@/components/CodePreview";
import { ReviewOutput } from "@/components/ReviewOutput";
import { REVIEW_MODES } from "@/config/prompts";
import type { ReviewModeId } from "@/config/prompts";
import { SUGGESTED_OLLAMA_MODELS } from "@/config/models";
import { getOllamaBaseUrl } from "@/services/ollama";

type AppTab = "review" | "history";

export function CodeReviewApp() {
  const [folderInputKey, setFolderInputKey] = useState(0);
  const [skillInputKey, setSkillInputKey] = useState(0);
  const [splitPreview, setSplitPreview] = useState(true);
  const [previewText, setPreviewText] = useState<string | null>(null);
  /** Which selected file is shown in the code preview (when multiple are selected). */
  const [previewPath, setPreviewPath] = useState<string | null>(null);
  const [appTab, setAppTab] = useState<AppTab>("review");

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
    reviewMode,
    setReviewMode,
    historyEntries,
    clearHistory,
    model,
    setModel,
    onFolderChange,
    loadFolderFromDirectoryHandle,
    onSkillFileChange,
    togglePath,
    addPathToSelection,
    selectAllReviewable,
    clearSelection,
    runReview,
    cancelReview,
    isReviewableFile,
  } = useCodeReview();

  const fileByPath = useMemo(() => {
    const m = new Map(entries.map((e) => [e.relativePath, e.file]));
    return m;
  }, [entries]);

  useEffect(() => {
    if (selectedList.length === 0) {
      setPreviewPath(null);
      return;
    }
    setPreviewPath((prev) => {
      if (prev && selectedPaths.has(prev)) return prev;
      return selectedList[0];
    });
  }, [selectedList, selectedPaths]);

  useEffect(() => {
    let cancelled = false;
    setPreviewText(null);
    if (!previewPath) return;
    const f = fileByPath.get(previewPath);
    if (!f) return;
    void f.text().then((t) => {
      if (!cancelled) setPreviewText(t.slice(0, 120_000));
    });
    return () => {
      cancelled = true;
    };
  }, [previewPath, fileByPath]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
        e.preventDefault();
        if (!loading) void runReview();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [loading, runReview]);

  const tabBtn =
    "rounded-t-lg border border-b-0 px-4 py-2 text-sm font-medium transition";
  const tabActive =
    "border-zinc-300 bg-white text-zinc-900 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-50";
  const tabIdle =
    "border-transparent bg-transparent text-zinc-500 hover:text-zinc-800 dark:text-zinc-400 dark:hover:text-zinc-200";

  return (
    <div className="flex min-h-dvh flex-col">
      <div className="mx-auto flex min-h-0 w-full max-w-7xl flex-1 flex-col gap-2 px-4 py-3 sm:px-6">
      <header className="space-y-1">
        <h1 className="text-2xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
          Local AI Code Reviewer
        </h1>
        <p className="max-w-2xl text-sm text-zinc-600 dark:text-zinc-400">
          Ollama at{" "}
          <code className="rounded bg-zinc-100 px-1 font-mono text-xs dark:bg-zinc-800">
            {getOllamaBaseUrl()}
          </code>
          . Model:{" "}
          <span className="font-mono text-xs text-zinc-700 dark:text-zinc-300">
            {model}
          </span>
          . Ctrl+Enter runs review.
        </p>
      </header>

      <div className="flex flex-col gap-3 rounded-xl border border-zinc-200 bg-zinc-50/50 p-3 dark:border-zinc-800 dark:bg-zinc-900/40">
        <div className="flex flex-wrap items-end gap-3">
          <label className="flex flex-col gap-1 text-xs font-medium text-zinc-700 dark:text-zinc-300">
            Model
            <input
              list="ollama-models"
              value={model}
              onChange={(e) => setModel(e.target.value)}
              className="min-w-[12rem] rounded-lg border border-zinc-200 bg-white px-2 py-1.5 font-mono text-xs dark:border-zinc-700 dark:bg-zinc-950"
            />
            <datalist id="ollama-models">
              {SUGGESTED_OLLAMA_MODELS.map((m) => (
                <option key={m} value={m} />
              ))}
            </datalist>
          </label>
          <label className="flex flex-col gap-1 text-xs font-medium text-zinc-700 dark:text-zinc-300">
            Review mode
            <select
              value={reviewMode}
              onChange={(e) => setReviewMode(e.target.value as ReviewModeId)}
              className="rounded-lg border border-zinc-200 bg-white px-2 py-1.5 text-xs dark:border-zinc-700 dark:bg-zinc-950"
            >
              {(Object.keys(REVIEW_MODES) as ReviewModeId[]).map((id) => (
                <option key={id} value={id}>
                  {REVIEW_MODES[id].label}
                </option>
              ))}
            </select>
          </label>
          <label className="flex cursor-pointer items-center gap-2 text-xs text-zinc-700 dark:text-zinc-300">
            <input
              type="checkbox"
              checked={splitPreview}
              onChange={(e) => setSplitPreview(e.target.checked)}
            />
            Split code / review
          </label>
        </div>
      </div>

      <div className="flex flex-wrap gap-1 border-b border-zinc-200 dark:border-zinc-800">
        <button
          type="button"
          onClick={() => setAppTab("review")}
          className={`${tabBtn} ${appTab === "review" ? tabActive : tabIdle}`}
        >
          Review
        </button>
        <button
          type="button"
          onClick={() => setAppTab("history")}
          className={`${tabBtn} ${appTab === "history" ? tabActive : tabIdle}`}
        >
          Recent runs
          {historyEntries.length > 0 ? (
            <span className="ml-1 tabular-nums text-zinc-500 dark:text-zinc-400">
              ({historyEntries.length})
            </span>
          ) : null}
        </button>
      </div>

      {appTab === "review" && (
        <div className="flex min-h-0 flex-1 flex-col gap-2 overflow-hidden">
          <section
            aria-label="Import and file tree"
            className="grid shrink-0 grid-cols-1 gap-2 lg:grid-cols-2 lg:items-start"
          >
            <div className="flex min-w-0 flex-col gap-3">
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
                          <span
                            aria-hidden
                            className="block text-base leading-none"
                          >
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
                  onClick={() => void runReview()}
                  disabled={loading}
                  className="inline-flex items-center justify-center rounded-lg bg-zinc-900 px-4 py-2.5 text-sm font-medium text-white shadow-sm transition hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-white"
                >
                  {loading && reviewProgress
                    ? `Reviewing ${reviewProgress.current}/${reviewProgress.total}…`
                    : loading
                      ? "Reviewing…"
                      : "Run Review"}
                </button>
                {loading && (
                  <button
                    type="button"
                    onClick={cancelReview}
                    className="text-sm font-medium text-red-700 underline-offset-4 hover:underline dark:text-red-400"
                  >
                    Cancel
                  </button>
                )}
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

            <div className="flex min-h-0 min-w-0 max-h-[min(44vh,480px)] flex-col overflow-y-auto">
              <FileExplorer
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
            </div>
          </section>

          <section
            aria-label="Preview and review output"
            className={
              splitPreview
                ? "grid min-h-0 max-h-[min(52vh,720px)] flex-1 grid-cols-1 gap-2 overflow-hidden lg:grid-cols-2 lg:grid-rows-1 lg:items-stretch lg:gap-2"
                : "flex min-h-0 max-h-[min(52vh,720px)] flex-1 flex-col gap-2 overflow-hidden"
            }
          >
            {splitPreview && (
              <div className="flex h-full min-h-0 min-w-0 flex-col overflow-hidden rounded-xl border border-zinc-200 bg-white p-4 shadow-sm dark:border-zinc-800 dark:bg-zinc-950">
                <h2 className="shrink-0 text-sm font-semibold text-zinc-900 dark:text-zinc-50">
                  Code preview
                </h2>
                {previewPath ? (
                  selectedList.length > 1 ? (
                    <label className="mt-1 flex min-w-0 flex-col gap-1">
                      <span className="text-[10px] font-medium uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
                        Preview file
                      </span>
                      <select
                        value={previewPath}
                        onChange={(e) => setPreviewPath(e.target.value)}
                        className="w-full min-w-0 truncate rounded-md border border-zinc-200 bg-white px-2 py-1.5 font-mono text-[11px] text-zinc-800 shadow-sm dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-200"
                        aria-label="Choose file for code preview"
                      >
                        {selectedList.map((p) => (
                          <option key={p} value={p}>
                            {p}
                          </option>
                        ))}
                      </select>
                    </label>
                  ) : (
                    <p className="mt-1 shrink-0 break-all font-mono text-[11px] leading-snug text-zinc-500 dark:text-zinc-400">
                      {previewPath}
                    </p>
                  )
                ) : null}
                <CodePreview path={previewPath} text={previewText} />
              </div>
            )}
            <div
              className={
                splitPreview
                  ? "flex h-full min-h-0 min-w-0 flex-col overflow-hidden"
                  : "flex min-h-0 w-full flex-1 flex-col overflow-hidden"
              }
            >
              <ReviewOutput
                results={reviewResults}
                loading={loading}
                reviewProgress={reviewProgress}
                expanded
              />
            </div>
          </section>
        </div>
      )}

      {appTab === "history" && (
        <section
          aria-label="Review history"
          className="rounded-xl border border-zinc-200 bg-white p-4 shadow-sm dark:border-zinc-800 dark:bg-zinc-950"
        >
          <div className="mb-3 flex items-center justify-between gap-2">
            <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-50">
              Recent runs
            </h2>
            {historyEntries.length > 0 && (
              <button
                type="button"
                onClick={clearHistory}
                className="text-xs font-medium text-zinc-500 hover:underline dark:text-zinc-400"
              >
                Clear all
              </button>
            )}
          </div>
          {historyEntries.length === 0 ? (
            <p className="text-sm text-zinc-500 dark:text-zinc-400">
              No saved runs yet. Complete a review to build history.
            </p>
          ) : (
            <ul className="max-h-[min(60vh,520px)] space-y-2 overflow-auto text-sm">
              {historyEntries.map((h) => (
                <li
                  key={h.id}
                  className="rounded-lg border border-zinc-200 bg-zinc-50/80 px-3 py-2 dark:border-zinc-800 dark:bg-zinc-900/50"
                >
                  <div className="font-mono text-[11px] text-zinc-600 dark:text-zinc-400">
                    {new Date(h.ts).toLocaleString()} · {h.mode} · {h.model}
                  </div>
                  <div className="mt-1 text-xs text-zinc-700 dark:text-zinc-300">
                    {h.paths.length} file(s): {h.paths.join(", ")}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      )}
      </div>
    </div>
  );
}
