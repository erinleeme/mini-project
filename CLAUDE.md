@AGENTS.md

# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## ⚠️ Next.js version note

This project uses **Next.js 16.2.9 with Turbopack** (default in `next dev`/`next build`). APIs, file conventions, and routing may differ from older Next.js (13/14/15) examples in training data. Before writing non-trivial code, check `node_modules/next/dist/docs/` for the relevant guide. See `AGENTS.md` for the full caveat.

React 19.2 and Tailwind CSS v4 (PostCSS plugin via `@tailwindcss/postcss`) are also in use — Tailwind v4 uses `@import "tailwindcss"` + `@theme inline { ... }` in `app/globals.css`, not the v3 `@tailwind base/components/utilities` directives.

## Commands

- `npm run dev` — start dev server at http://localhost:3000 (Turbopack)
- `npm run build` — production build + TypeScript type-check. **This is the only CI-style check the repo has.** No `lint` or `test` scripts exist yet.
- `npm start` — serve the production build

There is no ESLint config (`create-next-app` was run with `--no-eslint`) and no test framework. If you add tests or lint, also update the pre-commit hook in `.claude/hooks/pre-commit-build.sh`.

## Architecture

This is the **"한 줄 요약기" MVP** — a Next.js App Router web app that takes either pasted text or a URL, lets the user pick a tone (`default` / `casual` / `kids`), and returns a 3-line summary. The current implementation uses a **mock summarizer** (fixed text per tone, 1.2s artificial delay). The seam for the real LLM call is intentional and isolated.

### Key boundary: `app/actions.ts`

`app/actions.ts` is a `"use server"` module exporting two server actions:

- `fetchUrlContent(url)` — validates URL (http/https only via `new URL()`), fetches HTML, strips tags/entities via regex, returns plain text. **Known fragile spots**: regex-based HTML stripping misses CDATA, `<iframe srcdoc>`, attribute values containing `>`, and numeric entities. Treat replacing with `linkedom`/`@mozilla/readability` as the planned hardening step.
- `summarize(text, tone)` — currently a mock returning fixed per-tone samples after `setTimeout(1200)`. **The next migration step is to replace only this function's body** with an Anthropic SDK call while keeping the signature `(text: string, tone: Tone) => Promise<string>`. Components import `Tone` from this file.

### Component flow

`app/page.tsx` (server component) renders `<SummarizerCard />` (the only stateful client component). The card composes three smaller client components, each receiving a `value` + `onChange` prop pair — no shared context, no global store:

```
SummarizerCard         ← owns inputType, text, url, tone, result, error, isPending
├── InputTabs          ← text/URL tab switch
├── ToneSelector       ← 3-button tone picker
└── ResultPanel        ← shown only when result is non-empty; copy-to-clipboard
```

`SummarizerCard` uses `useTransition` to call the server actions. On URL mode it calls `fetchUrlContent` first, then passes the cleaned text into `summarize`.

## Claude Code project tooling

This repo defines its own Claude Code skill, agent, and hook under `.claude/`:

- **Skill** `.claude/skills/code-review/SKILL.md` — `/code-review` flow scoped to two axes: code quality + logic bugs (security/perf/a11y intentionally out of scope).
- **Agent** `.claude/agents/code-reviewer.md` — read-only reviewer (Read, Grep, Glob, read-only Bash). Returns a categorized Korean report with `file:line` references. Never edits.
- **Pre-commit hook** `.claude/settings.json` + `.claude/hooks/pre-commit-build.sh` — `PreToolUse` hook on `Bash`. When the model is about to run a command containing `git commit`, the script runs `npm run build` first and **exits with code 2** (blocking the commit) if the build fails. The hook is a no-op for non-commit commands.

If you change build/lint/test scripts, update the hook script too so the gate stays meaningful.

## Conventions worth knowing

- Path alias `@/*` → project root (configured in `tsconfig.json`). Use `@/app/actions`, `@/components/...`.
- The UI is Korean-facing; user-visible strings, labels, and error messages are written in Korean. Code identifiers and types stay in English.
- Components needing `useState`/`useTransition`/`navigator.clipboard` are marked `"use client"`; everything else is a server component by default.
- Design system: zinc neutrals + `emerald-500` as the single accent color. Dark mode is `@media (prefers-color-scheme: dark)` driven, not class-based.
