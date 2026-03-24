"use client";

import { useCallback, useEffect, useState } from "react";
import type { FileReviewResult } from "@/types/review";
import type { ReviewModeId } from "@/config/prompts";

const KEY = "reviewer.history.v1";
const MAX_ENTRIES = 40;

export type HistoryRecord = {
  id: string;
  ts: number;
  model: string;
  mode: ReviewModeId;
  paths: string[];
  results: FileReviewResult[];
};

function load(): HistoryRecord[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as HistoryRecord[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function save(entries: HistoryRecord[]) {
  try {
    localStorage.setItem(KEY, JSON.stringify(entries.slice(0, MAX_ENTRIES)));
  } catch {
    /* quota */
  }
}

export function useReviewHistory() {
  const [entries, setEntries] = useState<HistoryRecord[]>([]);

  useEffect(() => {
    setEntries(load());
  }, []);

  const append = useCallback((rec: Omit<HistoryRecord, "id" | "ts">) => {
    const row: HistoryRecord = {
      ...rec,
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`,
      ts: Date.now(),
    };
    setEntries((prev) => {
      const next = [row, ...prev].slice(0, MAX_ENTRIES);
      save(next);
      return next;
    });
  }, []);

  const clear = useCallback(() => {
    setEntries([]);
    try {
      localStorage.removeItem(KEY);
    } catch {
      /* ignore */
    }
  }, []);

  return { entries, append, clear };
}
