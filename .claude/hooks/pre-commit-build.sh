#!/usr/bin/env bash
# PreToolUse hook: when Claude Code is about to run `git commit`,
# run `npm run build` first. If the build fails, block the commit.
#
# Input (stdin): JSON with the tool call. We extract tool_input.command
# and only act when it contains `git commit`.
#
# Exit codes:
#   0  -> allow the tool call to proceed (or not applicable)
#   2  -> block the tool call; stderr is shown to the model

set -u

# Read stdin once (Claude Code passes the hook payload on stdin).
payload="$(cat || true)"

# Extract the bash command being attempted. Fallback to empty if jq missing.
if command -v jq >/dev/null 2>&1; then
  cmd="$(printf '%s' "$payload" | jq -r '.tool_input.command // ""' 2>/dev/null || true)"
else
  # Minimal fallback: grep the raw payload. Not perfect, but workable.
  cmd="$(printf '%s' "$payload" | grep -oE '"command"[[:space:]]*:[[:space:]]*"[^"]*"' | head -1 | sed 's/.*"command"[[:space:]]*:[[:space:]]*"\(.*\)"/\1/')"
fi

# Only act on `git commit` invocations. Allow everything else.
case "$cmd" in
  *"git commit"*) : ;;
  *) exit 0 ;;
esac

# Run the build from the project root. CLAUDE_PROJECT_DIR is set by Claude Code;
# fall back to the script's own location if it isn't.
project_dir="${CLAUDE_PROJECT_DIR:-}"
if [ -z "$project_dir" ]; then
  project_dir="$(cd "$(dirname "$0")/../.." && pwd)"
fi
cd "$project_dir" || { echo "pre-commit hook: cannot cd to project dir" >&2; exit 2; }

echo "▶ pre-commit: running 'npm run build' before allowing commit..." >&2

if ! npm run build --silent >/tmp/claude-precommit-build.log 2>&1; then
  echo "✗ pre-commit: build failed — commit blocked." >&2
  echo "--- last 30 lines of build log ---" >&2
  tail -30 /tmp/claude-precommit-build.log >&2
  exit 2
fi

echo "✓ pre-commit: build passed — proceeding with commit." >&2
exit 0
