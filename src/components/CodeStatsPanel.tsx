"use client";

import type { CodeRubric } from "@/types/rubric";
import { RUBRIC_DIMENSIONS } from "@/types/rubric";

type CodeStatsPanelProps = {
  rubric: CodeRubric;
};

export function CodeStatsPanel({ rubric }: CodeStatsPanelProps) {
  const values = RUBRIC_DIMENSIONS.map((d) => rubric[d.key]);
  const avg =
    values.reduce((a, b) => a + b, 0) / values.length;

  return (
    <div className="rounded-lg border border-zinc-200 bg-white p-3 dark:border-zinc-700 dark:bg-zinc-950">
      <div className="mb-3 flex flex-wrap items-end justify-between gap-2">
        <div>
          <h3 className="text-sm font-medium text-zinc-800 dark:text-zinc-100">
            Code quality rubric
          </h3>
          <p className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">
            Scores 1–5 (higher is better). From the model’s assessment of your
            selection.
          </p>
        </div>
        <div
          className="rounded-md border border-zinc-200 bg-zinc-50 px-2 py-1 text-xs font-medium tabular-nums text-zinc-800 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200"
          title="Mean across dimensions"
        >
          Avg {avg.toFixed(1)}/5
        </div>
      </div>
      <ul className="space-y-3">
        {RUBRIC_DIMENSIONS.map(({ key, label, hint }) => {
          const score = rubric[key];
          const pct = (score / 5) * 100;
          return (
            <li key={key}>
              <div className="mb-1 flex items-baseline justify-between gap-2">
                <span className="text-xs font-medium text-zinc-800 dark:text-zinc-200">
                  {label}
                  <span className="ml-1 font-normal text-zinc-500 dark:text-zinc-500">
                    — {hint}
                  </span>
                </span>
                <span className="shrink-0 text-xs font-mono tabular-nums text-zinc-600 dark:text-zinc-300">
                  {score}/5
                </span>
              </div>
              <div
                className="h-2 overflow-hidden rounded-full bg-zinc-200/90 dark:bg-zinc-800"
                aria-hidden
              >
                <div
                  className="h-full rounded-full bg-zinc-800 transition-[width] duration-500 dark:bg-zinc-100"
                  style={{ width: `${pct}%` }}
                />
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
