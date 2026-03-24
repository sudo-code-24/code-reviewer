# Local AI Code Reviewer

A Next.js app that reviews source files using a **local [Ollama](https://ollama.com/)** model. Code stays in your browser and is sent only to your machine’s LLM—no third-party API for the review itself.

## Features

- **Folder or file selection** — Load a project; browse files and choose what to review.
- **Review modes** — Full review, or focused passes for clean code, security, performance, or refactoring (`src/config/prompts.ts`).
- **Optional skill file** — Attach extra instructions (e.g. team conventions) for the review.
- **Model choice** — Pick any Ollama model name; the UI suggests common coding models.
- **Structured rubric** — The model can return scores (reusability, simplicity, maintainability, readability, testability, security) shown in the UI.
- **Review history** — Session history of past runs.
- **Keyboard** — **Ctrl+Enter** (Cmd+Enter on macOS) runs the review.

## Prerequisites

- **Node.js** 20+ (see `Dockerfile` for the version used in production images).
- **Ollama** running and reachable from the browser, usually at `http://localhost:11434`.

Install Ollama from [ollama.com](https://ollama.com/) and pull a model, for example:

```bash
ollama pull qwen2.5-coder:14b
```

The default model name in the app is `qwen2.5-coder:14b` (`src/config/models.ts`); you can change it in the UI.

## Local development

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Ollama URL

By default the app calls `http://localhost:11434`. To use another host or port, set:

```bash
NEXT_PUBLIC_OLLAMA_BASE_URL=http://127.0.0.1:11434
```

Rebuild or restart the dev server after changing env vars.

## Docker (web + Ollama)

The repo includes `docker-compose.yml` that runs the Next.js UI and an Ollama container. The browser still talks to Ollama on the host port **11434** (mapped from the `ollama` service).

```bash
npm run docker:up
# or detached:
npm run docker:up:detached
```

On first start, pull a model inside the Ollama container:

```bash
docker compose exec ollama ollama pull qwen2.5-coder:14b
```

`scripts/docker-compose.sh` wraps `docker compose` and adjusts `PATH` on macOS so Docker credential helpers resolve correctly.

## Scripts

| Script | Description |
|--------|-------------|
| `npm run dev` | Development server |
| `npm run build` / `npm start` | Production build and run |
| `npm run lint` | ESLint |
| `npm run docker:build` | Build images via compose |
| `npm run docker:up` | Build and start stack (foreground) |
| `npm run docker:up:detached` | Same, detached |

## Tech stack

- [Next.js](https://nextjs.org/) (App Router), React, TypeScript, Tailwind CSS
- [react-markdown](https://github.com/remarkjs/react-markdown) + Shiki for review output

## Project layout (high level)

| Path | Role |
|------|------|
| `src/components/CodeReviewApp.tsx` | Main UI |
| `src/hooks/useCodeReview.ts` | Folder scan, selection, review orchestration |
| `src/services/ollama.ts` | Ollama `/api/chat` client |
| `src/config/prompts.ts` | Review modes and system prompts |

---

This project started from [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app); the product behavior above is implemented in `src/`.
