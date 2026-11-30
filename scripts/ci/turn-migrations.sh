#!/usr/bin/env bash
# INC-1399 / cursor bundle C4 (D3) — THE MIGRATION FILES A TURN ADDS OR CHANGES, one name per line.
# Usage (from the repository root): bash scripts/ci/turn-migrations.sh <ref>
# <ref> is a commit or a branch; the working tree is compared with its tree, so a shallow checkout
# that fetched only <ref> is enough. A deleted file is not a turn file; nor is a landed file edited in
# place (below). The one definition for CI's
# start step (its production-shaped apply, local-backend-proof.yml) and for scripts/db-proof.sh (its
# --shaped pass, which adds the files not yet committed). An unreadable <ref> is exit 1 with no names:
# the callers refuse on it, they never take it for "no files".
set -euo pipefail
cd "$(dirname "$0")/../.."
if [ "$#" -ne 1 ] || [ -z "$1" ]; then
  echo "usage: bash scripts/ci/turn-migrations.sh <ref>" >&2
  exit 2
fi
git rev-parse --verify -q "$1^{commit}" > /dev/null || {
  echo "turn-migrations: $1 is not a commit here" >&2
  exit 1
}
# INC-1414: a CHANGED file whose version sorts before the newest file of <ref> is a landed file
# corrected in place (a proof's text, DEC-345), never a late apply: applied after its successors it
# would refuse out of order, and it adds no schema. An ADDED file is always a turn file; a changed one
# is a turn file only at or after the base's newest version.
newest=$(git ls-tree --name-only "$1" supabase/migrations/ | sed 's#.*/##' | sort | tail -n 1)
newest=${newest:0:14}
git diff --name-status --diff-filter=AM "$1" -- supabase/migrations | while IFS=$'\t' read -r status path; do
  [ -n "$path" ] || continue
  name=${path##*/}
  if [ "$status" = "A" ] || [[ ! "${name:0:14}" < "$newest" ]]; then printf '%s\n' "$name"; fi
done | sort -u
