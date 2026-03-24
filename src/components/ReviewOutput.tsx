"use client";

import { useEffect, useMemo, useState } from "react";
import type { FileReviewResult, ReviewProgress } from "@/types/review";
import { CodeStatsPanel } from "@/components/CodeStatsPanel";
import { ReviewMarkdown } from "@/components/ReviewMarkdown";
import { extractRubricFromOutput } from "@/utils/code-rubric";

type ReviewOutputProps = {
  results: FileReviewResult[];
  loading: boolean;
  reviewProgress: ReviewProgress | null;
  /** When true, the output area uses most of the viewport height. */
  expanded?: boolean;
};

function ReviewFileBlock({ path, output }: { path: string; output: string }) {
  const { rubric, narrative } = useMemo(
    () => extractRubricFromOutput(output),
    [output]
  );

  const markdownContent =
    narrative.trim().length > 0 ? narrative : rubric ? "" : output;

  return (
    <section className="border-b border-zinc-200 pb-6 last:border-0 last:pb-0 dark:border-zinc-800">
      <h3 className="mb-3 break-all font-mono text-xs font-semibold leading-snug text-zinc-900 sm:text-sm dark:text-zinc-100">
        {path}
      </h3>
      {rubric && (
        <div className="mb-3">
          <CodeStatsPanel rubric={rubric} />
        </div>
      )}
      {markdownContent.trim().length > 0 && (
        <div className="rounded-lg bg-zinc-50/80 p-3 dark:bg-zinc-900/40">
          <ReviewMarkdown content={markdownContent} />
        </div>
      )}
    </section>
  );
}

function ReviewFileSections({ results }: { results: FileReviewResult[] }) {
  return (
    <div className="flex flex-col gap-8">
      {results.map((r) => (
        <ReviewFileBlock key={r.path} path={r.path} output={r.output} />
      ))}
    </div>
  );
}

export function ReviewOutput({
  results,
  loading,
  reviewProgress,
  expanded = false,
}: ReviewOutputProps) {
  const [fullscreenOpen, setFullscreenOpen] = useState(false);

  useEffect(() => {
    if (!fullscreenOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [fullscreenOpen]);

  useEffect(() => {
    if (!fullscreenOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setFullscreenOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [fullscreenOpen]);

  const hasContent = results.length > 0;
  /** Allow fullscreen while more files load so completed sections stay readable. */
  const showFullscreenButton = hasContent;

  return (
    <>
      <div
        className={`flex min-h-0 flex-1 flex-col gap-2 rounded-xl border border-zinc-200 bg-white p-4 shadow-sm dark:border-zinc-800 dark:bg-zinc-950 ${
          expanded
            ? "min-h-[min(85vh,1200px)] lg:min-h-[min(88vh,1400px)]"
            : "min-h-[200px]"
        }`}
      >
        <div className="flex flex-wrap items-start justify-between gap-2">
          <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-50">
            Review output
          </h2>
          {showFullscreenButton && (
            <button
              type="button"
              onClick={() => setFullscreenOpen(true)}
              className="shrink-0 rounded-lg border border-zinc-200 bg-zinc-50 px-2.5 py-1.5 text-xs font-medium text-zinc-800 transition hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:bg-zinc-800"
            >
              View fullscreen
            </button>
          )}
        </div>

        {loading ? (
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2 text-sm text-zinc-600 dark:text-zinc-400">
              <span
                className="inline-block h-4 w-4 shrink-0 animate-spin rounded-full border-2 border-zinc-300 border-t-zinc-700 dark:border-zinc-600 dark:border-t-zinc-200"
                aria-hidden
              />
              {reviewProgress ? (
                <span>
                  File {reviewProgress.current} of {reviewProgress.total}:{" "}
                  <code className="rounded bg-zinc-100 px-1 font-mono text-xs dark:bg-zinc-800">
                    {reviewProgress.path}
                  </code>
                </span>
              ) : (
                <span>
                  Running model at{" "}
                  <code className="rounded bg-zinc-100 px-1 font-mono text-xs dark:bg-zinc-800">
                    localhost:11434
                  </code>
                  …
                </span>
              )}
            </div>
            {hasContent && (
              <div
                className={`flex min-h-0 flex-1 flex-col gap-4 border-t border-zinc-200 pt-3 dark:border-zinc-800 ${
                  expanded
                    ? "max-h-[min(78vh,1300px)] lg:max-h-[min(82vh,1500px)]"
                    : "max-h-[min(520px,60vh)]"
                }`}
              >
                <p className="text-xs text-zinc-500 dark:text-zinc-400">
                  Partial results — more files loading…
                </p>
                <div className="min-h-0 flex-1 overflow-auto">
                  <ReviewFileSections results={results} />
                </div>
              </div>
            )}
          </div>
        ) : hasContent ? (
          <div
            className={`flex min-h-0 flex-1 flex-col gap-4 ${
              expanded
                ? "max-h-[min(78vh,1300px)] lg:max-h-[min(82vh,1500px)]"
                : "max-h-[min(520px,60vh)]"
            }`}
          >
            <div className="min-h-0 flex-1 overflow-auto">
              <ReviewFileSections results={results} />
            </div>
          </div>
        ) : (
          <p className="text-sm text-zinc-500 dark:text-zinc-400">
            Run a review to see the model response here. Each selected file is
            reviewed in a separate request.
          </p>
        )}
      </div>

      {fullscreenOpen && hasContent && (
        <div
          className="fixed inset-0 z-[200] flex items-center justify-center bg-black/70 p-4 backdrop-blur-[1px]"
          role="dialog"
          aria-modal="true"
          aria-labelledby="review-fullscreen-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) setFullscreenOpen(false);
          }}
        >
          <div
            className="flex max-h-[min(92vh,1200px)] w-full max-w-4xl flex-col overflow-hidden rounded-xl border border-zinc-200 bg-white shadow-2xl dark:border-zinc-800 dark:bg-zinc-950"
            onClick={(e) => e.stopPropagation()}
          >
            <header className="flex shrink-0 items-center justify-between gap-3 border-b border-zinc-200 px-4 py-3 dark:border-zinc-800">
              <h2
                id="review-fullscreen-title"
                className="text-sm font-semibold text-zinc-900 dark:text-zinc-50"
              >
                Review output
              </h2>
              <button
                type="button"
                onClick={() => setFullscreenOpen(false)}
                className="rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-1.5 text-xs font-medium text-zinc-800 hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:bg-zinc-800"
              >
                Close
              </button>
            </header>
            <div className="min-h-0 flex-1 overflow-auto p-4">
              <ReviewFileSections results={results} />
            </div>
          </div>
        </div>
      )}
    </>
  );
}
