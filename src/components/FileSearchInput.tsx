"use client";

import {
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
} from "react";
import type { FileEntry } from "@/types/review";
import { matchPathsForQuery } from "@/utils/file-search";

type FileSearchInputProps = {
  entries: FileEntry[];
  selectedPaths: Set<string>;
  isReviewableFile: (path: string) => boolean;
  /** Adds a file to the review set (idempotent). */
  onAddPath: (relativePath: string) => void;
  disabled?: boolean;
};

export function FileSearchInput({
  entries,
  selectedPaths,
  isReviewableFile,
  onAddPath,
  disabled,
}: FileSearchInputProps) {
  const listId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);

  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [highlight, setHighlight] = useState(0);

  const reviewablePaths = useMemo(
    () => entries.map((e) => e.relativePath).filter((p) => isReviewableFile(p)),
    [entries, isReviewableFile]
  );

  const suggestions = useMemo(
    () => matchPathsForQuery(reviewablePaths, query),
    [reviewablePaths, query]
  );

  useEffect(() => {
    const el = listRef.current?.querySelector(`[data-idx="${highlight}"]`);
    el?.scrollIntoView({ block: "nearest" });
  }, [highlight, suggestions]);

  useEffect(() => {
    function onDocMouseDown(e: MouseEvent) {
      if (!wrapRef.current?.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", onDocMouseDown);
    return () => document.removeEventListener("mousedown", onDocMouseDown);
  }, []);

  const pick = useCallback(
    (path: string) => {
      onAddPath(path);
      setQuery("");
      setHighlight(0);
      setOpen(false);
      inputRef.current?.focus();
    },
    [onAddPath]
  );

  const onKeyDown = useCallback(
    (e: KeyboardEvent<HTMLInputElement>) => {
      if (!open || suggestions.length === 0) {
        if (e.key === "ArrowDown" && suggestions.length > 0) {
          setOpen(true);
        }
        return;
      }
      if (e.key === "ArrowDown") {
        e.preventDefault();
        setHighlight((h) => Math.min(h + 1, suggestions.length - 1));
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        setHighlight((h) => Math.max(h - 1, 0));
      } else if (e.key === "Enter") {
        e.preventDefault();
        const path = suggestions[highlight];
        if (path) pick(path);
      } else if (e.key === "Escape") {
        setOpen(false);
      }
    },
    [open, suggestions, highlight, pick]
  );

  const showList =
    open && query.trim().length > 0 && !disabled && suggestions.length > 0;
  const showEmpty =
    open && query.trim().length > 0 && !disabled && suggestions.length === 0;

  return (
    <div ref={wrapRef} className="flex flex-col gap-1.5">
      <label
        htmlFor={`${listId}-input`}
        className="text-xs font-medium text-zinc-600 dark:text-zinc-400"
      >
        Search files to add
      </label>
      <div className="relative">
        <input
          id={`${listId}-input`}
          ref={inputRef}
          type="search"
          autoComplete="off"
          spellCheck={false}
          placeholder="Type file name or path…"
          disabled={disabled}
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setHighlight(0);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          onKeyDown={onKeyDown}
          role="combobox"
          aria-expanded={showList || showEmpty}
          aria-controls={listId}
          aria-autocomplete="list"
          className="w-full rounded-lg border border-zinc-200 bg-white px-3 py-2 font-mono text-xs text-zinc-900 placeholder:text-zinc-400 focus:border-zinc-400 focus:outline-none focus:ring-2 focus:ring-zinc-300/50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100 dark:placeholder:text-zinc-500 dark:focus:border-zinc-500 dark:focus:ring-zinc-600/40"
        />
        {(showList || showEmpty) && (
          <ul
            ref={listRef}
            id={listId}
            role="listbox"
            className="absolute left-0 right-0 top-full z-20 mt-1 max-h-56 overflow-auto rounded-lg border border-zinc-200 bg-white py-1 shadow-lg dark:border-zinc-700 dark:bg-zinc-950"
          >
            {showEmpty && (
              <li className="px-3 py-2 text-xs text-zinc-500 dark:text-zinc-400">
                No matching files.
              </li>
            )}
            {showList &&
              suggestions.map((path, i) => {
                const selected = selectedPaths.has(path);
                const active = i === highlight;
                return (
                  <li
                    key={path}
                    role="option"
                    data-idx={i}
                    aria-selected={active}
                    className={`cursor-pointer px-2 py-1.5 font-mono text-xs leading-snug ${
                      active
                        ? "bg-zinc-100 dark:bg-zinc-800"
                        : "hover:bg-zinc-50 dark:hover:bg-zinc-900"
                    }`}
                    onMouseEnter={() => setHighlight(i)}
                    onMouseDown={(e) => {
                      e.preventDefault();
                      pick(path);
                    }}
                  >
                    <span className="break-all text-zinc-800 dark:text-zinc-100">
                      {path}
                    </span>
                    {selected && (
                      <span className="ml-2 text-[10px] uppercase tracking-wide text-emerald-600 dark:text-emerald-400">
                        added
                      </span>
                    )}
                  </li>
                );
              })}
          </ul>
        )}
      </div>
      <p className="text-[11px] text-zinc-500 dark:text-zinc-500">
        Search matches text files (binary types like images are excluded). Click
        or press Enter to add; repeat to add multiple files.
      </p>
    </div>
  );
}
