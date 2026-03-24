import { DEFAULT_OLLAMA_MODEL } from "@/config/models";

export const OLLAMA_BASE_URL =
  process.env.NEXT_PUBLIC_OLLAMA_BASE_URL ?? "http://localhost:11434";

export function getOllamaBaseUrl(): string {
  return OLLAMA_BASE_URL;
}

type ChatResponse = {
  message?: { role?: string; content?: string };
  error?: string;
};

export type SendPromptOptions = {
  model?: string;
  system: string;
  user: string;
  temperature?: number;
  signal?: AbortSignal;
};

/**
 * Non-streaming chat completion.
 */
export async function sendPrompt(options: SendPromptOptions): Promise<string> {
  const system = options.system.trim();
  const user = options.user.trim();
  if (!system.length) throw new Error("Ollama: system prompt is empty.");
  if (!user.length) throw new Error("Ollama: user prompt is empty.");

  const model = options.model ?? DEFAULT_OLLAMA_MODEL;
  const url = `${OLLAMA_BASE_URL}/api/chat`;
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      model,
      messages: [
        { role: "system", content: system },
        { role: "user", content: user },
      ],
      stream: false,
      options: {
        temperature: options.temperature ?? 0.3,
      },
    }),
    signal: options.signal,
  });

  const raw = await res.text();
  let data: ChatResponse;
  try {
    data = JSON.parse(raw) as ChatResponse;
  } catch {
    throw new Error(
      `Ollama returned non-JSON (${res.status}): ${raw.slice(0, 500)}`
    );
  }

  if (!res.ok) {
    const msg = data.error ?? raw.slice(0, 500);
    throw new Error(`Ollama request failed (${res.status}): ${msg}`);
  }

  const content = data.message?.content;
  if (typeof content !== "string" || !content.length) {
    throw new Error("Ollama returned an empty response.");
  }

  return content;
}

/** @deprecated use sendPrompt */
export async function generateWithOllama(input: {
  system: string;
  user: string;
  model?: string;
  signal?: AbortSignal;
}): Promise<string> {
  return sendPrompt({
    system: input.system,
    user: input.user,
    model: input.model,
    signal: input.signal,
  });
}
