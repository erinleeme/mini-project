---
name: code-review
description: Review changed or specified code for quality issues (readability, duplication, naming) and logical bugs (off-by-one, null/undefined handling, race conditions, dead branches). Use when the user asks for a code review, says "review this", "리뷰해줘", "코드 점검", or wants pre-merge verification. Outputs a categorized report with file:line references and severity.
---

# Code Review Skill

A focused review pass for code quality and logic bugs. Read-only by default — produce a report, do not edit.

## When to invoke

- User asks to "review", "check", "audit" code — explicitly or via `/code-review`
- Before a commit or PR is finalized
- After a non-trivial implementation, to validate before declaring done
- When the user pastes a snippet and asks "anything wrong with this?"

## Scope (this skill only covers these two axes)

1. **Code quality**
   - Readability: confusing control flow, magic numbers, unclear names
   - Duplication: repeated logic that should be extracted
   - Naming: misleading or inconsistent identifiers
   - Dead code: unreachable branches, unused exports/vars
   - Comments: stale, redundant, or missing where non-obvious

2. **Bug / logic errors**
   - Off-by-one, wrong loop bounds, inverted conditions
   - Null/undefined/empty-string handling gaps
   - Race conditions, missing `await`, unhandled Promise rejections
   - Wrong type assumptions (e.g. `string` treated as `number`)
   - Resource leaks (unclosed handles, intervals not cleared)
   - State mutation where immutability is expected

Out of scope (handle separately): security, performance, accessibility, style/formatting.

## Process

1. **Identify target files.** If the user named files, use those. Otherwise run `git status` + `git diff --name-only` to find changed files. If still ambiguous, ask.
2. **Read each target file fully** (not just diffs — context matters for logic review).
3. **Check related call sites** with Grep when a function's correctness depends on how it's called.
4. **Produce the report** in the format below.

## Report format

```
## Code Review: <short title>

**Files reviewed:** <list>

### 🔴 Bugs (must fix)
- `path/to/file.ts:42` — <one-line problem>. <why it's wrong + suggested fix>

### 🟡 Quality issues (should fix)
- `path/to/file.ts:120` — <one-line problem>. <suggestion>

### 🟢 Nits (optional)
- `path/to/file.ts:7` — <one-line nit>

### ✅ Looks good
- <one-line positive observations, if any>
```

## Rules

- **No edits.** This skill produces a report. The user decides what to fix.
- **Quote file:line for every finding.** Vague "this file has bugs" is not a finding.
- **Be concrete.** "Could fail" is not enough — describe *the input that breaks it*.
- **Skip "nice to have" framework migrations.** Stay on the two axes above.
- **If nothing is wrong, say so.** Don't invent findings to look thorough.
