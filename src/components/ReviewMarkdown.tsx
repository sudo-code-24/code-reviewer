"use client";

import {
  Children,
  isValidElement,
  useCallback,
  useRef,
  useState,
  type ComponentPropsWithoutRef,
  type ReactNode,
} from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import type { Components } from "react-markdown";
import { MarkdownFencedCode } from "@/components/ReviewCodeBlock";

function flattenMarkdownText(node: ReactNode): string {
  if (node == null) return "";
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map(flattenMarkdownText).join("");
  if (isValidElement(node)) {
    const props = node.props as { children?: React.ReactNode };
    if (props.children != null) return flattenMarkdownText(props.children);
  }
  return "";
}

function PreWithCopy({
  children,
  ...props
}: ComponentPropsWithoutRef<"pre">) {
  const ref = useRef<HTMLPreElement>(null);
  const [copied, setCopied] = useState(false);
  const copy = useCallback(async () => {
    const t = ref.current?.innerText ?? "";
    await navigator.clipboard.writeText(t);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  }, []);

  return (
    <div className="group relative mb-3">
      <pre
        ref={ref}
        className="overflow-x-auto rounded-lg border border-zinc-600 bg-[#1e1e1e] p-3 pr-24 pt-10 text-zinc-200 dark:border-zinc-600"
        {...props}
      >
        {children}
      </pre>
      <button
        type="button"
        onClick={copy}
        className="absolute right-2 top-2 rounded-md border border-zinc-600 bg-zinc-800 px-2 py-1 text-[11px] font-medium text-zinc-100 opacity-90 transition hover:bg-zinc-700"
      >
        {copied ? "Copied" : "Copy fix"}
      </button>
    </div>
  );
}

const markdownComponents: Components = {
  h1: ({ children, ...props }) => (
    <h1
      className="mb-3 mt-6 border-b border-emerald-900/40 pb-2 text-xl font-bold tracking-tight text-emerald-100 first:mt-0 dark:border-emerald-500/30 dark:text-emerald-50"
      {...props}
    >
      {children}
    </h1>
  ),
  h2: ({ children, ...props }) => (
    <h2
      className="mb-2 mt-6 text-lg font-semibold text-sky-200 dark:text-sky-100"
      {...props}
    >
      {children}
    </h2>
  ),
  h3: ({ children, ...props }) => (
    <h3
      className="mb-2 mt-4 text-base font-semibold text-violet-200 dark:text-violet-100"
      {...props}
    >
      {children}
    </h3>
  ),
  h4: ({ children, ...props }) => (
    <h4
      className="mb-2 mt-3 text-sm font-semibold text-amber-100/95 dark:text-amber-100"
      {...props}
    >
      {children}
    </h4>
  ),
  p: ({ children, ...props }) => (
    <p
      className="mb-3 text-sm leading-relaxed text-zinc-200 last:mb-0 dark:text-zinc-200"
      {...props}
    >
      {children}
    </p>
  ),
  ul: ({ children, ...props }) => (
    <ul
      className="mb-3 ml-4 list-disc space-y-1.5 text-sm text-zinc-200 marker:text-emerald-400 dark:text-zinc-200"
      {...props}
    >
      {children}
    </ul>
  ),
  ol: ({ children, ...props }) => (
    <ol
      className="mb-3 ml-4 list-decimal space-y-1.5 text-sm text-zinc-200 marker:text-sky-400 dark:text-zinc-200"
      {...props}
    >
      {children}
    </ol>
  ),
  li: ({ children, ...props }) => (
    <li className="leading-relaxed [&>p]:mb-0" {...props}>
      {children}
    </li>
  ),
  blockquote: ({ children, ...props }) => (
    <blockquote
      className="mb-3 border-l-4 border-violet-500/60 bg-violet-950/35 py-1 pl-4 pr-2 text-violet-100/95 dark:border-violet-400/50 dark:bg-violet-950/40 dark:text-violet-100"
      {...props}
    >
      {children}
    </blockquote>
  ),
  a: ({ children, href, ...props }) => (
    <a
      href={href}
      className="font-medium text-sky-700 underline decoration-sky-700/40 underline-offset-2 hover:decoration-sky-700 dark:text-sky-400 dark:decoration-sky-400/40"
      target="_blank"
      rel="noopener noreferrer"
      {...props}
    >
      {children}
    </a>
  ),
  hr: (props) => (
    <hr className="my-6 border-zinc-200 dark:border-zinc-700" {...props} />
  ),
  strong: ({ children, ...props }) => (
    <strong
      className="font-semibold text-amber-100 dark:text-amber-50"
      {...props}
    >
      {children}
    </strong>
  ),
  em: ({ children, ...props }) => (
    <em className="italic text-emerald-200/95 dark:text-emerald-200" {...props}>
      {children}
    </em>
  ),
  code: ({ className, children, ...props }) => {
    const isFenced = /language-[\w-]+/.test(className || "");
    if (isFenced) {
      return (
        <code className={className} {...props}>
          {children}
        </code>
      );
    }
    return (
      <code
        className="rounded bg-sky-950/80 px-1.5 py-0.5 font-mono text-[0.85em] text-sky-100 ring-1 ring-sky-700/50 dark:bg-sky-950/70 dark:text-sky-100"
        {...props}
      >
        {children}
      </code>
    );
  },
  pre: ({ children }) => {
    const ch = Children.toArray(children);
    const first = ch[0];
    if (isValidElement(first) && first.type === "code") {
      const codeProps = first.props as {
        className?: string;
        children?: React.ReactNode;
      };
      const cls = codeProps.className ?? "";
      const m = /language-([\w-]+)/.exec(cls);
      if (m) {
        const raw = flattenMarkdownText(codeProps.children);
        return (
          <MarkdownFencedCode code={raw} fenceLang={m[1]} />
        );
      }
    }
    return <PreWithCopy>{children}</PreWithCopy>;
  },
  table: ({ children, ...props }) => (
    <div className="mb-3 overflow-x-auto rounded-lg border border-zinc-600 dark:border-zinc-600">
      <table
        className="w-full min-w-[16rem] border-collapse text-sm"
        {...props}
      >
        {children}
      </table>
    </div>
  ),
  thead: ({ children, ...props }) => (
    <thead className="bg-zinc-800/90 dark:bg-zinc-800/90" {...props}>
      {children}
    </thead>
  ),
  tbody: ({ children, ...props }) => <tbody {...props}>{children}</tbody>,
  tr: ({ children, ...props }) => (
    <tr className="border-t border-zinc-600 dark:border-zinc-600" {...props}>
      {children}
    </tr>
  ),
  th: ({ children, ...props }) => (
    <th
      className="border border-zinc-600 px-3 py-2 text-left font-semibold text-emerald-100 dark:border-zinc-600 dark:text-emerald-50"
      {...props}
    >
      {children}
    </th>
  ),
  td: ({ children, ...props }) => (
    <td
      className="border border-zinc-600 px-3 py-2 align-top text-zinc-200 dark:border-zinc-600 dark:text-zinc-200"
      {...props}
    >
      {children}
    </td>
  ),
};

type ReviewMarkdownProps = {
  content: string;
};

export function ReviewMarkdown({ content }: ReviewMarkdownProps) {
  return (
    <div className="review-markdown text-zinc-100">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={markdownComponents}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
}
