#!/bin/sh
# Build the site and publish dist/ to the main branch, which GitHub Pages serves.
# The source stays on its own branch; main holds only the built files.
#
# Usage: DEPLOY_TMP=/path/with/space npm run deploy
# DEPLOY_TMP (or TMPDIR) is where the temporary git worktree for main is made.
set -eu

ROOT=$(cd "$(dirname "$0")/.." && pwd)
BASE=${DEPLOY_TMP:-${TMPDIR:-}}
if [ -z "$BASE" ]; then
  echo "Set DEPLOY_TMP to a directory for the temporary worktree." >&2
  exit 1
fi
mkdir -p "$BASE"

cd "$ROOT"
if [ -n "$(git status --porcelain --untracked-files=no)" ]; then
  echo "There are uncommitted changes. Commit them first, so the deploy names a real commit." >&2
  exit 1
fi
SRC_BRANCH=$(git rev-parse --abbrev-ref HEAD)
SRC_COMMIT=$(git rev-parse --short HEAD)

npm run build
npm test

git fetch origin main
WT=$(mktemp -d "$BASE/deploy-main.XXXXXX")
cleanup() {
  git -C "$ROOT" worktree remove --force "$WT" 2>/dev/null || true
  rm -rf "$WT"
}
trap cleanup EXIT INT TERM

git worktree add --detach "$WT" origin/main
# Replace the contents of main with dist/ (the worktree's .git file stays).
find "$WT" -mindepth 1 -maxdepth 1 ! -name .git -exec rm -rf {} +
cp -R "$ROOT/dist/." "$WT/"

cd "$WT"
git add -A
if git diff --cached --quiet; then
  echo "Nothing changed. Nothing to deploy."
  exit 0
fi
git commit -m "Deploy $SRC_BRANCH at $SRC_COMMIT"
# A plain push: it fails instead of overwriting if main moved meanwhile.
git push origin HEAD:main
echo "Deployed $SRC_BRANCH at $SRC_COMMIT to main."
