import type { CodeRubric } from "@/types/rubric";

const KEYS: (keyof CodeRubric)[] = [
  "reusability",
  "simplicity",
  "maintainability",
  "readability",
  "testability",
  "security",
];

function clampScore(n: number): number {
  if (!Number.isFinite(n)) return NaN;
  return Math.min(5, Math.max(1, Math.round(n)));
}

function normalizeRubric(raw: Record<string, unknown>): CodeRubric | null {
  const out: Partial<CodeRubric> = {};
  for (const k of KEYS) {
    const v = raw[k];
    const n =
      typeof v === "number" ? v : parseInt(String(v ?? ""), 10);
    const c = clampScore(n);
    if (Number.isNaN(c)) return null;
    out[k] = c;
  }
  return out as CodeRubric;
}

/**
 * Parses the final `codeRubric` JSON from the model response and removes that
 * fenced block from the narrative so it isn’t duplicated under “Review output”.
 */
export function extractRubricFromOutput(output: string): {
  rubric: CodeRubric | null;
  narrative: string;
} {
  if (!output.trim()) {
    return { rubric: null, narrative: output };
  }

  const re = /```json\s*([\s\S]*?)```/gi;
  let match: RegExpExecArray | null;
  let lastValidBlock: string | null = null;
  let lastRubric: CodeRubric | null = null;

  while ((match = re.exec(output)) !== null) {
    const block = match[0];
    const inner = match[1]?.trim();
    if (!inner) continue;
    try {
      const parsed = JSON.parse(inner) as { codeRubric?: unknown };
      if (
        parsed &&
        typeof parsed === "object" &&
        parsed.codeRubric &&
        typeof parsed.codeRubric === "object" &&
        !Array.isArray(parsed.codeRubric)
      ) {
        const n = normalizeRubric(parsed.codeRubric as Record<string, unknown>);
        if (n) {
          lastRubric = n;
          lastValidBlock = block;
        }
      }
    } catch {
      /* try next block */
    }
  }

  const narrative = lastValidBlock
    ? output.replace(lastValidBlock, "").trimEnd()
    : output;

  return { rubric: lastRubric, narrative };
}
