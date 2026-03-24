/** Rough chars per token for English/code (conservative). */
const CHARS_PER_TOKEN_EST = 4;

export function charsFromTokenBudget(maxTokens: number): number {
  return Math.max(512, Math.floor(maxTokens * CHARS_PER_TOKEN_EST));
}

/**
 * Truncates long text for prompts. Keeps head + tail so diffs may still show context.
 */
export function truncateContext(text: string, maxChars: number): string {
  const t = text.trim();
  if (t.length <= maxChars) return t;
  const mid = "\n\n… [truncated for token budget] …\n\n";
  const budget = maxChars - mid.length;
  const head = Math.floor(budget * 0.55);
  const tail = budget - head;
  return `${t.slice(0, head)}${mid}${t.slice(-tail)}`;
}
