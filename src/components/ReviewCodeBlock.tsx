"use client";

import { useCallback, useEffect, useState } from "react";
import type { BundledLanguage } from "shiki";
import { guessShikiLangFromFence } from "@/utils/guess-shiki-lang";

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function fallbackHtml(code: string): string {
  return `<pre class="shiki" style="background-color:#1e1e1e;color:#d4d4d4;margin:0;padding:0.75rem;border-radius:0.5rem;white-space:pre;overflow:auto;font-family:ui-monospace,SFMono-Regular,Menlo,Monaco,Consolas,monospace;font-size:12px;line-height:1.6">${escapeHtml(code)}</pre>`;
}

async function highlightToHtml(code: string, fenceLang: string): Promise<string> {
  const { codeToHtml } = await import("shiki");
  const primary = guessShikiLangFromFence(fenceLang) as BundledLanguage;
  const fallbacks: BundledLanguage[] = ["log", "markdown", "diff"];

  for (const lang of [primary, ...fallbacks]) {
    try {
      return await codeToHtml(code, {
        lang,
        theme: "dark-plus",
      });
    } catch {
      /* try next */
    }
  }
  return fallbackHtml(code);
}

type MarkdownFencedCodeProps = {
  code: string;
  fenceLang: string;
};

/**
 * VS Code Dark+ highlighting for ```fenced``` blocks inside review markdown.
 */
export function MarkdownFencedCode({ code, fenceLang }: MarkdownFencedCodeProps) {
  const [html, setHtml] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const copy = useCallback(async () => {
    await navigator.clipboard.writeText(code);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  }, [code]);

  useEffect(() => {
    let cancelled = false;
    setHtml(null);

    void (async () => {
      try {
        const h = await highlightToHtml(code, fenceLang);
        if (!cancelled) setHtml(h);
      } catch {
        if (!cancelled) setHtml(fallbackHtml(code));
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [code, fenceLang]);

  return (
    <div className="group relative mb-3">
      <button
        type="button"
        onClick={copy}
        className="absolute right-2 top-2 z-10 rounded-md border border-zinc-600 bg-zinc-800/95 px-2 py-1 text-[11px] font-medium text-zinc-100 opacity-90 backdrop-blur-[1px] transition hover:bg-zinc-700"
      >
        {copied ? "Copied" : "Copy"}
      </button>
      {html === null ? (
        <pre className="overflow-x-auto rounded-lg border border-zinc-700 bg-[#1e1e1e] p-3 pr-24 pt-10 font-mono text-[12px] leading-relaxed text-zinc-300 dark:border-zinc-600">
          {code}
        </pre>
      ) : (
        <div
          className="review-md-fenced overflow-x-auto rounded-lg border border-zinc-700 pr-2 pt-9 dark:border-zinc-600 [&_pre.shiki]:m-0 [&_pre.shiki]:min-h-0 [&_pre.shiki]:rounded-lg [&_pre.shiki]:p-3 [&_pre.shiki]:pt-3 [&_code]:font-mono"
          dangerouslySetInnerHTML={{ __html: html }}
        />
      )}
    </div>
  );
}
