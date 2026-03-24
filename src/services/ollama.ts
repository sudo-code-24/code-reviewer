export const OLLAMA_BASE_URL =
  process.env.NEXT_PUBLIC_OLLAMA_BASE_URL ?? "http://localhost:11434";
export const OLLAMA_MODEL = "qwen2.5-coder:14b";

type ChatResponse = {
  message?: { role?: string; content?: string };
  error?: string;
};

/**
 * Chat completion with explicit system vs user roles so instruction-tuned models
 * follow the skill as system instructions instead of drifting into generic dialogue.
 */
export async function generateWithOllama(input: {
  system: string;
  user: string;
}): Promise<string> {
  const system = input.system.trim();
  const user = input.user.trim();
  if (!system.length) {
    throw new Error("Ollama: system prompt is empty.");
  }
  if (!user.length) {
    throw new Error("Ollama: user prompt is empty.");
  }

  const url = `${OLLAMA_BASE_URL}/api/chat`;
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      model: OLLAMA_MODEL,
      messages: [
        { role: "system", content: system },
        { role: "user", content: user },
      ],
      stream: false,
      options: {
        temperature: 0.3,
      },
    }),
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
