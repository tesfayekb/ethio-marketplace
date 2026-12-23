#!/usr/bin/env bash
# Migration guard: every migration containing CREATE TABLE must also enable RLS,
# create at least one policy, and grant privileges. Includes a self-test against
# a known-bad fixture so a broken guard cannot silently pass.
#
# Definer law (INC-074): re-declaring an existing SECURITY DEFINER function
# requires restating its REVOKE/GRANT lines in the same file (CREATE OR REPLACE
# preserves live grants, but the file must be self-describing).

set -uo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
FIXTURE_DIR="$SCRIPT_DIR/fixtures"
BAD_FIXTURE="$FIXTURE_DIR/bad-migration-example.sql"
MIGRATIONS_DIR="${MIGRATIONS_DIR:-supabase/migrations}"

RLS_ALLOWLIST_FILE="${RLS_ALLOWLIST_FILE:-$SCRIPT_DIR/migration-guard-rls-allowlist.txt}"

rls_closer() {
  # $1 = basename. Prints the cited closer fragment when allowlisted.
  [ -f "$RLS_ALLOWLIST_FILE" ] || return 0
  awk -F'|' -v base="$1" '
    /^[[:space:]]*#/ || /^[[:space:]]*$/ { next }
    { n = $1; gsub(/^[[:space:]]+|[[:space:]]+$/, "", n)
      if (n == base) { c = $3; gsub(/^[[:space:]]+|[[:space:]]+$/, "", c); print c } }
  ' "$RLS_ALLOWLIST_FILE"
}

rls_closer_ok() {
  # $1 = flagged file, $2 = closer fragment, $3 = migrations dir.
  # OK only when the closer file exists and holds CREATE POLICY ... ON <table>
  # for EVERY table the flagged file creates.
  local file="$1" frag="$2" dir="$3" closer tbl
  [ -n "$frag" ] || return 1
  closer=$(find "$dir" -type f -name "*${frag}*.sql" | head -1)
  [ -n "$closer" ] || return 1
  local flat
  flat=$(tr '\n' ' ' < "$closer")
  while IFS= read -r tbl; do
    [ -z "$tbl" ] && continue
    grep -qiE "create[[:space:]]+policy[^;]*[[:space:]]on[[:space:]]+(public\.)?${tbl}([[:space:]]|$)" <<<"$flat" \
      || return 1
  done < <(grep -oiE 'create[[:space:]]+table[[:space:]]+(if[[:space:]]+not[[:space:]]+exists[[:space:]]+)?(public\.)?[a-z0-9_]+' "$file" \
    | sed -E 's/.*[[:space:].]([a-zA-Z0-9_]+)$/\1/' | sort -u)
  return 0
}

# INC-1207: the proof rules read a migration through the one migration reader
# (scripts/conformance/migration-reader.ts, its rules in migration-guards.ts),
# and every caller checks its exit: a reader that does not finish fails the
# guard. The self-tests point MIGRATION_READER at a reader that cannot run.
MIGRATION_READER="${MIGRATION_READER:-$SCRIPT_DIR/conformance/migration-reader.ts}"
NO_READER="$SCRIPT_DIR/conformance/no-such-migration-reader.ts"

table_creates() {
  # DEC-151: one line per CREATE TABLE outside a proof block that creates and
  # drops its tables equally often (at least once) in the namespace e2e_mig_.
  bun "$MIGRATION_READER" --table-creates "$@"
}

table_creates_in() {
  # $1 = migrations dir. The reader's lines for every file holding CREATE TABLE.
  local dir="$1" file files=()
  while IFS= read -r -d '' file; do
    grep -qiE 'create[[:space:]]+table' "$file" && files+=("$file")
  done < <(find "$dir" -type f -name '*.sql' -print0)
  [ "${#files[@]}" -eq 0 ] || table_creates "${files[@]}"
}

check_file() {
  # Returns 0 = OK, 1 = violation. Prints reason on violation. The real scan
  # reads every file once beforehand into TABLE_CREATES_READ.
  local file="$1"
  if ! grep -qiE 'create[[:space:]]+table' "$file"; then
    return 0
  fi
  local outside=""
  if [ -n "${TABLE_CREATES_READ+set}" ]; then
    if [[ $'\n'"$TABLE_CREATES_READ" == *$'\n'"$file:"* ]]; then outside="yes"; fi
  elif ! outside="$(table_creates "$file")"; then
    echo "  - $file (the migration reader did not finish)"
    return 1
  fi
  if [ -z "$outside" ]; then
    echo "Scratch table in a proof block (created and dropped there): $(basename "$file")" >&2
    return 0
  fi
  local missing=()
  grep -qiE 'enable[[:space:]]+row[[:space:]]+level[[:space:]]+security' "$file" \
    || missing+=("ENABLE ROW LEVEL SECURITY")
  # Closer-cited exemption (D37-1): a file whose tables gained their policies
  # in a LATER corrective migration is listed in
  # scripts/migration-guard-rls-allowlist.txt as
  #   <filename> | <reason> | <closer uuid-fragment>
  # and passes the CREATE POLICY rule only if that closer exists and creates a
  # policy ON every table the file creates. RLS and GRANT are still required.
  if ! grep -qiE 'create[[:space:]]+policy' "$file"; then
    local frag
    frag="$(rls_closer "$(basename "$file")")"
    if [ -n "$frag" ] && rls_closer_ok "$file" "$frag" "${RLS_CLOSER_DIR:-$MIGRATIONS_DIR}"; then
      echo "Policies closed later (allowlisted): $(basename "$file") | closed by $frag" >&2
    else
      missing+=("CREATE POLICY")
    fi
  fi
  grep -qiE '(^|[[:space:]])grant[[:space:]]' "$file" \
    || missing+=("GRANT")
  if [ ${#missing[@]} -gt 0 ]; then
    echo "  - $file (missing: ${missing[*]})"
    return 1
  fi
  return 0
}

# --- Self-test ---
if [ ! -f "$BAD_FIXTURE" ]; then
  echo "GUARD SELF-TEST FAILED: fixture $BAD_FIXTURE not found"
  exit 1
fi
if check_file "$BAD_FIXTURE" >/dev/null 2>&1; then
  echo "GUARD SELF-TEST FAILED: bad fixture was not flagged"
  exit 1
fi
echo "Self-test OK: bad fixture correctly flagged."

# Self-test: an allowlist line citing a closer WITHOUT the table's policy fails,
# and one citing a closer WITH it passes.
RLS_TEST_DIR="$(mktemp -d)"
cat > "$RLS_TEST_DIR/29990101000000_aaaa1111.sql" <<'SQL'
CREATE TABLE public.self_test_t (id int);
ALTER TABLE public.self_test_t ENABLE ROW LEVEL SECURITY;
GRANT ALL ON public.self_test_t TO service_role;
SQL
cat > "$RLS_TEST_DIR/29990101000001_bbbb2222.sql" <<'SQL'
CREATE POLICY other_p ON public.some_other_table FOR SELECT USING (false);
SQL
cat > "$RLS_TEST_DIR/29990101000002_cccc3333.sql" <<'SQL'
CREATE POLICY self_test_deny ON public.self_test_t FOR SELECT TO anon USING (false);
SQL
printf '%s\n' '29990101000000_aaaa1111.sql | self-test | bbbb2222' > "$RLS_TEST_DIR/bad.txt"
printf '%s\n' '29990101000000_aaaa1111.sql | self-test | cccc3333' > "$RLS_TEST_DIR/good.txt"
if RLS_ALLOWLIST_FILE="$RLS_TEST_DIR/bad.txt" RLS_CLOSER_DIR="$RLS_TEST_DIR" \
  check_file "$RLS_TEST_DIR/29990101000000_aaaa1111.sql" >/dev/null 2>&1; then
  echo "GUARD SELF-TEST FAILED: allowlist citing a closer without the policy passed"
  rm -rf "$RLS_TEST_DIR"; exit 1
fi
if ! RLS_ALLOWLIST_FILE="$RLS_TEST_DIR/good.txt" RLS_CLOSER_DIR="$RLS_TEST_DIR" \
  check_file "$RLS_TEST_DIR/29990101000000_aaaa1111.sql" >/dev/null 2>&1; then
  echo "GUARD SELF-TEST FAILED: allowlist citing a valid closer was flagged"
  rm -rf "$RLS_TEST_DIR"; exit 1
fi
rm -rf "$RLS_TEST_DIR"
echo "Self-test OK: closer-cited exemption fails without the cited policy, passes with it."

# Self-test (DEC-151): a proof block's scratch table is set aside only when it
# is created AND dropped there and carries the e2e_mig_ namespace.
SCR_DIR="$(mktemp -d)"
SCR_BLOCK=$'DO $proof$\nDECLARE v_t text := \'e2e_mig_st_\' || 1;\nBEGIN\n  EXECUTE format(\'CREATE TABLE public.%I (id int)\', v_t);\n  EXECUTE format(\'DROP TABLE public.%I\', v_t);\nEND $proof$;'
printf '%s\n' "$SCR_BLOCK" > "$SCR_DIR/pass.sql"
printf '%s\n' "${SCR_BLOCK//$'  EXECUTE format(\'DROP TABLE public.%I\', v_t);\n'/}" > "$SCR_DIR/no-drop.sql"
printf '%s\n' "${SCR_BLOCK//e2e_mig_st_/scratch_st_}" > "$SCR_DIR/no-namespace.sql"
printf '%s\nCREATE TABLE public.self_test_top (id int);\n' "$SCR_BLOCK" > "$SCR_DIR/top-level.sql"
if ! check_file "$SCR_DIR/pass.sql" >/dev/null 2>&1; then
  echo "GUARD SELF-TEST FAILED: a proof block's created-and-dropped scratch table was flagged"
  rm -rf "$SCR_DIR"; exit 1
fi
for bad in no-drop no-namespace top-level; do
  if grep -q 'DROP TABLE' "$SCR_DIR/no-drop.sql" || check_file "$SCR_DIR/$bad.sql" >/dev/null 2>&1; then
    echo "GUARD SELF-TEST FAILED: scratch-table case $bad was not flagged"
    rm -rf "$SCR_DIR"; exit 1
  fi
done
if (MIGRATION_READER="$NO_READER"; check_file "$SCR_DIR/pass.sql") >/dev/null 2>&1 \
  || (MIGRATION_READER="$NO_READER"; table_creates_in "$SCR_DIR") >/dev/null 2>&1; then
  echo "GUARD SELF-TEST FAILED: the scratch-table rule passed when its reader did not finish (INC-1207)"
  rm -rf "$SCR_DIR"; exit 1
fi
rm -rf "$SCR_DIR"
if check_file "$BAD_FIXTURE" >/dev/null 2>&1; then
  echo "GUARD SELF-TEST FAILED: bad fixture passed after the scratch-table rule"
  exit 1
fi
echo "Self-test OK: a proof block's scratch table passes only when created, dropped and namespaced there (no drop, no namespace, top-level table all flagged; a reader that does not finish fails)."


# INC-832: a top-level table must be judged even beyond a pipe buffer.
BIG_DIR="$(mktemp -d)"
{
  printf '%s\n' 'CREATE TABLE public.e2e_big_table (id int);' 'GRANT SELECT ON public.e2e_big_table TO authenticated;'
  for ((i = 0; i < 4000; i++)); do
    printf '%s\n' '-- padding line for the pipe-buffer self-test (INC-832)'
  done
} > "$BIG_DIR/big.sql"
if check_file "$BIG_DIR/big.sql" >/dev/null 2>&1; then
  echo "GUARD SELF-TEST FAILED: a large file was not judged (INC-832)"
  rm -rf "$BIG_DIR"; exit 1
fi
rm -rf "$BIG_DIR"
echo "Self-test OK: a large file is judged (INC-832)."

# --- Real scan ---
if [ ! -d "$MIGRATIONS_DIR" ]; then
  echo "No $MIGRATIONS_DIR directory; nothing to scan."
  exit 0
fi

if ! TABLE_CREATES_READ="$(table_creates_in "$MIGRATIONS_DIR")"; then
  echo "Migration guard FAILED: the migration reader did not finish (INC-1207)."
  exit 1
fi
violations=0
offenders=""
while IFS= read -r -d '' file; do
  if ! out=$(check_file "$file"); then
    violations=$((violations + 1))
    offenders+="$out"$'\n'
  fi
done < <(find "$MIGRATIONS_DIR" -type f -name '*.sql' -print0)

if [ "$violations" -gt 0 ]; then
  echo "Migration guard FAILED: $violations file(s) missing RLS/policy/grant:"
  printf '%s' "$offenders"
  exit 1
fi

# --- INC-062-class guard: SECURITY DEFINER functions must be revoked in-file ---
# Every migration defining a function with SECURITY DEFINER must, in the SAME file,
# contain at least one REVOKE naming that function. Grandfathered: only files whose
# timestamp prefix is >= $DEFINER_GUARD_FLOOR are scanned.
DEFINER_GUARD_FLOOR="20260810000000"

check_definer_file() {
  # Returns 0 = OK, 1 = violation. Prints reason on violation.
  local file="$1"
  local fns
  fns=$(awk '
    tolower($0) ~ /create[ \t]+(or[ \t]+replace[ \t]+)?function/ {
      line = $0
      if (match(line, /[Ff][Uu][Nn][Cc][Tt][Ii][Oo][Nn][ \t]+[A-Za-z0-9_."]+/)) {
        name = substr(line, RSTART, RLENGTH)
        sub(/^[Ff][Uu][Nn][Cc][Tt][Ii][Oo][Nn][ \t]+/, "", name)
        gsub(/"/, "", name)
        sub(/^public\./, "", name)
        current = name
      }
      capture = 1
      body = ""
    }
    capture == 1 { body = body " " tolower($0) }
    capture == 1 && body ~ /security[ \t]+definer/ {
      print current; capture = 0; body = ""
    }
    /\$\$;/ { capture = 0; body = "" }
  ' "$file" | sort -u)

  [ -z "$fns" ] && return 0

  local missing=()
  local fn
  while IFS= read -r fn; do
    [ -z "$fn" ] && continue
    if ! grep -iE "revoke[^;]*\b${fn}\b" "$file" >/dev/null 2>&1; then
      missing+=("$fn")
    fi
  done <<< "$fns"

  if [ ${#missing[@]} -gt 0 ]; then
    echo "  - $file (SECURITY DEFINER without in-file REVOKE: ${missing[*]})"
    return 1
  fi
  return 0
}

# --- DEC-022-B allowlist -------------------------------------------------
# scripts/migration-guard-allowlist.txt holds one entry per line:
#   <filename> | <reason> | <closing migration uuid-fragment>
# The authoring tool can split a DEFINER declaration from its REVOKE across two
# files. Such a file is SKIPPED by the definer scan and PRINTED on every run
# citing its closer — nothing is silently skipped.
ALLOWLIST_FILE="${ALLOWLIST_FILE:-$SCRIPT_DIR/migration-guard-allowlist.txt}"

allowlist_entry() {
  # $1 = basename. Prints "reason | closer" when allowlisted; empty otherwise.
  local base="$1"
  [ -f "$ALLOWLIST_FILE" ] || return 0
  awk -F'|' -v base="$base" '
    /^[[:space:]]*#/ { next }
    /^[[:space:]]*$/ { next }
    {
      name = $1
      gsub(/^[[:space:]]+|[[:space:]]+$/, "", name)
      if (name == base) {
        reason = $2; closer = $3
        gsub(/^[[:space:]]+|[[:space:]]+$/, "", reason)
        gsub(/^[[:space:]]+|[[:space:]]+$/, "", closer)
        print reason " | closed by " closer
      }
    }
  ' "$ALLOWLIST_FILE"
}

scan_definer_dir() {
  # $1 = directory. Prints the allowlist block; returns 1 on violations.
  local dir="$1"
  local violations=0 offenders="" skipped="" allowlisted=""
  local file base stamp out entry
  while IFS= read -r -d '' file; do
    base="$(basename "$file")"
    stamp="${base%%_*}"
    entry="$(allowlist_entry "$base")"
    if [ -n "$entry" ]; then
      allowlisted+="  - $base ($entry)"$'\n'
      continue
    fi
    if ! [[ "$stamp" =~ ^[0-9]{14}$ ]] || [[ "$stamp" < "$DEFINER_GUARD_FLOOR" ]]; then
      if grep -qi 'security[[:space:]]\+definer' "$file"; then
        skipped+="  - $base (grandfathered)"$'\n'
      fi
      continue
    fi
    if ! out=$(check_definer_file "$file"); then
      violations=$((violations + 1))
      offenders+="$out"$'\n'
    fi
  done < <(find "$dir" -type f -name '*.sql' -print0)

  if [ -n "$skipped" ]; then
    echo "Definer guard: grandfathered files skipped (pre-$DEFINER_GUARD_FLOOR):"
    printf '%s' "$skipped"
  fi
  if [ -n "$allowlisted" ]; then
    echo "Definer guard: allowlisted files (each cites its closer)"
    printf '%s' "$allowlisted"
  fi
  if [ "$violations" -gt 0 ]; then
    echo "Definer guard FAILED: $violations file(s) define SECURITY DEFINER functions without an in-file REVOKE:"
    printf '%s' "$offenders"
    return 1
  fi
  return 0
}

# Self-test: an embedded bad sample must be flagged.
DEFINER_BAD_SAMPLE="$(mktemp)"
cat > "$DEFINER_BAD_SAMPLE" <<'SQL'
CREATE OR REPLACE FUNCTION public.self_test_definer()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  RETURN NEW;
END;
$$;
SQL
if definer_out=$(check_definer_file "$DEFINER_BAD_SAMPLE"); then
  echo "GUARD SELF-TEST FAILED: definer sample was not flagged"
  rm -f "$DEFINER_BAD_SAMPLE"
  exit 1
fi
echo "Self-test OK: definer-without-revoke sample correctly flagged:"
printf '%s\n' "$definer_out"
rm -f "$DEFINER_BAD_SAMPLE"

# Self-test: an allowlisted file is SKIPPED by the scan AND PRINTED.
ALLOW_TEST_DIR="$(mktemp -d)"
ALLOW_TEST_LIST="$ALLOW_TEST_DIR/allowlist.txt"
cat > "$ALLOW_TEST_DIR/29990101000000_allowlisted-sample.sql" <<'SQL'
CREATE OR REPLACE FUNCTION public.self_test_allowlisted()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  RETURN NEW;
END;
$$;
SQL
cat > "$ALLOW_TEST_LIST" <<'TXT'
# self-test allowlist
29990101000000_allowlisted-sample.sql | self-test: tool split placed the REVOKE in the next file | deadbeef
TXT
allow_out=$(ALLOWLIST_FILE="$ALLOW_TEST_LIST" scan_definer_dir "$ALLOW_TEST_DIR")
allow_rc=$?
if [ "$allow_rc" -ne 0 ]; then
  echo "GUARD SELF-TEST FAILED: allowlisted file was not skipped"
  printf '%s\n' "$allow_out"
  rm -rf "$ALLOW_TEST_DIR"
  exit 1
fi
if ! grep -q 'allowlisted files (each cites its closer)' <<<"$allow_out"; then
  echo "GUARD SELF-TEST FAILED: allowlisted file was skipped but not printed"
  rm -rf "$ALLOW_TEST_DIR"
  exit 1
fi
echo "Self-test OK: allowlisted file skipped and printed:"
printf '%s\n' "$allow_out"
rm -rf "$ALLOW_TEST_DIR"

# --- Born-closed law (bundle 8, Part A4): EVERY function closes itself ---
# A migration at or after $FUNCTION_REVOKE_FLOOR that creates a function —
# definer or caller's rights, trigger functions included — must contain, in the
# SAME file, a REVOKE naming that function AND naming PUBLIC as a grantee
# (a function is born executable through PUBLIC). The DEC-022-B allowlist
# serves this rule as it serves the definer rule.
FUNCTION_REVOKE_FLOOR="20261007143529"

check_function_revoke_file() {
  # Returns 0 = OK, 1 = violation. Prints reason on violation.
  local file="$1"
  local fns
  fns=$(awk '
    tolower($0) ~ /create[ \t]+(or[ \t]+replace[ \t]+)?function/ {
      line = $0
      if (match(line, /[Ff][Uu][Nn][Cc][Tt][Ii][Oo][Nn][ \t]+[A-Za-z0-9_."]+/)) {
        name = substr(line, RSTART, RLENGTH)
        sub(/^[Ff][Uu][Nn][Cc][Tt][Ii][Oo][Nn][ \t]+/, "", name)
        gsub(/"/, "", name)
        sub(/^public\./, "", name)
        print name
      }
    }
  ' "$file" | sort -u)

  [ -z "$fns" ] && return 0

  local flat missing=() fn
  flat=$(tr '\n' ' ' < "$file")
  while IFS= read -r fn; do
    [ -z "$fn" ] && continue
    if ! printf '%s' "$flat" | grep -iE "revoke[^;]*\b${fn}\b[^;]*\bfrom\b[^;]*\bpublic\b([^.]|$)" >/dev/null 2>&1; then
      missing+=("$fn")
    fi
  done <<< "$fns"

  if [ ${#missing[@]} -gt 0 ]; then
    echo "  - $file (function without an in-file REVOKE ... FROM PUBLIC: ${missing[*]})"
    return 1
  fi
  return 0
}

scan_function_revoke_dir() {
  # $1 = directory. Prints the allowlist block; returns 1 on violations.
  local dir="$1"
  local violations=0 offenders="" allowlisted=""
  local file base stamp out entry
  while IFS= read -r -d '' file; do
    base="$(basename "$file")"
    stamp="${base%%_*}"
    if ! [[ "$stamp" =~ ^[0-9]{14}$ ]] || [[ "$stamp" < "$FUNCTION_REVOKE_FLOOR" ]]; then
      continue
    fi
    entry="$(allowlist_entry "$base")"
    if [ -n "$entry" ]; then
      allowlisted+="  - $base ($entry)"$'\n'
      continue
    fi
    if ! out=$(check_function_revoke_file "$file"); then
      violations=$((violations + 1))
      offenders+="$out"$'\n'
    fi
  done < <(find "$dir" -type f -name '*.sql' -print0)

  if [ -n "$allowlisted" ]; then
    echo "Born-closed guard: allowlisted files (each cites its closer)"
    printf '%s' "$allowlisted"
  fi
  if [ "$violations" -gt 0 ]; then
    echo "Born-closed guard FAILED: $violations file(s) create functions without an in-file REVOKE ... FROM PUBLIC:"
    printf '%s' "$offenders"
    return 1
  fi
  echo "Born-closed guard OK (floor $FUNCTION_REVOKE_FLOOR)."
  return 0
}

# Self-test: a new caller's-rights function with no REVOKE must be flagged.
FN_SAMPLE="$(mktemp)"
cat > "$FN_SAMPLE" <<'SQL'
CREATE OR REPLACE FUNCTION public.self_test_invoker(p_text text)
RETURNS text LANGUAGE sql IMMUTABLE SET search_path = public AS $$
  SELECT p_text;
$$;
SQL
if fn_out=$(check_function_revoke_file "$FN_SAMPLE"); then
  echo "GUARD SELF-TEST FAILED: function-without-revoke sample was not flagged"
  rm -f "$FN_SAMPLE"
  exit 1
fi
echo "Self-test OK: function-without-revoke sample correctly flagged:"
printf '%s\n' "$fn_out"

# Self-test: a REVOKE that names the function but not PUBLIC must be flagged.
cat > "$FN_SAMPLE" <<'SQL'
CREATE OR REPLACE FUNCTION public.self_test_invoker(p_text text)
RETURNS text LANGUAGE sql IMMUTABLE SET search_path = public AS $$
  SELECT p_text;
$$;
REVOKE ALL ON FUNCTION public.self_test_invoker(text) FROM anon, authenticated;
SQL
if fn_out=$(check_function_revoke_file "$FN_SAMPLE"); then
  echo "GUARD SELF-TEST FAILED: revoke-without-public sample was not flagged"
  rm -f "$FN_SAMPLE"
  exit 1
fi
echo "Self-test OK: revoke-without-public sample correctly flagged:"
printf '%s\n' "$fn_out"

# Self-test: a function whose REVOKE names it and PUBLIC must pass.
cat > "$FN_SAMPLE" <<'SQL'
CREATE OR REPLACE FUNCTION public.self_test_invoker(p_text text)
RETURNS text LANGUAGE sql IMMUTABLE SET search_path = public AS $$
  SELECT p_text;
$$;
REVOKE ALL ON FUNCTION public.self_test_invoker(text)
  FROM PUBLIC, anon, authenticated;
SQL
if ! fn_out=$(check_function_revoke_file "$FN_SAMPLE"); then
  echo "GUARD SELF-TEST FAILED: closed function sample was flagged"
  printf '%s\n' "$fn_out"
  rm -f "$FN_SAMPLE"
  exit 1
fi
echo "Self-test OK: closed function sample passes."
rm -f "$FN_SAMPLE"



# --- Self-marking law (U1f-3, re-based by INC-094) ---
# The SQL editor (how ethio-staging is applied) writes no tool ledger, so the
# mark IS the ledger there: each migration at or after $MARK_GUARD_FLOOR must
# contain `INSERT INTO public.migration_marks` carrying a 14-digit version.
#
# INC-094 — DECLARED-MARK LAW. The mark can NOT be required to equal the file's
# own filename stamp: the migration tool assigns that stamp when it WRITES the
# file, after the SQL was authored, and tool-managed migration files cannot be
# edited afterwards. Requiring the filename stamp made every landing red and the
# "fix" recursive (each corrective migration inherits the same problem).
# The law is therefore: a migration DECLARES a 14-digit mark, at or after its own
# filename stamp (so marks stay monotonic and no file recycles an older stamp),
# and the tooling reads the DECLARED literal out of the file — see
# scripts/e2e-migration-preflight.ts, which compares declared marks against the
# ledger instead of assuming filename equality.
MARK_GUARD_FLOOR="20260817054246"

check_mark_file() {
  # $1 = file, $2 = filename stamp. Returns 0 = OK, 1 = violation.
  local file="$1" version="$2"
  if ! grep -qiE "insert[[:space:]]+into[[:space:]]+public\.migration_marks" "$file"; then
    echo "  - $file (no INSERT INTO public.migration_marks)"
    return 1
  fi
  local best
  # The statement may be written across several lines (the migration tool
  # formats the SQL it writes and the file cannot be edited afterwards), so the
  # file is flattened to ONE line before the mark literal is read — otherwise a
  # correctly self-marking migration reads as unmarked (M-MAINT-2 Part A).
  best=$(tr '\n' ' ' < "$file" | grep -oE "migration_marks[^;]*'[0-9]{14}'" \
    | grep -oE "'[0-9]{14}'" | tr -d "'" | sort | tail -1)
  if [ -z "$best" ]; then
    echo "  - $file (mark carries no 14-digit version literal)"
    return 1
  fi
  if [[ "$best" < "$version" ]]; then
    echo "  - $file (declared mark '$best' precedes its filename stamp '$version')"
    return 1
  fi
  return 0
}


MARK_BAD_FIXTURE="$FIXTURE_DIR/bad-unmarked-migration-example.sql"
if [ ! -f "$MARK_BAD_FIXTURE" ]; then
  echo "GUARD SELF-TEST FAILED: fixture $MARK_BAD_FIXTURE not found"
  exit 1
fi
if mark_out=$(check_mark_file "$MARK_BAD_FIXTURE" "29990101000000"); then
  echo "GUARD SELF-TEST FAILED: unmarked migration sample was not flagged"
  exit 1
fi
echo "Self-test OK: unmarked-migration sample correctly flagged:"
printf '%s\n' "$mark_out"


if [ "${SELF_TEST:-0}" = "1" ]; then
  echo "SELF_TEST mode: self-tests passed; skipping real scan."
  exit 0
fi

if ! scan_definer_dir "$MIGRATIONS_DIR"; then
  exit 1
fi

if ! scan_function_revoke_dir "$MIGRATIONS_DIR"; then
  exit 1
fi


echo "Definer guard OK."

# MARK ALLOWLIST (same discipline as the definer allowlist): a file that landed
# without its self-mark cannot be edited afterwards (append-only law), so the
# mark is healed by a LATER migration and the file is listed here citing that
# healer. Allowlisted files are SKIPPED and PRINTED — nothing is silently
# skipped.
MARK_ALLOWLIST_FILE="${MARK_ALLOWLIST_FILE:-$SCRIPT_DIR/migration-mark-allowlist.txt}"
mark_allowlist_entry() {
  [ -f "$MARK_ALLOWLIST_FILE" ] || return 1
  local line
  line="$(grep -F "$1 |" "$MARK_ALLOWLIST_FILE" 2>/dev/null | head -n1 || true)"
  [ -n "$line" ] || return 1
  printf '%s' "${line#*| }"
}

mark_violations=0
mark_offenders=""
mark_allowlisted=""
while IFS= read -r -d '' file; do
  base="$(basename "$file")"
  stamp="${base%%_*}"
  if ! [[ "$stamp" =~ ^[0-9]{14}$ ]] || [[ "$stamp" < "$MARK_GUARD_FLOOR" ]]; then
    continue
  fi
  if entry="$(mark_allowlist_entry "$base")"; then
    mark_allowlisted+="  - $base ($entry)"$'\n'
    continue
  fi
  if ! out=$(check_mark_file "$file" "$stamp"); then
    mark_violations=$((mark_violations + 1))
    mark_offenders+="$out"$'\n'
  fi
done < <(find "$MIGRATIONS_DIR" -type f -name '*.sql' -print0)

if [ "$mark_violations" -gt 0 ]; then
  echo "Self-marking guard FAILED: $mark_violations file(s) do not self-mark into public.migration_marks:"
  printf '%s' "$mark_offenders"
  exit 1
fi

if [ -n "$mark_allowlisted" ]; then
  echo "Self-marking guard: allowlisted files (each cites its healer)"
  printf '%s' "$mark_allowlisted"
fi

echo "Self-marking guard OK (floor $MARK_GUARD_FLOOR)."

# Public-surface guard (bundle 3 step 8, INC-397): after M1, a grant of SELECT,
# EXECUTE or ALL to anon, authenticated or PUBLIC must name an object listed in
# scripts/public-surface-allowlist.txt with a reason. Statements are read whole
# (split on ';'), so a grant spread over several lines is still seen.
PUBLIC_SURFACE_FLOOR="${PUBLIC_SURFACE_FLOOR:-20261003215043}"
PUBLIC_SURFACE_ALLOWLIST="${PUBLIC_SURFACE_ALLOWLIST:-$SCRIPT_DIR/public-surface-allowlist.txt}"

# DEC-310: both readers call the one strict roles parser. Validate once before
# command substitutions: a malformed list must not be mistaken for no offenders.
if ! bun "$SCRIPT_DIR/public-surface.ts" --parse "$PUBLIC_SURFACE_ALLOWLIST" > /dev/null; then
  echo "Public-surface guard FAILED: malformed allowlist."
  exit 1
fi

public_surface_offenders() {
  # $1 = file, $2 = the root whose supabase/migrations name the drops (DEC-357).
  bun "$SCRIPT_DIR/public-surface.ts" --migration "$PUBLIC_SURFACE_ALLOWLIST" "$1" "${2:-$PWD}"
}

if [ -z "$(public_surface_offenders "$FIXTURE_DIR/bad-public-grant-example.sql")" ]; then
  echo "Public-surface guard self-test FAILED: the bad fixture passed."
  exit 1
fi
if [ -z "$(public_surface_offenders "$FIXTURE_DIR/bad-public-grant-format-example.sql")" ]; then
  echo "Public-surface guard self-test FAILED: the format-grant loop fixture passed."
  exit 1
fi
# DEC-357: a grant whose object a later file drops is no offender; without the drop it is.
PS_DROP_DIR="$(mktemp -d)"
mkdir -p "$PS_DROP_DIR/supabase/migrations"
cat > "$PS_DROP_DIR/supabase/migrations/29990101000000_grant.sql" <<'SQL'
GRANT EXECUTE ON FUNCTION public.e2e_fixture_dropped_fn(uuid) TO authenticated;
GRANT SELECT ON public.e2e_fixture_dropped_table TO anon;
SQL
ps_kept="$(public_surface_offenders "$PS_DROP_DIR/supabase/migrations/29990101000000_grant.sql" "$PS_DROP_DIR")"
cat > "$PS_DROP_DIR/supabase/migrations/29990101000001_drop.sql" <<'SQL'
DROP FUNCTION public.e2e_fixture_dropped_fn(uuid);
DROP TABLE public.e2e_fixture_dropped_table;
SQL
ps_dropped="$(public_surface_offenders "$PS_DROP_DIR/supabase/migrations/29990101000000_grant.sql" "$PS_DROP_DIR")"
rm -rf "$PS_DROP_DIR"
if ! grep -q 'e2e_fixture_dropped_fn (authenticated)' <<<"$ps_kept" \
  || ! grep -q 'e2e_fixture_dropped_table (anon)' <<<"$ps_kept" \
  || [ -n "$ps_dropped" ]; then
  echo "Public-surface guard self-test FAILED: a grant on a dropped object was judged as live, or the same grant without the drop passed."
  exit 1
fi
echo "Public-surface guard self-test OK (a grant whose object a later file drops is no offender; without the drop it is)."

# INC-1262: the file's own REVOKE after a GRANT closes it; a REVOKE before the GRANT closes nothing.
ps_revoked="$(public_surface_offenders "$FIXTURE_DIR/public-grant-revoked-example.sql")"
PS_ORDER_FILE="$(mktemp)"
cat > "$PS_ORDER_FILE" <<'SQL'
REVOKE EXECUTE ON FUNCTION public.e2e_fixture_closed_fn(uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.e2e_fixture_closed_fn(uuid) TO anon;
SQL
ps_reopened="$(public_surface_offenders "$PS_ORDER_FILE")"
rm -f "$PS_ORDER_FILE"
if [ -n "$ps_revoked" ] || ! grep -q 'e2e_fixture_closed_fn (anon)' <<<"$ps_reopened"; then
  echo "Public-surface guard self-test FAILED: a GRANT then REVOKE was judged open, or a REVOKE then GRANT was judged closed."
  exit 1
fi
echo "Public-surface guard self-test OK (a GRANT then REVOKE in one file is closed; a REVOKE then GRANT is open)."

MIGRATIONS_ROOT="$(cd "$MIGRATIONS_DIR/../.." && pwd)"
surface_offenders=""
while IFS= read -r -d '' file; do
  base="$(basename "$file")"
  stamp="${base%%_*}"
  if ! [[ "$stamp" =~ ^[0-9]{14}$ ]] || [[ "$stamp" < "$PUBLIC_SURFACE_FLOOR" ]]; then
    continue
  fi
  surface_offenders+="$(public_surface_offenders "$file" "$MIGRATIONS_ROOT")"
done < <(find "$MIGRATIONS_DIR" -type f -name '*.sql' -print0)

if [ -n "$surface_offenders" ]; then
  echo "Public-surface guard FAILED: grants to anon/authenticated/PUBLIC on unlisted objects:"
  printf '%s\n' "$surface_offenders"
  exit 1
fi
echo "Public-surface guard OK (floor $PUBLIC_SURFACE_FLOOR)."

# INC-445 — a proof never reads a real row. In a migration at or after
# REAL_ROW_FLOOR, a statement inside a DO $…$ block that SELECTs FROM, or
# UPDATEs/DELETEs … WHERE on, one of the identity/reference tables below is
# refused unless the same statement carries the scratch namespace e2e-mig-.
REAL_ROW_FLOOR="${REAL_ROW_FLOOR:-20261007000000}"

real_row_offenders() {
  # $@ = files. Prints one "<file>: <statement head>" per refused statement.
  # INC-760: the head is trimmed of trailing spaces, as the allowlist fields are,
  # so a statement whose 120-byte cut ends on a space can be allowlisted.
  bun "$MIGRATION_READER" --real-rows "$@"
}

# INC-1040 — nor does it pick a real reference row. In a migration at or after
# REAL_PICK_FLOOR, a statement inside a DO $…$ block that SELECTs FROM
# countries, languages or currencies with ORDER BY … LIMIT 1 is refused unless
# the same statement names a scratch key (e2e-mig- / e2e_mig_). Categories and
# locations stay the rule above's. Same line form, same allowlist.
REAL_PICK_FLOOR="${REAL_PICK_FLOOR:-20261102000000}"

real_pick_offenders() {
  # $@ = files. Prints one "<file>: <statement head>" per refused statement.
  bun "$MIGRATION_READER" --real-picks "$@"
}

real_rows_in() {
  # $1 = migrations dir. Every refused statement of the files at or after each
  # rule's floor, read once per rule; fails when the reader does.
  local dir="$1" file base stamp rows picks row_files=() pick_files=()
  while IFS= read -r -d '' file; do
    base="$(basename "$file")"
    stamp="${base%%_*}"
    if ! [[ "$stamp" =~ ^[0-9]{14}$ ]] || [[ "$stamp" < "$REAL_ROW_FLOOR" ]]; then
      continue
    fi
    row_files+=("$file")
    if ! [[ "$stamp" < "$REAL_PICK_FLOOR" ]]; then
      pick_files+=("$file")
    fi
  done < <(find "$dir" -type f -name '*.sql' -print0)
  rows=""
  picks=""
  if [ "${#row_files[@]}" -gt 0 ]; then
    rows="$(real_row_offenders "${row_files[@]}")" || return 1
  fi
  if [ "${#pick_files[@]}" -gt 0 ]; then
    picks="$(real_pick_offenders "${pick_files[@]}")" || return 1
  fi
  printf '%s\n%s\n' "$rows" "$picks"
}

REAL_ROW_ALLOWLIST_FILE="${REAL_ROW_ALLOWLIST_FILE:-$SCRIPT_DIR/migration-real-row-allowlist.txt}"

real_row_split() {
  # DEC-151. $1 = offender lines, $2 = allowlist. Refused lines go to stdout;
  # allowlisted ones are printed to stderr as "<file> | <head> | <reason>".
  # D1 stop-12 ruling: a line may name the statement as
  # "sha256:<first 16 hex of sha256 of the head, normalized exactly as the
  # guard normalizes it>" in place of the raw head, so a head containing '|'
  # (which the line format cannot hold) can still be allowlisted.
  # Part G (cursor bundle C2a): a third word `whole-tree` judges the allowlist's own lines too
  # (a stale line, a file stamped after the lane's last migration, no reason, an end other than
  # "permanent (landed file)") and prints each problem as a refused line.
  local list="$2" whole=()
  [ "${3:-}" = "whole-tree" ] && whole=(--whole-tree)
  [ -f "$list" ] || list=/dev/null
  printf '%s' "$1" | bun "$MIGRATION_READER" --real-row-split "$list" ${whole[@]+"${whole[@]}"}
}

if [ -z "$(real_row_offenders "$FIXTURE_DIR/bad-real-row-proof-example.sql")" ]; then
  echo "Real-row proof guard self-test FAILED: the bad fixture passed."
  exit 1
fi
RR_DIR="$(mktemp -d)"
cat > "$RR_DIR/29990101000000_rrrr1111.sql" <<'SQL'
DO $proof$
DECLARE v uuid;
BEGIN
  v := gen_random_uuid();
  UPDATE public.attributes SET depends_on = NULL WHERE id = v;
  SELECT id INTO v FROM public.profiles LIMIT 1;
  SELECT id INTO v FROM public.user_roles LIMIT 1 ;
END $proof$;
SQL
printf '%s\n' '29990101000000_rrrr1111.sql | UPDATE public.attributes SET depends_on = NULL WHERE id = v | self-test' > "$RR_DIR/allow.txt"
printf '%s\n' '29990101000000_rrrr1111.sql | SELECT id INTO v FROM public.user_roles LIMIT 1 | self-test (INC-760: a head that ended in a space)' >> "$RR_DIR/allow.txt"
rr_refused="$(real_row_split "$(real_row_offenders "$RR_DIR/29990101000000_rrrr1111.sql")" "$RR_DIR/allow.txt" 2>"$RR_DIR/skipped")"
rr_fixture="$(real_row_split "$(real_row_offenders "$FIXTURE_DIR/bad-real-row-proof-example.sql")" "$RR_DIR/allow.txt" 2>/dev/null)"
if ! grep -q 'UPDATE public.attributes' "$RR_DIR/skipped" \
  || ! grep -q 'FROM public.user_roles' "$RR_DIR/skipped" \
  ||
  grep -q 'FROM public.user_roles' <<<"$rr_refused" \
  ||
  grep -q 'UPDATE public.attributes' <<<"$rr_refused" \
  || ! grep -q 'FROM public.profiles' <<<"$rr_refused" \
  || [ -z "$rr_fixture" ]; then
  echo "Real-row proof guard self-test FAILED: the allowlist skipped the wrong statement."
  rm -rf "$RR_DIR"; exit 1
fi
rm -rf "$RR_DIR"
echo "Real-row proof guard self-test OK (the bad fixture is refused)."
echo "Real-row proof guard self-test OK (an allowlisted statement is skipped and printed; the other statement of its file and the bad fixture are still refused)."

# Self-test (D1 stop-12 ruling): a statement whose head contains '||' cannot be
# named by a raw allowlist line (the line format splits on '|'), so it is named
# by sha256 of its normalized head. Refused without its line, skipped with its
# sha256 line, and a stale sha256 line does not skip it.
RR_SHA_DIR="$(mktemp -d)"
cat > "$RR_SHA_DIR/29990101000000_ssss1111.sql" <<'SQL'
DO $proof$
DECLARE v uuid;
BEGIN
  SELECT id INTO v FROM public.profiles WHERE handle = 'a' || 'b';
END $proof$;
SQL
# sha256 of the normalized head "BEGIN SELECT id INTO v FROM public.profiles WHERE handle = 'a' || 'b'":
printf '%s\n' '29990101000000_ssss1111.sql | sha256:9dacdee4ae630a9d | self-test: delimiter-safe key form' > "$RR_SHA_DIR/allow.txt"
printf '%s\n' '29990101000000_ssss1111.sql | sha256:0000000000000000 | self-test: stale sha256' > "$RR_SHA_DIR/stale.txt"
rr_sha_refused="$(real_row_split "$(real_row_offenders "$RR_SHA_DIR/29990101000000_ssss1111.sql")" /dev/null 2>/dev/null)"
rr_sha_skipped="$(real_row_split "$(real_row_offenders "$RR_SHA_DIR/29990101000000_ssss1111.sql")" "$RR_SHA_DIR/allow.txt" 2>&1 >/dev/null)"
rr_sha_stale="$(real_row_split "$(real_row_offenders "$RR_SHA_DIR/29990101000000_ssss1111.sql")" "$RR_SHA_DIR/stale.txt" 2>/dev/null)"
if ! grep -q "|| 'b'" <<<"$rr_sha_refused" \
  || ! grep -q 'sha256:9dacdee4ae630a9d' <<<"$rr_sha_skipped" \
  || ! grep -q "|| 'b'" <<<"$rr_sha_stale"; then
  echo "Real-row proof guard self-test FAILED: the sha256 key form matched the wrong statement."
  rm -rf "$RR_SHA_DIR"; exit 1
fi
rm -rf "$RR_SHA_DIR"
echo "Real-row proof guard self-test OK (a head containing '||' is refused without its line, skipped by its sha256 line, and a stale sha256 line does not skip it)."

# Self-test (cursor bundle C2a, Part G): the tree's own run judges the allowlist's lines. A
# clean line (a landed file, its reason, the end "permanent (landed file)") passes; a stale line,
# a file stamped after the lane's last migration, a line with no reason and a line with any
# other end are each refused.
RJ_DIR="$(mktemp -d)"
cat > "$RJ_DIR/20261007000001_jjjj1111.sql" <<'SQL'
DO $proof$
DECLARE v uuid;
BEGIN
  SELECT id INTO v FROM public.profiles LIMIT 1;
END $proof$;
SQL
cp "$RJ_DIR/20261007000001_jjjj1111.sql" "$RJ_DIR/29990101000000_jjjj2222.sql"
rj_found="$(real_row_offenders "$RJ_DIR/20261007000001_jjjj1111.sql" "$RJ_DIR/29990101000000_jjjj2222.sql")"
rj_head='BEGIN SELECT id INTO v FROM public.profiles LIMIT 1'
rj_judge() {
  printf '%s\n' "$1" > "$RJ_DIR/allow.txt"
  real_row_split "$rj_found" "$RJ_DIR/allow.txt" whole-tree 2>/dev/null
}
rj_clean="$(rj_judge "20261007000001_jjjj1111.sql | $rj_head | a landed proof | permanent (landed file)")"
rj_stale="$(rj_judge "20261007000001_jjjj1111.sql | $rj_head | a landed proof | permanent (landed file)"$'\n'"20261007000001_jjjj1111.sql | SELECT 1 FROM public.profiles | gone | permanent (landed file)")"
rj_new="$(rj_judge "29990101000000_jjjj2222.sql | $rj_head | a new file | permanent (landed file)")"
rj_noreason="$(rj_judge "20261007000001_jjjj1111.sql | $rj_head |")"
rj_end="$(rj_judge "20261007000001_jjjj1111.sql | $rj_head | a landed proof | 2026-12-31")"
rm -rf "$RJ_DIR"
if grep -q 'allowlist line' <<<"$rj_clean" \
  || ! grep -q '(stale)' <<<"$rj_stale" \
  || ! grep -q 'a new file takes no line' <<<"$rj_new" \
  || ! grep -q 'no reason' <<<"$rj_noreason" \
  || ! grep -q 'its end is not' <<<"$rj_end"; then
  echo "Real-row proof guard self-test FAILED: the allowlist's own lines were not judged."
  exit 1
fi
echo "Real-row proof guard self-test OK (a stale line, a new file's line, a line with no reason and a line with another end are each refused)."

# Self-test (INC-1040): the reference pick is refused in the fixture; the same
# pick naming a scratch key passes; a pick with no ORDER BY … LIMIT 1 is not this
# rule's.
pick_fixture="$(real_pick_offenders "$FIXTURE_DIR/bad-real-pick-proof-example.sql")"
RP_DIR="$(mktemp -d)"
cat > "$RP_DIR/29990101000000_pppp1111.sql" <<'SQL'
DO $proof$
DECLARE v text;
BEGIN
  SELECT code INTO v FROM public.languages WHERE code LIKE 'e2e_mig_%' ORDER BY code LIMIT 1;
  SELECT code INTO v FROM public.countries WHERE code = 'XZ';
END $proof$;
SQL
pick_scratch="$(real_pick_offenders "$RP_DIR/29990101000000_pppp1111.sql")"
rm -rf "$RP_DIR"
if ! grep -q 'FROM public.languages ORDER BY code LIMIT 1' <<<"$pick_fixture" || [ -n "$pick_scratch" ]; then
  echo "Real-row proof guard self-test FAILED: the reference-pick rule refused the wrong statement."
  exit 1
fi
echo "Real-row proof guard self-test OK (a reference pick is refused; a scratch-keyed pick and a pick without ORDER BY … LIMIT 1 pass)."

# Self-test (INC-1207): a reader that does not finish fails each step of the
# scan — the rows, the picks and the allowlist's split. The planted reader
# fails only the mode it is told to, so each step's own check is proven.
RF_DIR="$(mktemp -d)"
printf '%s\n' 'process.exit(process.argv[2] === process.env.FAIL_MODE ? 1 : 0);' > "$RF_DIR/reader.ts"
mkdir "$RF_DIR/migrations"
printf '%s\n' 'SELECT 1;' > "$RF_DIR/migrations/29990101000000_rfrf1111.sql"
rf_passed=""
for mode in --real-rows --real-picks; do
  if (MIGRATION_READER="$RF_DIR/reader.ts" FAIL_MODE="$mode" real_rows_in "$RF_DIR/migrations") >/dev/null 2>&1; then
    rf_passed+=" $mode"
  fi
done
if ! (MIGRATION_READER="$RF_DIR/reader.ts" FAIL_MODE=none real_rows_in "$RF_DIR/migrations") >/dev/null 2>&1; then
  rf_passed+=" (the planted reader failed every mode)"
fi
if (MIGRATION_READER="$NO_READER"; real_row_split "x.sql: SELECT 1" /dev/null) >/dev/null 2>&1; then
  rf_passed+=" --real-row-split"
fi
rm -rf "$RF_DIR"
if [ -n "$rf_passed" ]; then
  echo "Real-row proof guard self-test FAILED: the guard passed when its reader did not finish:$rf_passed"
  exit 1
fi
echo "Real-row proof guard self-test OK (a reader that does not finish fails the rows, the picks and the split)."

if ! real_row_found="$(real_rows_in "$MIGRATIONS_DIR")" \
  || ! real_row_skipped="$(real_row_split "$real_row_found" "$REAL_ROW_ALLOWLIST_FILE" whole-tree 2>&1 >/dev/null)" \
  || ! real_row_found="$(real_row_split "$real_row_found" "$REAL_ROW_ALLOWLIST_FILE" whole-tree 2>/dev/null)"; then
  echo "Real-row proof guard FAILED: the migration reader did not finish (INC-1207)."
  exit 1
fi
if [ -n "$real_row_skipped" ]; then
  echo "Real-row proof guard: allowlisted statements (each cites its reason)"
  printf '%s\n' "$real_row_skipped"
fi
if [ -n "$real_row_found" ]; then
  echo "Real-row proof guard FAILED: a proof reads a real row (use an e2e-mig- scratch row):"
  printf '%s\n' "$real_row_found"
  exit 1
fi
echo "Real-row proof guard OK (floor $REAL_ROW_FLOOR)."

# INC-1089 — a proof's verdict never depends on how its file is carried. The
# paste path turns every line break into CRLF, so a string literal written
# across a line break holds a chr(13) the stripped live body does not. In a
# migration at or after SPANNING_LITERAL_FLOOR, no string literal spans a line
# break (scripts/conformance/migration-reader.ts spanningLiterals).
SPANNING_LITERAL_FLOOR="${SPANNING_LITERAL_FLOOR:-20261109000000}"

spanning_literals() {
  bun "$MIGRATION_READER" --spanning "$@"
}

spanning_literals_in() {
  # $1 = migrations dir. The reader's lines for the files at or after the floor.
  local dir="$1" file base stamp files=()
  while IFS= read -r -d '' file; do
    base="$(basename "$file")"
    stamp="${base%%_*}"
    if ! [[ "$stamp" =~ ^[0-9]{14}$ ]] || [[ "$stamp" < "$SPANNING_LITERAL_FLOOR" ]]; then
      continue
    fi
    files+=("$file")
  done < <(find "$dir" -type f -name '*.sql' -print0)
  [ "${#files[@]}" -eq 0 ] || spanning_literals "${files[@]}"
}

if [ -z "$(spanning_literals "$FIXTURE_DIR/bad-spanning-literal-example.sql")" ]; then
  echo "Spanning-literal guard self-test FAILED: the bad fixture passed."
  exit 1
fi
if [ -n "$(spanning_literals "$FIXTURE_DIR/good-spanning-literal-example.sql")" ]; then
  echo "Spanning-literal guard self-test FAILED: the good fixture was refused."
  exit 1
fi
SL_DIR="$(mktemp -d)"
cp "$FIXTURE_DIR/good-spanning-literal-example.sql" "$SL_DIR/29990101000000_slsl1111.sql"
if (MIGRATION_READER="$NO_READER"; spanning_literals_in "$SL_DIR") >/dev/null 2>&1; then
  echo "Spanning-literal guard self-test FAILED: the guard passed when its reader did not finish (INC-1207)."
  rm -rf "$SL_DIR"; exit 1
fi
rm -rf "$SL_DIR"
echo "Spanning-literal guard self-test OK (the bad fixture is refused, the good one passes, a reader that does not finish fails)."

if ! spanning_found="$(spanning_literals_in "$MIGRATIONS_DIR")"; then
  echo "Spanning-literal guard FAILED: the migration reader did not finish (INC-1207)."
  exit 1
fi
if [ -n "$spanning_found" ]; then
  echo "Spanning-literal guard FAILED:"
  printf '%s\n' "$spanning_found"
  exit 1
fi
echo "Spanning-literal guard OK (floor $SPANNING_LITERAL_FLOOR)."

# INC-1089, rule 30's carrier law — a proof's verdict never depends on how its
# file is carried. The paste path carries a file with CRLF line ends, so a body
# read as md5(p.prosrc) and compared with a literal is not the body the file
# wrote, and a correct apply is refused. In a migration at or after
# RAW_MD5_FLOOR, an md5(...) compared with a 32-hex-digit literal reads
# md5(replace(<the body>, chr(13), '')) (scripts/conformance/migration-reader.ts
# rawBodyMd5s). Files below the floor are judged by their result.
RAW_MD5_FLOOR="${RAW_MD5_FLOOR:-20261205090000}"

raw_md5() {
  bun "$MIGRATION_READER" --raw-md5 "$@"
}

raw_md5_in() {
  # $1 = migrations dir. The reader's lines for the files at or after the floor.
  local dir="$1" file base stamp files=()
  while IFS= read -r -d '' file; do
    base="$(basename "$file")"
    stamp="${base%%_*}"
    if ! [[ "$stamp" =~ ^[0-9]{14}$ ]] || [[ "$stamp" < "$RAW_MD5_FLOOR" ]]; then
      continue
    fi
    files+=("$file")
  done < <(find "$dir" -type f -name '*.sql' -print0)
  [ "${#files[@]}" -eq 0 ] || raw_md5 "${files[@]}"
}

if [ -z "$(raw_md5 "$FIXTURE_DIR/bad-raw-md5-example.sql")" ]; then
  echo "Raw-md5 guard self-test FAILED: the bad fixture passed."
  exit 1
fi
if [ -n "$(raw_md5 "$FIXTURE_DIR/good-raw-md5-example.sql")" ]; then
  echo "Raw-md5 guard self-test FAILED: the good fixture was refused."
  exit 1
fi
RM_DIR="$(mktemp -d)"
cp "$FIXTURE_DIR/good-raw-md5-example.sql" "$RM_DIR/29990101000000_rmrm1111.sql"
if (MIGRATION_READER="$NO_READER"; raw_md5_in "$RM_DIR") >/dev/null 2>&1; then
  echo "Raw-md5 guard self-test FAILED: the guard passed when its reader did not finish (INC-1207)."
  rm -rf "$RM_DIR"; exit 1
fi
rm -rf "$RM_DIR"
echo "Raw-md5 guard self-test OK (the bad fixture is refused, the good one passes, a reader that does not finish fails)."

if ! raw_md5_found="$(raw_md5_in "$MIGRATIONS_DIR")"; then
  echo "Raw-md5 guard FAILED: the migration reader did not finish (INC-1207)."
  exit 1
fi
if [ -n "$raw_md5_found" ]; then
  echo "Raw-md5 guard FAILED:"
  printf '%s\n' "$raw_md5_found"
  exit 1
fi
echo "Raw-md5 guard OK (floor $RAW_MD5_FLOOR)."

# CF-SQLC-1 and CF-SQLC-2 (cursor-s5-c2) — a value of a caller's JSON and a typed
# search each have one reader in SQL. In a migration at or after SQL_CAST_FLOOR (the
# first file of the turn that made them), a function body never casts an `->>` of
# one of its `p_` arguments to a number, a whole number, a boolean or a three-letter
# code itself (json_numeric, json_integer, json_boolean, json_currency answer
# badShape:<field> for a malformed value), and never writes LIKE '%' || p_… (the one
# escaped pattern is public.like_contains). The reader judges the uuid forms (a cast to
# uuid of a key, or of the elements of an array argument; json_uuid and json_uuid_array
# answer them) from its own UUID_CAST_FLOOR, the stamp of the file that made them.
# Files below the floor are judged by their result. A function body only: a proof block
# is no function (scripts/conformance/migration-reader.ts rawJsonCasts, rawSearches).
SQL_CAST_FLOOR="${SQL_CAST_FLOOR:-20261221061500}"

json_casts() {
  bun "$MIGRATION_READER" --json-casts "$@"
}

raw_searches() {
  bun "$MIGRATION_READER" --raw-searches "$@"
}

# CF-SQLC-3 (cursor-s5-a) — no function body calls door_context inside a DECLARE section; judged
# from the first file of the turn that made it (migration-reader.ts declaredDoorContext).
DECLARED_DOOR_FLOOR="${DECLARED_DOOR_FLOOR:-20261222150000}"

declared_doors() {
  bun "$MIGRATION_READER" --declared-doors "$@"
}

sql_readers_in() {
  # $1 = reader function, $2 = migrations dir. The reader's lines for the files at or after the floor.
  local reader="$1" dir="$2" file base stamp files=()
  while IFS= read -r -d '' file; do
    base="$(basename "$file")"
    stamp="${base%%_*}"
    if ! [[ "$stamp" =~ ^[0-9]{14}$ ]] || [[ "$stamp" < "$SQL_CAST_FLOOR" ]]; then
      continue
    fi
    files+=("$file")
  done < <(find "$dir" -type f -name '*.sql' -print0)
  [ "${#files[@]}" -eq 0 ] || "$reader" "${files[@]}"
}

for sqlc in "json_casts:bad-sql-cast-example.sql:good-sql-cast-example.sql:CF-SQLC-1:7" \
  "raw_searches:bad-raw-search-example.sql:good-raw-search-example.sql:CF-SQLC-2:3" \
  "declared_doors:bad-declared-door-example.sql:good-declared-door-example.sql:CF-SQLC-3:2:$DECLARED_DOOR_FLOOR"; do
  IFS=: read -r sqlc_mode sqlc_bad sqlc_good sqlc_law sqlc_count sqlc_floor <<<"$sqlc"
  sqlc_floor="${sqlc_floor:-$SQL_CAST_FLOOR}"
  sqlc_bad_found="$("$sqlc_mode" "$FIXTURE_DIR/$sqlc_bad")"
  sqlc_bad_count="$(printf '%s\n' "$sqlc_bad_found" | wc -l | tr -d ' ')"
  if [ "$sqlc_bad_count" != "$sqlc_count" ]; then
    echo "$sqlc_law guard self-test FAILED: the bad fixture was not refused $sqlc_count times."
    exit 1
  fi
  if [ -n "$("$sqlc_mode" "$FIXTURE_DIR/$sqlc_good")" ]; then
    echo "$sqlc_law guard self-test FAILED: the good fixture was refused."
    exit 1
  fi
  SQLC_DIR="$(mktemp -d)"
  cp "$FIXTURE_DIR/$sqlc_good" "$SQLC_DIR/29990101000000_sqlc1111.sql"
  if (MIGRATION_READER="$NO_READER"; SQL_CAST_FLOOR="$sqlc_floor" sql_readers_in "$sqlc_mode" "$SQLC_DIR") >/dev/null 2>&1; then
    echo "$sqlc_law guard self-test FAILED: the guard passed when its reader did not finish (INC-1207)."
    rm -rf "$SQLC_DIR"; exit 1
  fi
  cp "$FIXTURE_DIR/$sqlc_bad" "$SQLC_DIR/29990101000100_sqlc2222.sql"
  cp "$FIXTURE_DIR/$sqlc_bad" "$SQLC_DIR/20200101000000_sqlc3333.sql"
  sqlc_judged="$(SQL_CAST_FLOOR="$sqlc_floor" sql_readers_in "$sqlc_mode" "$SQLC_DIR")"
  if [ -z "$sqlc_judged" ]; then
    echo "$sqlc_law guard self-test FAILED: a bad file above the floor passed."
    rm -rf "$SQLC_DIR"; exit 1
  fi
  if [[ "$sqlc_judged" == *20200101000000* ]]; then
    echo "$sqlc_law guard self-test FAILED: a file below the floor was judged."
    rm -rf "$SQLC_DIR"; exit 1
  fi
  rm -rf "$SQLC_DIR"
  echo "$sqlc_law guard self-test OK (the bad fixture is refused, the good one passes, a file below the floor is not judged, a reader that does not finish fails)."

  if ! sqlc_found="$(SQL_CAST_FLOOR="$sqlc_floor" sql_readers_in "$sqlc_mode" "$MIGRATIONS_DIR")"; then
    echo "$sqlc_law guard FAILED: the migration reader did not finish (INC-1207)."
    exit 1
  fi
  if [ -n "$sqlc_found" ]; then
    echo "$sqlc_law guard FAILED:"
    printf '%s\n' "$sqlc_found"
    exit 1
  fi
  echo "$sqlc_law guard OK (floor $sqlc_floor)."
done

# INC-1202 — a proof's verdict never depends on its random draw. A door's content
# rules read the text a proof sends (ten digits read as a phone number), so in a
# migration at or after RANDOM_TEXT_FLOOR no proof sends a random draw's digits
# through a door as a title, a description or a name
# (scripts/conformance/migration-reader.ts randomTexts).
# INC-1414: the floor is the first file the listing-insert judge finds anything in (every file from
# there on was corrected in place under DEC-345; the older files hold no hit).
RANDOM_TEXT_FLOOR="${RANDOM_TEXT_FLOOR:-20261115000000}"

random_texts() {
  bun "$MIGRATION_READER" --random-text "$@"
}

random_texts_in() {
  # $1 = migrations dir. The reader's lines for the files at or after the floor.
  local dir="$1" file base stamp files=()
  while IFS= read -r -d '' file; do
    base="$(basename "$file")"
    stamp="${base%%_*}"
    if ! [[ "$stamp" =~ ^[0-9]{14}$ ]] || [[ "$stamp" < "$RANDOM_TEXT_FLOOR" ]]; then
      continue
    fi
    files+=("$file")
  done < <(find "$dir" -type f -name '*.sql' -print0)
  [ "${#files[@]}" -eq 0 ] || random_texts "${files[@]}"
}

if ! random_text_bad="$(random_texts "$FIXTURE_DIR/bad-random-text-proof-example.sql")" ||
  [ "$(grep -c . <<<"$random_text_bad")" -ne 4 ]; then
  echo "Random-text guard self-test FAILED: the bad fixture's four lines were not all refused."
  exit 1
fi
if ! random_text_good="$(random_texts "$FIXTURE_DIR/good-random-text-proof-example.sql")" ||
  [ -n "$random_text_good" ]; then
  echo "Random-text guard self-test FAILED: the good fixture was refused, or the reader did not finish."
  exit 1
fi
RT_DIR="$(mktemp -d)"
cp "$FIXTURE_DIR/good-random-text-proof-example.sql" "$RT_DIR/29990101000000_rtrt1111.sql"
if (MIGRATION_READER="$NO_READER"; random_texts_in "$RT_DIR") >/dev/null 2>&1; then
  echo "Random-text guard self-test FAILED: the guard passed when its reader did not finish (INC-1207)."
  rm -rf "$RT_DIR"; exit 1
fi
rm -rf "$RT_DIR"
echo "Random-text guard self-test OK (the bad fixture's four lines are refused, the good one passes, a reader that does not finish fails)."

if ! random_text_found="$(random_texts_in "$MIGRATIONS_DIR")"; then
  echo "Random-text guard FAILED: the reader did not finish."
  exit 1
fi
if [ -n "$random_text_found" ]; then
  echo "Random-text guard FAILED:"
  printf '%s\n' "$random_text_found"
  exit 1
fi
echo "Random-text guard OK (floor $RANDOM_TEXT_FLOOR)."

# cursor-stage3-b2 (ruling 1 point 5) — one mark per file, in the order of the file names. The
# staging ledger is the marks themselves (the SQL editor writes no tool ledger): no two files
# declare one mark, and from MARKS_FLOOR no file's mark sorts before the mark of a file whose name
# sorts before its own (scripts/conformance/migration-reader.ts markFindings, which reads each
# file's mark through scripts/lib/migration-mark.ts, the preflight's own reader). The floor is the
# first stamp of the lane that wrote the guard: five files of September and October 2026 predate
# it with their mark before an earlier-named file's, and a landed file is never edited.
MARKS_FLOOR="${MARKS_FLOOR:-20261219010000}"

marks_check() {
  # $@ = the files of the tree. The reader's lines for a shared mark or an order that disagrees.
  bun "$MIGRATION_READER" --marks "$MARKS_FLOOR" "$@"
}

marks_in() {
  # $1 = migrations dir. The reader reads the whole tree: a file is judged against the files before it.
  local dir="$1" file files=()
  while IFS= read -r -d '' file; do
    files+=("$file")
  done < <(find "$dir" -type f -name '*.sql' -print0)
  [ "${#files[@]}" -eq 0 ] || marks_check "${files[@]}"
}

if ! marks_dup="$(marks_in "$FIXTURE_DIR/bad-marks-duplicate-example")" ||
  [ "$(grep -c . <<<"$marks_dup")" -ne 1 ] || ! grep -q "declares the mark" <<<"$marks_dup"; then
  echo "Mark guard self-test FAILED: the two files with one mark were not refused once."
  exit 1
fi
if ! marks_order="$(marks_in "$FIXTURE_DIR/bad-marks-order-example")" ||
  [ "$(grep -c . <<<"$marks_order")" -ne 1 ] || ! grep -q "sorts after" <<<"$marks_order"; then
  echo "Mark guard self-test FAILED: the two files whose names and marks disagree were not refused once."
  exit 1
fi
if ! marks_good="$(marks_in "$FIXTURE_DIR/good-marks-example")" || [ -n "$marks_good" ]; then
  echo "Mark guard self-test FAILED: the good files were refused, or the reader did not finish."
  exit 1
fi
if (MIGRATION_READER="$NO_READER"; marks_in "$FIXTURE_DIR/good-marks-example") >/dev/null 2>&1; then
  echo "Mark guard self-test FAILED: the guard passed when its reader did not finish (INC-1207)."
  exit 1
fi
echo "Mark guard self-test OK (a shared mark and a mark against the names are each refused, ordered files pass, a reader that does not finish fails)."

if ! marks_found="$(marks_in "$MIGRATIONS_DIR")"; then
  echo "Mark guard FAILED: the reader did not finish."
  exit 1
fi
if [ -n "$marks_found" ]; then
  echo "Mark guard FAILED:"
  printf '%s\n' "$marks_found"
  exit 1
fi
echo "Mark guard OK (floor $MARKS_FLOOR)."

# cursor-stage3-b2 (ruling 2 point 3) — a proof never judges an index by the text of an EXPLAIN. A
# plan is the planner's choice on scratch rows and the server's version: a proof that matches its
# text goes red on a plan that is right (and a proof that reads none promises nothing). From
# EXPLAIN_TEXT_FLOOR, the first stamp of the lane that wrote the guard, a migration's proof reads
# the index by its existence in pg_index (scripts/conformance/migration-reader.ts explainTextProofs).
EXPLAIN_TEXT_FLOOR="${EXPLAIN_TEXT_FLOOR:-20261219010000}"

explain_texts() {
  bun "$MIGRATION_READER" --explain-text "$@"
}

explain_texts_in() {
  # $1 = migrations dir. The reader's lines for the files at or after the floor.
  local dir="$1" file base stamp files=()
  while IFS= read -r -d '' file; do
    base="$(basename "$file")"
    stamp="${base%%_*}"
    if ! [[ "$stamp" =~ ^[0-9]{14}$ ]] || [[ "$stamp" < "$EXPLAIN_TEXT_FLOOR" ]]; then
      continue
    fi
    files+=("$file")
  done < <(find "$dir" -type f -name '*.sql' -print0)
  [ "${#files[@]}" -eq 0 ] || explain_texts "${files[@]}"
}

if ! explain_text_bad="$(explain_texts "$FIXTURE_DIR/bad-explain-text-proof-example.sql")" ||
  [ "$(grep -c . <<<"$explain_text_bad")" -ne 1 ]; then
  echo "EXPLAIN-text guard self-test FAILED: the bad fixture's proof was not refused once."
  exit 1
fi
if ! explain_text_good="$(explain_texts "$FIXTURE_DIR/good-explain-text-proof-example.sql")" ||
  [ -n "$explain_text_good" ]; then
  echo "EXPLAIN-text guard self-test FAILED: the good fixture was refused, or the reader did not finish."
  exit 1
fi
ET_DIR="$(mktemp -d)"
cp "$FIXTURE_DIR/good-explain-text-proof-example.sql" "$ET_DIR/29990101000000_etet1111.sql"
if (MIGRATION_READER="$NO_READER"; explain_texts_in "$ET_DIR") >/dev/null 2>&1; then
  echo "EXPLAIN-text guard self-test FAILED: the guard passed when its reader did not finish (INC-1207)."
  rm -rf "$ET_DIR"; exit 1
fi
rm -rf "$ET_DIR"
echo "EXPLAIN-text guard self-test OK (the bad fixture's proof is refused, the good one passes, a reader that does not finish fails)."

if ! explain_text_found="$(explain_texts_in "$MIGRATIONS_DIR")"; then
  echo "EXPLAIN-text guard FAILED: the reader did not finish."
  exit 1
fi
if [ -n "$explain_text_found" ]; then
  echo "EXPLAIN-text guard FAILED:"
  printf '%s\n' "$explain_text_found"
  exit 1
fi
echo "EXPLAIN-text guard OK (floor $EXPLAIN_TEXT_FLOOR)."

echo "Migration guard OK."
