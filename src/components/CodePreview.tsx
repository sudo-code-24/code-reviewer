"use client";

import { useEffect, useState } from "react";
import type { BundledLanguage } from "shiki";
import { guessShikiLang } from "@/utils/guess-shiki-lang";

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

/** VS Code Dark+ background; used when Shiki cannot highlight. */
function fallbackHtml(code: string): string {
  return `<pre class="shiki" style="background-color:#1e1e1e;color:#d4d4d4;margin:0;padding:0.75rem;border-radius:0.5rem;white-space:pre;overflow:auto;font-family:ui-monospace,SFMono-Regular,Menlo,Monaco,Consolas,monospace;font-size:11px;line-height:1.6">${escapeHtml(code)}</pre>`;
}

async function highlightToHtml(code: string, path: string): Promise<string> {
  const { codeToHtml } = await import("shiki");
  const primary = guessShikiLang(path) as BundledLanguage;
  const fallbacks: BundledLanguage[] = ["log", "markdown"];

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

type CodePreviewProps = {
  path: string | null;
  text: string | null;
};

export function CodePreview({ path, text }: CodePreviewProps) {
  const [html, setHtml] = useState<string | null>(null);

  useEffect(() => {
    if (!path || text == null) {
      setHtml(null);
      return;
    }
    let cancelled = false;
    setHtml(null);

    void (async () => {
      try {
        const h = await highlightToHtml(text, path);
        if (!cancelled) setHtml(h);
      } catch {
        if (!cancelled) setHtml(fallbackHtml(text));
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [path, text]);

  if (!path) {
    return (
      <div className="mt-3 min-h-0 flex-1 overflow-auto rounded-lg border border-zinc-800 bg-[#1e1e1e] p-3 font-mono text-[11px] leading-relaxed text-zinc-500">
        Select a file to preview.
      </div>
    );
  }

  if (text === null) {
    return (
      <div className="mt-3 min-h-0 flex-1 overflow-auto rounded-lg border border-zinc-800 bg-[#1e1e1e] p-3 font-mono text-[11px] leading-relaxed text-zinc-400">
        Loading…
      </div>
    );
  }

  if (html === null) {
    return (
      <pre className="mt-3 min-h-0 flex-1 overflow-auto rounded-lg border border-zinc-800 bg-[#1e1e1e] p-3 font-mono text-[11px] leading-relaxed text-zinc-300">
        {text}
      </pre>
    );
  }

  return (
    <div
      className="code-preview-shiki mt-3 min-h-0 flex-1 overflow-auto rounded-lg border border-zinc-800 text-[11px] leading-relaxed [&_pre.shiki]:m-0 [&_pre.shiki]:min-h-0 [&_pre.shiki]:rounded-lg [&_pre.shiki]:p-3 [&_code]:font-mono"
      // Shiki HTML is generated locally from trusted file reads; no remote markup.
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
