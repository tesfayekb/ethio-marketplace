# shellcheck shell=bash
# DEC-343 — THE TEMPORARY BACKEND'S DATABASE STEPS, ONE COPY FOR CI AND db:proof. Sourced (never run) by
# local-backend-proof.yml's "Start backend and apply all migrations" step and by scripts/db-proof.sh,
# after DATABASE_CONTAINER names the stack's database container. Each caller keeps its own order
# (DEC-313: hold → apply → capture on failure → restore → ledger); a function that refuses writes its
# line to $LOCAL_BACKEND_FAILURE and returns 1. Lines for the evidence go to $LOCAL_BACKEND_STATUS.
LOCAL_BACKEND_STATUS="${LOCAL_BACKEND_STATUS:-local-backend-status.txt}"
LOCAL_BACKEND_FAILURE="${LOCAL_BACKEND_FAILURE:-local-backend-failure.txt}"

# The database's own superuser, inside the container; the temporary backend only.
admin_sql() { docker exec "$DATABASE_CONTAINER" psql -U supabase_admin -d postgres -v ON_ERROR_STOP=1 -Atc "$1"; }

# DEC-313 — the database's own superuser changes two reloadable settings for this temporary backend
# only (production and staging are never touched): pg_cron's jobs and autovacuum are held while the
# migrations apply, so nothing else writes or locks.
hold_background_work() {
  local cron_setting cron_version
  cron_setting=$(admin_sql "select count(*) from pg_settings where name = 'cron.launch_active_jobs'")
  cron_version=$(admin_sql "select coalesce((select default_version from pg_available_extensions where name = 'pg_cron'), 'absent')")
  echo "pg_cron: available $cron_version; cron.launch_active_jobs settings: $cron_setting" >> "$LOCAL_BACKEND_STATUS"
  if [ "$cron_setting" != "1" ]; then
    echo "STOP (DEC-313): this pg_cron ($cron_version) has no cron.launch_active_jobs; the jobs cannot be held" >> "$LOCAL_BACKEND_FAILURE"
    return 1
  fi
  admin_sql "alter system set cron.launch_active_jobs = off" > /dev/null
  admin_sql "alter system set autovacuum = off" > /dev/null
  admin_sql "select pg_reload_conf()" > /dev/null
}

# DEC-340 (INC-1051) — the database server's own error record. The CLI prints pgconn's one
# line (and DETAIL when set); HINT, CONTEXT (the PL/pgSQL stack) and STATEMENT reach only the
# server's log, which this image writes to the container's stderr (logging_collector off).
# This function only CAPTURES, raw, into <dir>: CI's evidence step redacts every file
# and scripts/ci/start-failure-excerpt.mjs cuts the one record (the boundary rule lives there).
# Two channels, both labelled in meta.txt: the stream (`docker logs`), and the log file the
# server's live settings name, when it writes one.
# Usage: db_error_capture <dir> <apply-began, UTC, as `docker logs --since` reads it> <container>
db_error_capture() {
  local dir="$1" apply_began="$2" container="$3" settings collector log_dir data_dir newest
  mkdir -p "$dir"
  {
    echo "began=$apply_began"
    echo "container=$container"
  } > "$dir/meta.txt"
  timeout 60 docker logs --since "$apply_began" --tail 20000 "$container" > "$dir/stream.log" 2>&1
  echo "stream=exit $?, $(wc -l < "$dir/stream.log" | tr -d ' ') lines (docker logs --since $apply_began --tail 20000)" >> "$dir/meta.txt"
  settings=$(timeout 30 docker exec "$container" psql -U supabase_admin -d postgres -AtF '|' -c "select current_setting('logging_collector'), current_setting('log_directory'), current_setting('data_directory')" 2>&1)
  if [ $? -ne 0 ]; then
    echo "file=the server did not answer: $(printf '%s' "$settings" | head -c 300 | tr '\n' ' ')" >> "$dir/meta.txt"
    return 0
  fi
  IFS='|' read -r collector log_dir data_dir <<< "$settings"
  case "$log_dir" in /*) ;; *) log_dir="$data_dir/$log_dir" ;; esac
  if [ "$collector" != "on" ]; then
    echo "file=not written (logging_collector $collector; $log_dir)" >> "$dir/meta.txt"
    return 0
  fi
  newest=$(timeout 30 docker exec "$container" sh -c "ls -t '$log_dir'/* 2>/dev/null | head -n 1")
  if [ -z "$newest" ]; then
    echo "file=no log file in $log_dir (collector on)" >> "$dir/meta.txt"
    return 0
  fi
  timeout 60 docker exec "$container" tail -c 4194304 "$newest" > "$dir/file.log" 2>&1
  echo "file=exit $?, $(wc -l < "$dir/file.log" | tr -d ' ') lines ($newest, last 4 MiB)" >> "$dir/meta.txt"
  return 0
}

# DEC-313 — the held settings back to their defaults, and the scheduler running again: "on on 1".
restore_background_work() {
  local restored=""
  admin_sql "alter system reset cron.launch_active_jobs" > /dev/null
  admin_sql "alter system reset autovacuum" > /dev/null
  admin_sql "select pg_reload_conf()" > /dev/null
  for _ in $(seq 1 15); do
    restored=$(admin_sql "select current_setting('cron.launch_active_jobs') || ' ' || current_setting('autovacuum') || ' ' || (select count(*) from pg_stat_activity where backend_type = 'pg_cron launcher' or application_name = 'pg_cron scheduler')")
    [ "$restored" = "on on 1" ] && break
    sleep 1
  done
  echo "Restored (cron.launch_active_jobs, autovacuum, scheduler sessions): $restored" >> "$LOCAL_BACKEND_STATUS"
  if [ "$restored" != "on on 1" ]; then
    echo "restore (DEC-313): expected 'on on 1', read '$restored'" >> "$LOCAL_BACKEND_FAILURE"
    return 1
  fi
}

# DEC-313 — every ledger row named, and every repository migration version (less the skipped one,
# plus the working copy's fixtures) in the local ledger. Writes "applied N/N" or "missing: …" to
# <result-file>. Usage (from the repository root): ledger_check <workdir> <result-file>
ledger_check() {
  local unnamed
  unnamed=$(admin_sql "select count(*) from supabase_migrations.schema_migrations where name is null or name = '' or statements is null")
  if [ "$unnamed" != "0" ]; then
    echo "history (DEC-313): $unnamed ledger rows without a name or statements" >> "$LOCAL_BACKEND_FAILURE"
    return 1
  fi
  python3 - "$1" "$2" "$LOCAL_BACKEND_FAILURE" <<'PY'
import os
import subprocess
import sys
from pathlib import Path
workdir, result_file, failure_file = sys.argv[1], sys.argv[2], sys.argv[3]
def fail(message):
    with open(failure_file, 'a') as out:
        out.write('ledger check: ' + message + '\n')
    raise SystemExit(message)
command = ['docker', 'exec', os.environ['DATABASE_CONTAINER'], 'psql', '-U', 'postgres', '-d', 'postgres', '-Atc', 'select version from supabase_migrations.schema_migrations order by version']
result = subprocess.run(command, capture_output=True, text=True)
if result.returncode != 0:
    fail('docker exec exit ' + str(result.returncode) + ': ' + result.stderr[:300])
applied = set(result.stdout.splitlines())
expected = {p.name.split('_', 1)[0] for p in Path('supabase/migrations').glob('*.sql')} - {'20260922120000'}
expected |= {p.name.split('_', 1)[0] for p in Path(workdir, 'supabase/migrations').glob('*_ci_local_*.sql')}
missing = sorted(expected - applied)
Path(result_file).write_text('applied ' + str(len(expected)) + '/' + str(len(expected)) if not missing else 'missing: ' + ', '.join(missing))
if missing:
    fail('repository migration versions missing from local ledger: ' + ', '.join(missing))
PY
}

# Cursor stage 2 b12, Part B (DEC-627) — A LANE SEED, APPLIED TO THIS TEMPORARY BACKEND ALONE. One SQL file of
# lane-only data (the screening gates the browser tests' end-to-end proofs need open), run by the database's own
# superuser in ONE transaction (ON_ERROR_STOP), after the migrations and the ledger check. The path is the caller's
# argument: the one workflow that applies a seed names it (scripts/conformance/lane-seed.test.ts judges that no
# other file does), and db:proof never calls this function. A refusal writes one line to $LOCAL_BACKEND_FAILURE
# (the seed's name and the server's first 300 characters) and returns 1: the lane's setup fails, never a test.
# Usage (from the repository root): apply_lane_seed <seed-file>
apply_lane_seed() {
  local seed_file="$1" seed_error
  if [ ! -f "$seed_file" ]; then
    echo "lane seed: ${seed_file##*/} is not a file" >> "$LOCAL_BACKEND_FAILURE"
    return 1
  fi
  if ! seed_error=$(docker exec -i "$DATABASE_CONTAINER" psql -U supabase_admin -d postgres -v ON_ERROR_STOP=1 --single-transaction -q -f - < "$seed_file" 2>&1 > /dev/null); then
    echo "lane seed: ${seed_file##*/} refused: ${seed_error:0:300}" >> "$LOCAL_BACKEND_FAILURE"
    return 1
  fi
  echo "lane seed: ${seed_file##*/} applied" >> "$LOCAL_BACKEND_STATUS"
}

# INC-1399 (cursor bundle C3a, Part D) — THE REFERENCE ROWS PRODUCTION HOLDS AND A BARE STACK LACKS.
# A published global terms, privacy and publishing version, and every pause switch set once with its
# `since` and `changed_by` written. Each is planted by the SQL the app's own door writes —
# admin_save_legal_draft's document and draft, admin_publish_legal_version's publishing update and
# audit line, admin_set_pause's update and audit line — as the database's superuser, under a scratch
# staff-shaped account (an e2e-mig address that exists only on this temporary backend). Never a real row;
# nothing here reads production. Called by scripts/db-proof.sh's production-shaped pass, between the
# applies of the files older than the turn's and the turn's own.
plant_reference_rows() {
  local sql counts
  sql=$(cat <<'SQL'
DO $plant$
DECLARE
  v_hex   text := replace(gen_random_uuid()::text, '-', '');
  v_uid   uuid := gen_random_uuid();
  v_kind  text;
  v_doc   uuid;
  v_ver   uuid;
  v_n     integer;
  v_label text;
  v_snap  jsonb;
  v_sw    text;
  v_was   boolean;
BEGIN
  -- The scratch actor: the account insert makes its profile, as for every other scratch caller.
  INSERT INTO auth.users (id, email, raw_user_meta_data, aud, role, created_at, updated_at)
  VALUES (v_uid, 'e2e-mig-shaped-' || substr(v_hex, 1, 10) || '@example.invalid', '{}'::jsonb,
          'authenticated', 'authenticated', now(), now());
  SELECT to_jsonb(s) - 'id' - 'updated_at' - 'updated_by' INTO v_snap FROM public.legal_settings s WHERE s.id;
  FOREACH v_kind IN ARRAY ARRAY['terms', 'privacy', 'publishing'] LOOP
    -- admin_save_legal_draft: the global document of the kind, then its one draft.
    SELECT d.id INTO v_doc FROM public.legal_documents d WHERE d.kind = v_kind AND d.country_code IS NULL;
    IF v_doc IS NULL THEN
      INSERT INTO public.legal_documents (kind, country_code) VALUES (v_kind, NULL) RETURNING id INTO v_doc;
    END IF;
    v_label := 'e2e-mig-shaped-' || substr(v_hex, 1, 10);
    SELECT v.id INTO v_ver FROM public.legal_versions v WHERE v.document_id = v_doc AND v.status = 'draft';
    IF v_ver IS NOT NULL THEN
      UPDATE public.legal_versions
         SET label = v_label, body_en = 'e2e-mig shaped ' || v_kind, body_am = 'e2e-mig shaped ' || v_kind,
             changelog = 'e2e-mig shaped'
       WHERE id = v_ver;
    ELSE
      SELECT coalesce(max(v.version), 0) + 1 INTO v_n FROM public.legal_versions v WHERE v.document_id = v_doc;
      INSERT INTO public.legal_versions (document_id, version, label, body_en, body_am, changelog, created_by)
      VALUES (v_doc, v_n, v_label, 'e2e-mig shaped ' || v_kind, 'e2e-mig shaped ' || v_kind, 'e2e-mig shaped', v_uid)
      RETURNING id INTO v_ver;
    END IF;
    -- admin_publish_legal_version: the publishing update and its audit line (not material: in force at once).
    UPDATE public.legal_versions
       SET status = 'published', material = false, effective_at = now(), published_at = now(),
           published_by = v_uid, settings_snapshot = v_snap
     WHERE id = v_ver;
    INSERT INTO public.audit_log (actor_id, action, entity_type, entity_id, meta)
    VALUES (v_uid, 'legal.published', 'legal_version', v_ver::text,
            jsonb_build_object('document_id', v_doc, 'label', v_label, 'material', false));
    v_doc := NULL;
    v_ver := NULL;
  END LOOP;
  -- admin_set_pause: each switch paused (its update and audit line), then resumed (the same two).
  FOR v_sw IN SELECT s.switch FROM public.pause_switches s ORDER BY s.switch LOOP
    FOREACH v_was IN ARRAY ARRAY[true, false] LOOP
      UPDATE public.pause_switches SET paused = v_was, since = now(), changed_by = v_uid WHERE switch = v_sw;
      INSERT INTO public.audit_log (actor_id, action, entity_type, entity_id, meta)
      VALUES (v_uid, 'pause.set', 'pause', v_sw, jsonb_build_object('new', jsonb_build_object('paused', v_was)));
    END LOOP;
  END LOOP;
END $plant$;
SQL
)
  admin_sql "$sql" > /dev/null || {
    echo "plant (INC-1399): the reference rows could not be planted" >> "$LOCAL_BACKEND_FAILURE"
    return 1
  }
  counts=$(admin_sql "select (select count(*) from public.legal_versions v join public.legal_documents d on d.id = v.document_id where v.status = 'published' and d.country_code is null and d.kind in ('terms', 'privacy', 'publishing')) || ' published global versions, ' || (select count(*) from public.pause_switches where since is not null and changed_by is not null and not paused) || ' switches set'") || {
    echo "plant (INC-1399): the planted rows could not be read back" >> "$LOCAL_BACKEND_FAILURE"
    return 1
  }
  echo "planted (INC-1399): $counts" >> "$LOCAL_BACKEND_STATUS"
}

# DEC-215 / DEC-216 / INC-1393 (cursor bundle C4, D2) — THE ACCEPTANCE CHECK'S LIVE HALF, ONE COPY FOR CI'S
# SMOKE LANE AND db:proof. The live catalogue (every browser-callable function of public: volatility and
# whether its body names legal_acceptance_pending( or legal_certify( — the census, never a hand-count) is
# written to <catalogue-file>, scripts/check-acceptance-doors.ts judges it against
# scripts/acceptance-doors-allowlist.txt, and the three acceptance_guard triggers (listings, listing_photos,
# profiles) must be enabled. A refusal prints the guard's own lines and returns 1.
# Usage (from the repository root): acceptance_doors_check <catalogue-file>
acceptance_doors_check() {
  local guard_count
  docker exec "$DATABASE_CONTAINER" psql -U postgres -d postgres -At -F $'\t' -c "select p.oid::regprocedure::text as fn, p.provolatile, pg_get_functiondef(p.oid) ~ 'legal_acceptance_pending\(|legal_certify\(' as checks from pg_proc p where p.pronamespace = 'public'::regnamespace and p.prokind = 'f' and p.prorettype not in ('trigger'::regtype, 'event_trigger'::regtype) and not exists (select 1 from pg_depend d where d.classid = 'pg_proc'::regclass and d.objid = p.oid and d.deptype = 'e') and has_function_privilege('authenticated', p.oid, 'EXECUTE') order by 1;" > "$1" || return 1
  bun scripts/check-acceptance-doors.ts "$1" || return 1
  guard_count=$(docker exec "$DATABASE_CONTAINER" psql -U postgres -d postgres -Atc "select count(*) from pg_trigger where tgname = 'acceptance_guard' and not tgisinternal and tgenabled = 'O' and tgrelid in ('public.listings'::regclass, 'public.listing_photos'::regclass, 'public.profiles'::regclass)") || return 1
  echo "$guard_count"
  if [ "$guard_count" != 3 ]; then
    echo "::error::the acceptance_guard triggers are not all there (DEC-216)"
    return 1
  fi
}

# DEC-918 (cursor-s5-b contract 5) — the search's quality on this backend's own database, one copy for CI's
# smoke step and db:proof: the frozen ads and searches of scripts/search-quality in one transaction that is
# rolled back, then the marks. Below a mark the runner's FAIL lines are printed and this returns 1.
# Usage (from the repository root): search_quality_check <answers-file>
search_quality_check() {
  bun scripts/search-quality/run.ts --sql > "$1.sql" || return 1
  docker exec -i "$DATABASE_CONTAINER" psql -U postgres -d postgres -X -qAt < "$1.sql" > "$1" || return 1
  bun scripts/search-quality/run.ts --judge "$1"
}
