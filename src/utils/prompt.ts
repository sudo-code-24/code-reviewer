import type { ReviewModeId } from "@/config/prompts";
import { getModeSystemPrompt } from "@/config/prompts";
import { truncateContext } from "@/utils/truncateContext";

const USER_SUFFIX = `

---

Respond with structured feedback:
- Bugs
- Improvements
- Best practices

**Suggested code:** Prefer a **unified diff** in a \`\`\`diff\`\`\` fence, or a language-tagged block (\`\`\`typescript\`\`\`, \`\`\`vue\`\`\`, etc.) with the exact replacement. Include explanation + suggested fix.

---

After the review above, add **one** fenced JSON block as the **last** thing in your answer (no text after it). Integer scores 1–5 (higher is better):

\`\`\`json
{"codeRubric":{"reusability":3,"simplicity":4,"maintainability":4,"readability":5,"testability":3,"security":4}}
\`\`\``;

const MAX_DIFF = 12_000;
const MAX_FULL = 14_000;

export function buildReviewSystemPrompt(
  skillContent: string | null,
  mode: ReviewModeId
): string {
  const base = getModeSystemPrompt(mode);
  const skill = skillContent?.trim();
  if (!skill?.length) return base;
  return `${base}\n\n---\n\nAdditional instructions from user skill (.md):\n${skill}`;
}

export type ReviewFilePayload = {
  path: string;
  /** Full current file text (always available from disk). */
  fullText: string;
  /** If set, model should prioritize this diff vs last commit. */
  diffText: string | null;
};

export function buildReviewUserPromptForFile(payload: ReviewFilePayload): string {
  const path = payload.path;
  const full = truncateContext(payload.fullText, MAX_FULL);
  const diffRaw = payload.diffText?.trim();

  const body = diffRaw
    ? `## Primary context (diff vs HEAD)\nFile: \`${path}\`\n\n\`\`\`diff\n${truncateContext(diffRaw, MAX_DIFF)}\n\`\`\`\n\n## Full file (truncated fallback)\n\n\`\`\`\n${full}\n\`\`\``
    : `## File\n\`${path}\`\n\n\`\`\`\n${full}\n\`\`\``;

  return `You are performing a **static code review** for **this file only**.

**Requirements:**
- Do not ask menus, git questions, or clarifying questions.
- Base findings on the diff and/or full file below.

${body}
${USER_SUFFIX}`;
}
