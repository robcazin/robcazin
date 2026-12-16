#!/usr/bin/env bash
# publish-content.sh — publish edits to the robcazin.com catalog JSON.
#
# What it does, in order:
#   1. Makes sure this checkout is on the main branch.
#   2. Fetches GitHub and fast-forwards to origin/main (never overwrites remote work).
#   3. Checks every changed JSON file under content/ for syntax errors.
#   4. Shows what changed in content/ and asks "Publish these changes? [y/N]".
#   5. Commits ONLY the files under content/ (other changed files are listed and left out).
#   6. Pushes to origin main. Vercel then deploys robcazin.com automatically.
#   7. Watches the live page for up to about 3 minutes until it shows the new text.
#
# Usage:
#   ./scripts/publish-content.sh                          # commit message "Update site content"
#   ./scripts/publish-content.sh "Monster Piano notes"    # your own commit message
#   ./scripts/publish-content.sh "msg" https://robcazin.com/work/journeys   # page to check
#   ./scripts/publish-content.sh --dry-run                # do everything up to the question,
#                                                         # but do not commit or push
#   ./scripts/publish-content.sh --no-verify              # skip the live-page check
#   -y / --yes                                            # answer the question with yes
#
# Works with the bash that ships with macOS (bash 3.2). Needs git, python3 and curl.

set -u

# ---------------------------------------------------------------- settings
DEFAULT_MSG="Update site content"
SITE="https://robcazin.com"
WAIT_SECONDS=180          # how long to watch the live site
POLL_EVERY=10             # seconds between checks
AUTHOR_NAME="Rob Cazin"   # used only when this repo has no git name/email set
AUTHOR_EMAIL="rob@robcazin.com"

# ---------------------------------------------------------------- helpers
say()  { printf '%s\n' "$*"; }
fail() { printf '\nStopped: %s\n' "$*" >&2; exit 1; }

usage() {
  sed -n '2,24p' "$0" | sed 's/^# \{0,1\}//'
}

# ---------------------------------------------------------------- arguments
DRY_RUN=0
NO_VERIFY=0
ASSUME_YES=0
MSG=""
CHECK_URL=""

for arg in "$@"; do
  case "$arg" in
    --dry-run)   DRY_RUN=1 ;;
    --no-verify) NO_VERIFY=1 ;;
    -y|--yes)    ASSUME_YES=1 ;;
    -h|--help)   usage; exit 0 ;;
    http://*|https://*)
      [ -z "$CHECK_URL" ] || fail "More than one URL was given."
      CHECK_URL="$arg" ;;
    -*) fail "Unknown option: $arg  (use --help to see the options)" ;;
    *)
      [ -z "$MSG" ] || fail "More than one commit message was given. Put the message in quotes."
      MSG="$arg" ;;
  esac
done
[ -n "$MSG" ] || MSG="$DEFAULT_MSG"

# ---------------------------------------------------------------- find the repo
# The script lives in <repo>/scripts, so look for the repo from the script's folder.
SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd -P)"
ROOT="$(git -C "$SCRIPT_DIR" rev-parse --show-toplevel 2>/dev/null)" \
  || fail "Could not find the git repo that holds this script."
cd "$ROOT" || fail "Could not enter $ROOT"

for tool in git python3 curl; do
  command -v "$tool" >/dev/null 2>&1 || fail "$tool is not installed."
done

# ---------------------------------------------------------------- must be on main
BRANCH="$(git symbolic-ref --quiet --short HEAD || true)"
if [ "$BRANCH" != "main" ]; then
  if [ -z "$BRANCH" ]; then
    fail "This checkout is not on a branch (detached HEAD). Switch to main first:  git switch main"
  fi
  fail "This checkout is on branch '$BRANCH', not 'main'. The live site only deploys from main."
fi

# ---------------------------------------------------------------- catch up with GitHub
say "Fetching the latest from GitHub..."
git fetch --quiet origin || fail "Could not fetch from GitHub. Check the internet connection."

if ! git merge --ff-only --quiet origin/main >/dev/null 2>&1; then
  say ""
  git status --short
  fail "Could not fast-forward to origin/main. GitHub has commits that clash with your local edits, or the history has split. Nothing was changed."
fi

# If this checkout has commits that were never pushed, a push now would publish
# them too. Stop and let a person look.
AHEAD="$(git rev-list --count origin/main..HEAD)"
if [ "$AHEAD" -ne 0 ]; then
  git --no-pager log --oneline origin/main..HEAD
  fail "This checkout has $AHEAD commit(s) that are not on GitHub (listed above). Pushing now would publish them too, so nothing was changed."
fi

# ---------------------------------------------------------------- what changed?
# List changed files (modified, added, deleted, renamed, untracked), one per line.
# -z output is not quoted, so names with spaces or odd characters come through as they are.
changed_files() {
  git status --porcelain -z --untracked-files=all | python3 -c '
import sys
data = sys.stdin.buffer.read().split(b"\0")
i = 0
while i < len(data):
    entry = data[i]
    i += 1
    if not entry:
        continue
    status = entry[:2].decode()
    path = entry[3:].decode("utf-8", "replace")
    if "R" in status or "C" in status:
        i += 1   # the next field is the old name of a rename; skip it
    print(path)
'
}

ALL_CHANGED="$(changed_files)"
CONTENT_CHANGED="$(printf '%s\n' "$ALL_CHANGED" | grep '^content/' || true)"
OTHER_CHANGED="$(printf '%s\n' "$ALL_CHANGED" | grep -v '^content/' | grep -v '^$' || true)"

if [ -z "$CONTENT_CHANGED" ]; then
  say "Nothing to publish: no changes under content/."
  if [ -n "$OTHER_CHANGED" ]; then
    say "These other changed files are not touched by this script:"
    printf '%s\n' "$OTHER_CHANGED" | sed 's/^/  /'
  fi
  exit 0
fi

# ---------------------------------------------------------------- validate JSON
say ""
say "Checking JSON syntax..."
BAD=0
while IFS= read -r f; do
  case "$f" in *.json) ;; *) continue ;; esac
  [ -f "$f" ] || continue          # deleted files need no check
  if python3 -m json.tool "$f" >/dev/null 2>&1; then
    say "  OK     $f"
  else
    BAD=1
    say "  ERROR  $f"
    python3 -m json.tool "$f" 2>&1 >/dev/null | sed 's/^/         /'
  fi
done <<< "$CONTENT_CHANGED"

if [ "$BAD" -ne 0 ]; then
  fail "A JSON file under content/ has a syntax error (see above). Fix it and run this script again. Nothing was committed."
fi

# ---------------------------------------------------------------- show the changes
say ""
say "Changes in content/:"
git --no-pager diff --stat HEAD -- content/
UNTRACKED="$(git ls-files --others --exclude-standard -- content/)"
if [ -n "$UNTRACKED" ]; then
  say "New files:"
  printf '%s\n' "$UNTRACKED" | sed 's/^/  /'
fi
say ""
git --no-pager diff HEAD -- content/
if [ -n "$UNTRACKED" ]; then
  git ls-files --others --exclude-standard -z -- content/ | while IFS= read -r -d '' f; do
    say "--- new file: $f"
    sed 's/^/+/' "$f"
  done
fi

if [ -n "$OTHER_CHANGED" ]; then
  say ""
  say "These changed files are outside content/ and will be LEFT OUT of this publish:"
  printf '%s\n' "$OTHER_CHANGED" | sed 's/^/  /'
fi

say ""
say "Commit message: $MSG"

# ---------------------------------------------------------------- confirm
if [ "$ASSUME_YES" -eq 1 ]; then
  ANSWER="y"
else
  printf 'Publish these changes? [y/N] '
  if ! read -r ANSWER; then ANSWER="n"; fi
fi
case "$ANSWER" in
  y|Y|yes|YES|Yes) ;;
  *) say "Not published. Your edits are still here, unchanged."; exit 0 ;;
esac

# ---------------------------------------------------------------- work out what to check live
PAGES=()
if [ -n "$CHECK_URL" ]; then
  PAGES+=("$CHECK_URL")
else
  while IFS= read -r f; do
    case "$f" in
      content/collections/*.json)
        PAGES+=("$SITE/work/$(basename "$f" .json)") ;;
      *)
        PAGES+=("$SITE/work") ;;
    esac
  done <<< "$CONTENT_CHANGED"
fi
UNIQUE_PAGES="$(printf '%s\n' "${PAGES[@]}" | awk '!seen[$0]++')"

# New text to look for: text values (notes, title, blurb, credits) that are in a
# changed content file now but were not in that file before the edit.
# BASE is the commit to compare against.
find_new_strings() {
  BASE="$1"
  python3 - "$BASE" <<'PY'
import json, subprocess, sys
base = sys.argv[1]

def git(*args):
    return subprocess.run(["git", *args], capture_output=True).stdout

changed = set()
for line in git("diff", "--name-only", "-z", base, "--", "content/").split(b"\0"):
    if line:
        changed.add(line.decode())
for line in git("ls-files", "--others", "--exclude-standard", "-z", "--", "content/").split(b"\0"):
    if line:
        changed.add(line.decode())

TEXT_KEYS = {"notes", "title", "blurb", "credits"}

def strings(obj, out, key=None):
    if isinstance(obj, dict):
        for k, v in obj.items():
            strings(v, out, k)
    elif isinstance(obj, list):
        for v in obj:
            strings(v, out, key)
    elif isinstance(obj, str) and key in TEXT_KEYS and len(obj.strip()) >= 4:
        out.add(obj)

found = []
for path in sorted(changed):
    if not path.endswith(".json"):
        continue
    try:
        with open(path, encoding="utf-8") as fh:
            new = json.load(fh)
    except Exception:
        continue   # deleted file
    old_raw = git("show", f"{base}:{path}")
    try:
        old = json.loads(old_raw) if old_raw else None
    except Exception:
        old = None
    new_s, old_s = set(), set()
    strings(new, new_s)
    if old is not None:
        strings(old, old_s)
    for s in sorted(new_s - old_s):
        if s not in found:
            found.append(s)
for s in found:
    print(s)
PY
}

if [ "$DRY_RUN" -eq 1 ]; then
  NEW_STRINGS="$(find_new_strings HEAD)"
  say ""
  say "Dry run: nothing was committed or pushed."
  say "Would commit these files:"
  printf '%s\n' "$CONTENT_CHANGED" | sed 's/^/  /'
  say "Would check these live pages afterwards:"
  printf '%s\n' "$UNIQUE_PAGES" | sed 's/^/  /'
  if [ -n "$NEW_STRINGS" ]; then
    say "Would look for this new text on the live page:"
    printf '%s\n' "$NEW_STRINGS" | sed 's/^/  /'
  else
    say "No new text found in the change, so the live check would only confirm the page loads."
  fi
  exit 0
fi

# ---------------------------------------------------------------- commit
git add -A -- content/ || fail "Could not stage the content files."
NAME_OPT=()
EMAIL_OPT=()
if [ -z "$(git config user.name || true)" ]; then
  NAME_OPT=(-c "user.name=$AUTHOR_NAME")
fi
if [ -z "$(git config user.email || true)" ]; then
  EMAIL_OPT=(-c "user.email=$AUTHOR_EMAIL")
fi
git ${NAME_OPT[@]+"${NAME_OPT[@]}"} ${EMAIL_OPT[@]+"${EMAIL_OPT[@]}"} commit --quiet -m "$MSG" -- content/ \
  || fail "The commit failed. Nothing was pushed."
HASH="$(git rev-parse --short HEAD)"
NEW_STRINGS="$(find_new_strings HEAD^)"
say ""
say "Committed $HASH: $MSG"

# ---------------------------------------------------------------- push
if ! git push --quiet origin main; then
  say ""
  say "The push failed. Your commit $HASH is saved on this Mac but is not on GitHub yet."
  fail "Check the internet connection, then run:  git push origin main"
fi
say "Pushed $HASH to origin/main. Vercel is now building robcazin.com."

# ---------------------------------------------------------------- check the live site
if [ "$NO_VERIFY" -eq 1 ]; then
  exit 0
fi

# Download a page and turn HTML codes like &amp; back into normal characters.
fetch_page() {
  curl -fsSL -H 'Cache-Control: no-cache' "$1?publish_check=$(date +%s)" 2>/dev/null \
    | python3 -c 'import html, sys; sys.stdout.write(html.unescape(sys.stdin.buffer.read().decode("utf-8", "replace")))'
}

# Does the page text (stdin) contain this string?
contains() {
  python3 -c 'import sys; sys.exit(0 if sys.argv[1] in sys.stdin.read() else 1)' "$1"
}

say ""
if [ -n "$NEW_STRINGS" ]; then
  say "Waiting for the live site to show the new text (up to $WAIT_SECONDS seconds)..."
else
  say "The change has no new text to look for (for example a deletion or a reorder)."
  say "Checking that the live pages load..."
fi

START=$(date +%s)
while :; do
  ALL_OK=1
  MISSING=""
  while IFS= read -r p; do
    [ -n "$p" ] || continue
    if ! BODY="$(fetch_page "$p")" || [ -z "$BODY" ]; then
      ALL_OK=0; MISSING="$MISSING\n  $p (did not load)"; continue
    fi
    if [ -n "$NEW_STRINGS" ]; then
      FOUND=0
      while IFS= read -r s; do
        if printf '%s' "$BODY" | contains "$s"; then FOUND=1; break; fi
      done <<< "$NEW_STRINGS"
      if [ "$FOUND" -eq 0 ]; then ALL_OK=0; MISSING="$MISSING\n  $p (new text not there yet)"; fi
    fi
  done <<< "$UNIQUE_PAGES"

  if [ "$ALL_OK" -eq 1 ]; then
    if [ -n "$NEW_STRINGS" ]; then
      say "Success: the live site shows the change."
    else
      say "The live pages load. There was no new text to confirm, so open the page to check the change."
    fi
    printf '%s\n' "$UNIQUE_PAGES" | sed 's/^/  /'
    exit 0
  fi

  NOW=$(date +%s)
  if [ $((NOW - START)) -ge "$WAIT_SECONDS" ]; then
    say "Not live yet, check Vercel. Commit $HASH was pushed, but after $WAIT_SECONDS seconds:"
    printf '%b\n' "$MISSING"
    say "If the Vercel build failed, the old site stays up. Otherwise wait a minute and reload."
    exit 2
  fi
  sleep "$POLL_EVERY"
done
