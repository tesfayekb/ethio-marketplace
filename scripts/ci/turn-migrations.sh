#!/usr/bin/env bash
# INC-1399 / cursor bundle C4 (D3) — THE MIGRATION FILES A TURN ADDS OR CHANGES, one name per line.
# Usage (from the repository root): bash scripts/ci/turn-migrations.sh <ref>
# <ref> is a commit or a branch; the working tree is compared with its tree, so a shallow checkout
# that fetched only <ref> is enough. A deleted file is not a turn file. The one definition for CI's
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
git diff --name-only --diff-filter=AM "$1" -- supabase/migrations | sed 's#.*/##' | sort -u
