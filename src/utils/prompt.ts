export type FileChunk = {
  path: string;
  content: string;
};

const USER_SUFFIX = `

---

Respond with structured feedback:
- Bugs
- Improvements
- Best practices

**Suggested code:** Whenever you recommend a concrete code change, include a **fenced code block** with the right language tag for this file (e.g. \`\`\`typescript\`\`\`, \`\`\`vue\`\`\`, \`\`\`tsx\`\`\`). Put the **exact suggested snippet** or replacement inside the fence so it can be copied—do not only describe the change in prose.

---

After the review above, add **one** fenced JSON block as the **last** thing in your answer (no text after it). Use this exact shape with integer scores 1–5 (higher is better for every field; simplicity means low unnecessary complexity / easy-to-follow structure):

\`\`\`json
{"codeRubric":{"reusability":3,"simplicity":4,"maintainability":4,"readability":5,"testability":3,"security":4}}
\`\`\``;

/**
 * System message: instructions from the skill file only (Ollama `system` / chat role).
 */
export function buildReviewSystemPrompt(skillContent: string): string {
  return skillContent.trim();
}

/**
 * User message: the files plus task constraints. Kept separate so the model does not
 * treat the skill as a continuation of an unrelated conversation.
 * Pass **one** chunk for a per-file review.
 */
export function buildReviewUserPrompt(files: FileChunk[]): string {
  const fileBlocks = files
    .map((f) => `--- FILE: ${f.path} ---\n${f.content}`)
    .join("\n\n");

  const scopeLine =
    files.length === 1
      ? "You are reviewing **this single file only** — scope all feedback, examples, and suggested code to this path."
      : "You are reviewing **multiple files** — organize feedback by file when helpful.";

  return `You are performing a **static code review** on the files below. The full contents are already attached.

**Requirements:**
- ${scopeLine}
- Analyze only the source code shown. Do **not** ask the user to choose an option, pick a mode, or describe git state (staged/unstaged/branch).
- Do **not** reply with numbered menus, “please select”, or clarifying questions—write the review directly.
- Base findings on the code in the files, not on assumptions about the repo outside this text.

---

Review the following files:

${fileBlocks}
${USER_SUFFIX}`;
}
