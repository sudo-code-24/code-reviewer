"use client";

import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import type { Components } from "react-markdown";

const markdownComponents: Components = {
  h1: ({ children, ...props }) => (
    <h1
      className="mb-3 mt-6 border-b border-zinc-200 pb-2 text-xl font-bold tracking-tight text-zinc-900 first:mt-0 dark:border-zinc-700 dark:text-zinc-50"
      {...props}
    >
      {children}
    </h1>
  ),
  h2: ({ children, ...props }) => (
    <h2
      className="mb-2 mt-6 text-lg font-semibold text-zinc-900 dark:text-zinc-50"
      {...props}
    >
      {children}
    </h2>
  ),
  h3: ({ children, ...props }) => (
    <h3
      className="mb-2 mt-4 text-base font-semibold text-zinc-900 dark:text-zinc-100"
      {...props}
    >
      {children}
    </h3>
  ),
  h4: ({ children, ...props }) => (
    <h4
      className="mb-2 mt-3 text-sm font-semibold text-zinc-800 dark:text-zinc-200"
      {...props}
    >
      {children}
    </h4>
  ),
  p: ({ children, ...props }) => (
    <p
      className="mb-3 text-sm leading-relaxed text-zinc-800 last:mb-0 dark:text-zinc-200"
      {...props}
    >
      {children}
    </p>
  ),
  ul: ({ children, ...props }) => (
    <ul
      className="mb-3 ml-4 list-disc space-y-1.5 text-sm text-zinc-800 dark:text-zinc-200"
      {...props}
    >
      {children}
    </ul>
  ),
  ol: ({ children, ...props }) => (
    <ol
      className="mb-3 ml-4 list-decimal space-y-1.5 text-sm text-zinc-800 dark:text-zinc-200"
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
      className="mb-3 border-l-4 border-zinc-300 bg-zinc-50/80 py-1 pl-4 pr-2 text-zinc-700 dark:border-zinc-600 dark:bg-zinc-900/50 dark:text-zinc-300"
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
      className="font-semibold text-zinc-900 dark:text-zinc-100"
      {...props}
    >
      {children}
    </strong>
  ),
  em: ({ children, ...props }) => (
    <em className="italic text-zinc-800 dark:text-zinc-200" {...props}>
      {children}
    </em>
  ),
  code: ({ className, children, ...props }) => {
    const isFenced = /language-[\w-]+/.test(className || "");
    if (isFenced) {
      return (
        <code
          className={`block font-mono text-[13px] leading-relaxed text-zinc-100 ${className ?? ""}`}
          {...props}
        >
          {children}
        </code>
      );
    }
    return (
      <code
        className="rounded bg-zinc-200/90 px-1.5 py-0.5 font-mono text-[0.85em] text-zinc-900 dark:bg-zinc-800 dark:text-zinc-100"
        {...props}
      >
        {children}
      </code>
    );
  },
  pre: ({ children, ...props }) => (
    <pre
      className="mb-3 overflow-x-auto rounded-lg border border-zinc-700 bg-zinc-950 p-3 dark:border-zinc-600"
      {...props}
    >
      {children}
    </pre>
  ),
  table: ({ children, ...props }) => (
    <div className="mb-3 overflow-x-auto rounded-lg border border-zinc-200 dark:border-zinc-700">
      <table
        className="w-full min-w-[16rem] border-collapse text-sm"
        {...props}
      >
        {children}
      </table>
    </div>
  ),
  thead: ({ children, ...props }) => (
    <thead className="bg-zinc-100 dark:bg-zinc-800/80" {...props}>
      {children}
    </thead>
  ),
  tbody: ({ children, ...props }) => <tbody {...props}>{children}</tbody>,
  tr: ({ children, ...props }) => (
    <tr className="border-t border-zinc-200 dark:border-zinc-700" {...props}>
      {children}
    </tr>
  ),
  th: ({ children, ...props }) => (
    <th
      className="border border-zinc-200 px-3 py-2 text-left font-semibold text-zinc-900 dark:border-zinc-700 dark:text-zinc-100"
      {...props}
    >
      {children}
    </th>
  ),
  td: ({ children, ...props }) => (
    <td
      className="border border-zinc-200 px-3 py-2 align-top text-zinc-800 dark:border-zinc-700 dark:text-zinc-200"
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
    <div className="review-markdown text-zinc-900 dark:text-zinc-100">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={markdownComponents}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
}
