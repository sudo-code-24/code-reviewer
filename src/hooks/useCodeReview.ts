"use client";

import { useCallback, useMemo, useRef, useState, startTransition } from "react";
import { flushSync } from "react-dom";
import type {
  FileEntry,
  FileReviewResult,
  FolderScanState,
  ReviewProgress,
} from "@/types/review";
import { generateWithOllama } from "@/services/ollama";
import { buildReviewSystemPrompt, buildReviewUserPrompt } from "@/utils/prompt";
import { collectEntriesFromDirectoryHandle } from "@/utils/directory-handle";
import {
  entriesToMap,
  isReviewableFile,
  processFileListToEntriesChunked,
} from "@/utils/file-handling";

export function useCodeReview() {
  const folderLoadRef = useRef(0);
  const [folderEpoch, setFolderEpoch] = useState(0);
  const [folderScan, setFolderScan] = useState<FolderScanState>({ phase: "idle" });
  /** True after a folder scan finished with zero files kept (all paths skipped). */
  const [folderIndexedEmpty, setFolderIndexedEmpty] = useState(false);
  const [entries, setEntries] = useState<FileEntry[]>([]);
  const [selectedPaths, setSelectedPaths] = useState<Set<string>>(new Set());
  const [skillFileName, setSkillFileName] = useState<string | null>(null);
  const [skillContent, setSkillContent] = useState<string | null>(null);
  const [reviewResults, setReviewResults] = useState<FileReviewResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [reviewProgress, setReviewProgress] = useState<ReviewProgress | null>(
    null
  );
  const [error, setError] = useState<string | null>(null);

  const fileByPath = useMemo(() => entriesToMap(entries), [entries]);

  const onFolderChange = useCallback((list: FileList | null) => {
    const serial = ++folderLoadRef.current;
    let cancelledEmpty = false;

    flushSync(() => {
      setFolderEpoch((n) => n + 1);
      if (!list || list.length === 0) {
        cancelledEmpty = true;
        setEntries([]);
        setSelectedPaths(new Set());
        setReviewResults([]);
        setError(null);
        setFolderScan({ phase: "idle" });
        setFolderIndexedEmpty(false);
        return;
      }
      setFolderIndexedEmpty(false);
      setFolderScan({
        phase: "scanning",
        processed: 0,
        total: list.length,
      });
      setEntries([]);
      setSelectedPaths(new Set());
      setReviewResults([]);
      setError(null);
    });

    if (cancelledEmpty || !list) return;

    requestAnimationFrame(() => {
      void processFileListToEntriesChunked(list, (processed, total) => {
        if (folderLoadRef.current !== serial) return;
        setFolderScan({ phase: "scanning", processed, total });
      }).then((next) => {
        if (folderLoadRef.current !== serial) return;
        startTransition(() => {
          setEntries(next);
          setFolderIndexedEmpty(next.length === 0);
          setFolderScan({ phase: "idle" });
        });
      });
    });
  }, []);

  const loadFolderFromDirectoryHandle = useCallback(
    async (dir: FileSystemDirectoryHandle) => {
      const serial = ++folderLoadRef.current;
      flushSync(() => {
        setFolderEpoch((n) => n + 1);
        setFolderIndexedEmpty(false);
        setFolderScan({ phase: "scanning", processed: 0, total: undefined });
        setEntries([]);
        setSelectedPaths(new Set());
        setReviewResults([]);
        setError(null);
      });

      try {
        const next = await collectEntriesFromDirectoryHandle(
          dir,
          () => folderLoadRef.current !== serial,
          (processed) => {
            if (folderLoadRef.current !== serial) return;
            setFolderScan({
              phase: "scanning",
              processed,
              total: undefined,
            });
          }
        );
        if (folderLoadRef.current !== serial) return;
        startTransition(() => {
          setEntries(next);
          setFolderIndexedEmpty(next.length === 0);
          setFolderScan({ phase: "idle" });
        });
      } catch (e) {
        if (folderLoadRef.current !== serial) return;
        setFolderScan({ phase: "idle" });
        setError(
          e instanceof Error ? e.message : "Could not read that folder."
        );
      }
    },
    []
  );

  const onSkillFileChange = useCallback(async (file: File | null) => {
    if (!file) {
      setSkillFileName(null);
      setSkillContent(null);
      return;
    }
    setSkillFileName(file.name);
    setError(null);
    try {
      const text = await file.text();
      setSkillContent(text);
    } catch (e) {
      setSkillContent(null);
      setError(
        e instanceof Error ? e.message : "Could not read the skill file."
      );
    }
  }, []);

  const togglePath = useCallback((relativePath: string) => {
    if (!isReviewableFile(relativePath)) return;
    setSelectedPaths((prev) => {
      const next = new Set(prev);
      if (next.has(relativePath)) next.delete(relativePath);
      else next.add(relativePath);
      return next;
    });
  }, []);

  /** Adds a code file to the selection (no-op if not a code path). Safe to call repeatedly. */
  const addPathToSelection = useCallback((relativePath: string) => {
    if (!isReviewableFile(relativePath)) return;
    setSelectedPaths((prev) => {
      const next = new Set(prev);
      next.add(relativePath);
      return next;
    });
  }, []);

  const selectAllReviewable = useCallback(() => {
    const paths = entries
      .map((e) => e.relativePath)
      .filter((p) => isReviewableFile(p));
    setSelectedPaths(new Set(paths));
  }, [entries]);

  const clearSelection = useCallback(() => {
    setSelectedPaths(new Set());
  }, []);

  const runReview = useCallback(async () => {
    setError(null);
    setReviewResults([]);
    setReviewProgress(null);

    if (!skillContent?.trim()) {
      setError("Select a Code Review Skill (.md) file.");
      return;
    }
    if (selectedPaths.size === 0) {
      setError("Select at least one file to review.");
      return;
    }

    const chunks: { path: string; content: string }[] = [];
    for (const path of [...selectedPaths].sort((a, b) =>
      a.localeCompare(b)
    )) {
      const file = fileByPath.get(path);
      if (!file) continue;
      try {
        const content = await file.text();
        chunks.push({ path, content });
      } catch (e) {
        setError(
          e instanceof Error
            ? `Failed to read ${path}: ${e.message}`
            : `Failed to read ${path}`
        );
        return;
      }
    }

    if (chunks.length === 0) {
      setError("No readable files selected.");
      return;
    }

    const system = buildReviewSystemPrompt(skillContent);
    setLoading(true);

    const nextResults: FileReviewResult[] = [];

    try {
      for (let i = 0; i < chunks.length; i++) {
        const chunk = chunks[i];
        setReviewProgress({
          current: i + 1,
          total: chunks.length,
          path: chunk.path,
        });
        const user = buildReviewUserPrompt([chunk]);
        const text = await generateWithOllama({ system, user });
        nextResults.push({ path: chunk.path, output: text });
        setReviewResults([...nextResults]);
      }
    } catch (e) {
      setError(
        e instanceof Error ? e.message : "Review request failed."
      );
    } finally {
      setLoading(false);
      setReviewProgress(null);
    }
  }, [skillContent, selectedPaths, fileByPath]);

  const selectedList = useMemo(
    () => [...selectedPaths].sort((a, b) => a.localeCompare(b)),
    [selectedPaths]
  );

  return {
    folderEpoch,
    folderScan,
    folderIndexedEmpty,
    entries,
    selectedPaths,
    selectedList,
    skillFileName,
    skillContent,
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
  };
}
