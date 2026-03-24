"use client";

import { useCallback, useEffect, useState } from "react";
import {
  DEFAULT_OLLAMA_MODEL,
  OLLAMA_MODEL_STORAGE_KEY,
} from "@/config/models";

export function useOllamaModel() {
  const [model, setModelState] = useState(DEFAULT_OLLAMA_MODEL);

  useEffect(() => {
    try {
      const m = localStorage.getItem(OLLAMA_MODEL_STORAGE_KEY);
      if (m?.trim()) setModelState(m.trim());
    } catch {
      /* ignore */
    }
  }, []);

  const setModel = useCallback((m: string) => {
    const v = m.trim() || DEFAULT_OLLAMA_MODEL;
    setModelState(v);
    try {
      localStorage.setItem(OLLAMA_MODEL_STORAGE_KEY, v);
    } catch {
      /* ignore */
    }
  }, []);

  return { model, setModel };
}
