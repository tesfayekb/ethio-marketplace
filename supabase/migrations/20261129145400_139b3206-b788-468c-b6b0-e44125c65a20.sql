-- e2e-areas: posting, admin-listings, media

-- Cursor bundle C2b, Part F, file 5 of 5 — A STORED PHOTO FILE NEVER OUTLIVES ITS ROW (INC-1167; brief
-- docs/governance/briefs/cursor-bundle-c2b.md STEP 2).
--   1. public.storage_purges (new, born closed, service-only): one row per stored file waiting to be deleted — its bucket, its
--      partition, its key, why it is queued (row_deleted: its photo row went; orphan: no photo row ever named it), the attempts made
--      and the last failure's code (at most 120 characters). UNIQUE (bucket, key): a file is queued once. The bucket and the partition
--      carry their column defaults (the one bucket and the one partition the storage adapter names today), so no function body writes
--      either.
--   2. public.photo_file_refs(paths, storage_path) (new, service-only): the file references of a photo row in objectRefsOf's form
--      (src/server/media/storage.ts): every value of paths that is an object with a non-empty string key, its partition (default when
--      none), then storage_path when it is not one of them.
--   3. public.listing_photo_files_queue() and the AFTER DELETE trigger listing_photos_files_queue on listing_photos (new): one queue
--      row per file reference of the deleted row, ON CONFLICT DO NOTHING; it fires for every delete — the seller's removal, a staff
--      edit (admin_edit_listing_core), a replaced photo, a deleted draft, a cascade from the ad or the account.
--   4. The backfill: every file of the listing-photos bucket older than a day that no photo row references is queued as orphan.
--   5. The job storage-purge: a scheduled_jobs row (kind route, every 300 seconds) and its cron line SELECT public.job_call('storage-purge')
--      on */5 * * * * (C2a's registry; the handler is the job route's, the app side of this lane).
-- Photo rows are written only by the photo route (register_listing_photo and replace_listing_photo are service-only, their keys built
-- by objectKey), so a queued key is never caller-supplied. Proofs on scratch rows under a sentinel rollback.

DO $pre$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.migration_marks WHERE version = '20261129180300') THEN
    RAISE EXCEPTION 'cursor-bundle-c2b file 5: the mark 20261129180300 (cursor-bundle-c2b, file 4) must be applied first';
  END IF;
  IF to_regclass('public.storage_purges') IS NOT NULL OR to_regprocedure('public.photo_file_refs(jsonb,text)') IS NOT NULL
     OR to_regprocedure('public.listing_photo_files_queue()') IS NOT NULL
     OR EXISTS (SELECT 1 FROM public.scheduled_jobs WHERE job = 'storage-purge')
     OR EXISTS (SELECT 1 FROM cron.job WHERE jobname = 'storage-purge') THEN
    RAISE EXCEPTION 'cursor-bundle-c2b file 5: the photo file queue already exists';
  END IF;
  IF to_regclass('public.scheduled_jobs') IS NULL OR to_regclass('storage.objects') IS NULL OR to_regclass('public.listing_photos') IS NULL THEN
    RAISE EXCEPTION 'cursor-bundle-c2b file 5: the job registry, the storage objects or the photo table is missing';
  END IF;
END $pre$;

-- ------------------------------------------------------------ 1. the queue (born closed)
CREATE TABLE public.storage_purges (
  id          uuid        NOT NULL PRIMARY KEY DEFAULT gen_random_uuid(),
  bucket      text        NOT NULL DEFAULT 'listing-photos',
  partition   text        NOT NULL DEFAULT 'default',
  key         text        NOT NULL,
  reason      text        NOT NULL CHECK (reason IN ('row_deleted', 'orphan')),
  attempts    integer     NOT NULL DEFAULT 0 CHECK (attempts >= 0),
  last_error  text        CHECK (last_error IS NULL OR char_length(last_error) <= 120),
  created_at  timestamptz NOT NULL DEFAULT now(),
  updated_at  timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT storage_purges_bucket_key_key UNIQUE (bucket, key)
);
COMMENT ON TABLE public.storage_purges IS
  'Cursor bundle C2b, Part F (INC-1167): the stored files waiting to be deleted. The AFTER DELETE trigger on listing_photos queues a deleted row''s files (row_deleted); the backfill queued the files no row named (orphan); the job storage-purge deletes a bounded batch and removes the rows of the files it deleted. Service-only.';
CREATE INDEX storage_purges_created_at_idx ON public.storage_purges (created_at);
CREATE TRIGGER storage_purges_updated_at BEFORE UPDATE ON public.storage_purges
FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

REVOKE ALL ON public.storage_purges FROM PUBLIC, anon, authenticated;
GRANT ALL ON public.storage_purges TO service_role;
ALTER TABLE public.storage_purges ENABLE ROW LEVEL SECURITY;
CREATE POLICY storage_purges_deny_select ON public.storage_purges FOR SELECT TO anon, authenticated USING (false);
CREATE POLICY storage_purges_deny_insert ON public.storage_purges FOR INSERT TO anon, authenticated WITH CHECK (false);
CREATE POLICY storage_purges_deny_update ON public.storage_purges FOR UPDATE TO anon, authenticated USING (false) WITH CHECK (false);
CREATE POLICY storage_purges_deny_delete ON public.storage_purges FOR DELETE TO anon, authenticated USING (false);

-- ------------------------------------------------------------ 2. a photo row's file references (objectRefsOf's form)
CREATE FUNCTION public.photo_file_refs(p_paths jsonb, p_storage_path text)
RETURNS TABLE (file_partition text, file_key text)
LANGUAGE sql
IMMUTABLE
AS $function$
  WITH from_paths AS (
    SELECT DISTINCT ON (e.v ->> 'key')
           CASE WHEN jsonb_typeof(e.v -> 'partition') = 'string' THEN e.v ->> 'partition' ELSE 'default' END AS file_partition,
           e.v ->> 'key' AS file_key
      FROM jsonb_each(CASE WHEN jsonb_typeof(p_paths) = 'object' THEN p_paths ELSE '{}'::jsonb END) e(k, v)
     WHERE jsonb_typeof(e.v) = 'object' AND jsonb_typeof(e.v -> 'key') = 'string' AND e.v ->> 'key' <> ''
     ORDER BY e.v ->> 'key', e.k
  )
  SELECT f.file_partition, f.file_key FROM from_paths f
  UNION ALL
  SELECT 'default', p_storage_path
   WHERE p_storage_path IS NOT NULL AND p_storage_path <> ''
     AND NOT EXISTS (SELECT 1 FROM from_paths f WHERE f.file_key = p_storage_path)
$function$;
COMMENT ON FUNCTION public.photo_file_refs(jsonb, text) IS
  'Cursor bundle C2b, Part F: the file references of a photo row (paths, storage_path) in objectRefsOf''s form (src/server/media/storage.ts): every value of paths with a non-empty string key and its partition (default when none), then storage_path when it is not one of them. Service-only.';
REVOKE ALL ON FUNCTION public.photo_file_refs(jsonb, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.photo_file_refs(jsonb, text) TO service_role;

-- ------------------------------------------------------------ 3. the trigger: a deleted photo row queues its files
CREATE FUNCTION public.listing_photo_files_queue()
RETURNS trigger
LANGUAGE plpgsql
VOLATILE SECURITY DEFINER
SET search_path = public
AS $function$
BEGIN
  INSERT INTO public.storage_purges (partition, key, reason)
  SELECT r.file_partition, r.file_key, 'row_deleted'
    FROM public.photo_file_refs(OLD.paths, OLD.storage_path) r
  ON CONFLICT (bucket, key) DO NOTHING;
  RETURN NULL;
END $function$;
COMMENT ON FUNCTION public.listing_photo_files_queue() IS
  'Cursor bundle C2b, Part F (INC-1167): the AFTER DELETE trigger function of listing_photos — one storage_purges row per file reference of the deleted row, ON CONFLICT DO NOTHING. A trigger function: no caller.';
REVOKE ALL ON FUNCTION public.listing_photo_files_queue() FROM PUBLIC, anon, authenticated;

CREATE TRIGGER listing_photos_files_queue AFTER DELETE ON public.listing_photos
FOR EACH ROW EXECUTE FUNCTION public.listing_photo_files_queue();

-- ------------------------------------------------------------ 4. the backfill: the files no photo row names, older than a day
INSERT INTO public.storage_purges (bucket, key, reason)
SELECT o.bucket_id, o.name, 'orphan'
  FROM storage.objects o
  LEFT JOIN (SELECT DISTINCT r.file_key
               FROM public.listing_photos p
              CROSS JOIN LATERAL public.photo_file_refs(p.paths, p.storage_path) r) refs ON refs.file_key = o.name
 WHERE o.bucket_id = 'listing-photos'
   AND o.created_at < now() - interval '1 day'
   AND refs.file_key IS NULL
ON CONFLICT (bucket, key) DO NOTHING;

-- ------------------------------------------------------------ 5. the job
INSERT INTO public.scheduled_jobs (job, kind, core, every_seconds) VALUES ('storage-purge', 'route', NULL, 300);
DO $cron$
BEGIN
  IF EXISTS (SELECT 1 FROM cron.job WHERE jobname = 'storage-purge') THEN PERFORM cron.unschedule('storage-purge'); END IF;
  PERFORM cron.schedule('storage-purge', '*/5 * * * *', 'SELECT public.job_call(''storage-purge'')');
END $cron$;

-- ------------------------------------------------------------ PROOFS (scratch rows only, rolled back by the sentinel)
--   (a) the queue: its columns and defaults, closed (no browser grant, RLS, four deny policies), its checks and its unique key.
--   (b) photo_file_refs: a truth table over the shapes objectRefsOf reads (none, empty, wrong types, a duplicate key, a partition
--       that is not a string, storage_path inside and beside the paths).
--   (c) the trigger: a staff edit that removes photos through admin_edit_listing queues exactly the removed photos' files (red on
--       the base, where no trigger exists), a direct delete queues its files, a file already queued is not queued twice and its row
--       is untouched, an ad's deletion cascades into its photos' files, a partition the paths name is kept.
--   (d) the backfill statement, against a scratch bucket: an old unreferenced file is queued as orphan; an old file a photo row
--       names by paths or by storage_path, and a young unreferenced one, are not.
--   (e) the catalog: the trigger (after, delete, each row, enabled), the two functions' flags and grants, the registry row and
--       the cron line with the registry's interval.
DO $proof$
DECLARE
  v_hex     text := replace(gen_random_uuid()::text, '-', '');
  v_tag     text;
  -- 'XZ': a scratch code no market holds, as earlier proofs' (K4: a recorded proof exception)
  v_code    character(2) := 'XZ';
  v_lang    text := public.language_code('base');
  v_a       uuid := gen_random_uuid();
  v_b       uuid := gen_random_uuid();
  v_s       uuid := gen_random_uuid();
  v_sess    uuid := gen_random_uuid();
  v_cs      text;
  v_anc     uuid;
  v_region  uuid;
  v_city    uuid;
  v_cat     uuid;
  v_cur     character(3) := 'XTS';
  v_role    uuid;
  v_live    uuid := gen_random_uuid();
  v_other   uuid := gen_random_uuid();
  v_p1      uuid := gen_random_uuid();
  v_p2      uuid := gen_random_uuid();
  v_p3      uuid := gen_random_uuid();
  v_p4      uuid := gen_random_uuid();
  v_p5      uuid := gen_random_uuid();
  v_p6      uuid := gen_random_uuid();
  v_p7      uuid := gen_random_uuid();
  v_k1o     text;
  v_k1t     text;
  v_k2      text;
  v_k3      text;
  v_k4      text;
  v_k5      text;
  v_bucket  text;
  v_answer  jsonb;
  v_msg     text;
  v_got     text;
  v_want    text;
  v_n       bigint;
BEGIN
  v_tag := 'e2e-mig-c2b5-' || translate(substr(v_hex, 1, 10), '0123456789', 'ghijklmnop');
  v_bucket := 'e2e-mig-c2b5b-' || substr(v_hex, 11, 10);
  v_k1o := v_tag || '/k1/original.webp';
  v_k1t := v_tag || '/k1/thumb.webp';
  v_k2 := v_tag || '/k2.webp';
  v_k3 := v_tag || '/k3/original.webp';
  v_k4 := v_tag || '/k4/original.webp';
  v_k5 := v_tag || '/k5.webp';
  v_cs := json_build_object('sub', v_s::text, 'role', 'authenticated', 'aal', 'aal2', 'session_id', v_sess::text)::text;

  -- (a) the queue
  SELECT string_agg(c.column_name || ':' || c.data_type || ':' || c.is_nullable || ':' || coalesce(c.column_default, ''), ' | ' ORDER BY c.column_name)
    INTO v_got
    FROM information_schema.columns c WHERE c.table_schema = 'public' AND c.table_name = 'storage_purges';
  v_want := 'attempts:integer:NO:0 | bucket:text:NO:''listing-photos''::text | created_at:timestamp with time zone:NO:now() | id:uuid:NO:gen_random_uuid() | '
         || 'key:text:NO: | last_error:text:YES: | partition:text:NO:''default''::text | reason:text:NO: | updated_at:timestamp with time zone:NO:now()';
  IF v_got IS DISTINCT FROM v_want THEN
    RAISE EXCEPTION 'cursor-bundle-c2b file 5 proof (a): the queue''s columns are %', v_got;
  END IF;
  IF has_table_privilege('anon', 'public.storage_purges', 'SELECT') OR has_table_privilege('anon', 'public.storage_purges', 'INSERT')
     OR has_table_privilege('anon', 'public.storage_purges', 'UPDATE') OR has_table_privilege('anon', 'public.storage_purges', 'DELETE')
     OR has_table_privilege('authenticated', 'public.storage_purges', 'SELECT') OR has_table_privilege('authenticated', 'public.storage_purges', 'INSERT')
     OR has_table_privilege('authenticated', 'public.storage_purges', 'UPDATE') OR has_table_privilege('authenticated', 'public.storage_purges', 'DELETE')
     OR NOT has_table_privilege('service_role', 'public.storage_purges', 'SELECT')
     OR NOT has_table_privilege('service_role', 'public.storage_purges', 'INSERT')
     OR NOT has_table_privilege('service_role', 'public.storage_purges', 'UPDATE')
     OR NOT has_table_privilege('service_role', 'public.storage_purges', 'DELETE')
     OR NOT (SELECT relrowsecurity FROM pg_class WHERE oid = 'public.storage_purges'::regclass)
     OR (SELECT string_agg(polname, ',' ORDER BY polname) FROM pg_policy WHERE polrelid = 'public.storage_purges'::regclass)
          IS DISTINCT FROM 'storage_purges_deny_delete,storage_purges_deny_insert,storage_purges_deny_select,storage_purges_deny_update' THEN
    RAISE EXCEPTION 'cursor-bundle-c2b file 5 proof (a): the queue is not closed to the browser roles';
  END IF;
  BEGIN
    INSERT INTO public.storage_purges (bucket, key, reason) VALUES (v_bucket, v_tag || '/bad', 'other');
    RAISE EXCEPTION 'cursor-bundle-c2b file 5 proof (a): a bad reason was accepted';
  EXCEPTION WHEN check_violation THEN NULL;
  END;
  BEGIN
    INSERT INTO public.storage_purges (bucket, key, reason, attempts) VALUES (v_bucket, v_tag || '/bad', 'orphan', -1);
    RAISE EXCEPTION 'cursor-bundle-c2b file 5 proof (a): a negative attempt count was accepted';
  EXCEPTION WHEN check_violation THEN NULL;
  END;
  BEGIN
    INSERT INTO public.storage_purges (bucket, key, reason, last_error) VALUES (v_bucket, v_tag || '/bad', 'orphan', repeat('x', 121));
    RAISE EXCEPTION 'cursor-bundle-c2b file 5 proof (a): a last_error over 120 characters was accepted';
  EXCEPTION WHEN check_violation THEN NULL;
  END;
  INSERT INTO public.storage_purges (bucket, key, reason, last_error) VALUES (v_bucket, v_tag || '/ok', 'orphan', repeat('x', 120));
  BEGIN
    INSERT INTO public.storage_purges (bucket, key, reason) VALUES (v_bucket, v_tag || '/ok', 'row_deleted');
    RAISE EXCEPTION 'cursor-bundle-c2b file 5 proof (a): the same file was queued twice';
  EXCEPTION WHEN unique_violation THEN NULL;
  END;
  DELETE FROM public.storage_purges WHERE bucket = v_bucket;

  -- (b) photo_file_refs: the truth table
  FOR v_got, v_want IN
    SELECT t.label, t.want FROM (VALUES
      ('both null', ''),
      ('empty paths, empty path', ''),
      ('array paths, a path', 'default/x'),
      ('string paths', ''),
      ('a duplicate key, the path among them',
         'default/k1,p1/k2'),
      ('wrong types', 'default/k3'),
      ('the path beside the paths', 'default/k1,default/k9')
    ) AS t(label, want)
  LOOP
    v_msg := (SELECT coalesce(string_agg(r.file_partition || '/' || r.file_key, ',' ORDER BY r.file_key), '') FROM public.photo_file_refs(
      CASE v_got
        WHEN 'both null' THEN NULL
        WHEN 'empty paths, empty path' THEN '{}'::jsonb
        WHEN 'array paths, a path' THEN '[1,2]'::jsonb
        WHEN 'string paths' THEN '"text"'::jsonb
        WHEN 'a duplicate key, the path among them' THEN '{"a":{"key":"k1"},"c":{"key":"k1"},"b":{"key":"k2","partition":"p1"}}'::jsonb
        WHEN 'wrong types' THEN '{"a":{"key":5},"b":{"key":""},"c":"s","d":null,"e":{"key":"k3","partition":7}}'::jsonb
        ELSE '{"a":{"key":"k1"}}'::jsonb END,
      CASE v_got
        WHEN 'both null' THEN NULL
        WHEN 'empty paths, empty path' THEN ''
        WHEN 'array paths, a path' THEN 'x'
        WHEN 'string paths' THEN NULL
        WHEN 'a duplicate key, the path among them' THEN 'k1'
        WHEN 'wrong types' THEN NULL
        ELSE 'k9' END) r);
    IF v_msg IS DISTINCT FROM v_want THEN
      RAISE EXCEPTION 'cursor-bundle-c2b file 5 proof (b): photo_file_refs for "%" gave "%", not "%"', v_got, v_msg, v_want;
    END IF;
  END LOOP;

  BEGIN
    PERFORM set_config('request.jwt.claims', '{}', true);
    IF EXISTS (SELECT 1 FROM public.countries WHERE code = v_code) THEN
      RAISE EXCEPTION 'cursor-bundle-c2b file 5 proof: the scratch code % already exists', v_code;
    END IF;
    INSERT INTO public.countries (code, name_en, is_active) VALUES (v_code, v_tag, true);
    SELECT a.id INTO v_anc FROM public.locations a WHERE a.country_code = v_code AND a.level = 'country' AND a.name_en = v_tag
       AND a.name_en LIKE 'e2e-mig-%';
    IF v_anc IS NULL THEN RAISE EXCEPTION 'cursor-bundle-c2b file 5 proof: the scratch market has no anchor'; END IF;
    UPDATE public.locations SET is_active = true WHERE id = v_anc AND name_en = v_tag AND name_en LIKE 'e2e-mig-%';
    INSERT INTO public.locations (level, country_code, name_en, slug, is_active, parent_id)
    VALUES ('region', v_code, v_tag || ' region', v_tag || '-r', true, v_anc) RETURNING id INTO v_region;
    INSERT INTO public.locations (level, country_code, name_en, slug, is_active, parent_id, center_lat, center_lng)
    VALUES ('city', v_code, v_tag || ' city', v_tag || '-c', true, v_region, 9.03, 38.74) RETURNING id INTO v_city;
    INSERT INTO auth.users (id, email, raw_user_meta_data, aud, role, created_at, updated_at) VALUES
      (v_a, v_tag || '-a@example.invalid', '{}'::jsonb, 'authenticated', 'authenticated', now(), now()),
      (v_b, v_tag || '-b@example.invalid', '{}'::jsonb, 'authenticated', 'authenticated', now(), now()),
      (v_s, v_tag || '-s@example.invalid', '{}'::jsonb, 'authenticated', 'authenticated', now(), now());
    INSERT INTO public.legal_acceptances (user_id, version_id, language, method)
    SELECT u, v.id, v_lang, 'e2e-mig' FROM public.legal_versions v, unnest(ARRAY[v_a, v_b, v_s]) u
     WHERE v.status = 'published' AND v.effective_at <= now();
    INSERT INTO public.categories (name_en, slug, price_enabled, is_active, allow_listings, display_order)
    VALUES (v_tag || ' leaf', v_tag, true, true, true, 9999) RETURNING id INTO v_cat;
    -- a scratch currency (K4: a recorded proof exception, as earlier proofs' 'XTS'): no real currency is picked
    IF EXISTS (SELECT 1 FROM public.currencies WHERE code = v_cur) THEN
      RAISE EXCEPTION 'cursor-bundle-c2b file 5 proof: the scratch currency % already exists', v_cur;
    END IF;
    INSERT INTO public.currencies (code, name_en, minor_units) VALUES (v_cur, v_tag, 2);
    INSERT INTO public.roles (name, description) VALUES (v_tag || '-staff', v_tag) RETURNING id INTO v_role;
    INSERT INTO public.role_permissions (role_id, permission_id)
    SELECT v_role, p.id FROM public.permissions p JOIN public.resources r ON r.id = p.resource_id
     WHERE (r.name, p.action) IN (('listings', 'enforce'));
    IF (SELECT count(*) FROM public.role_permissions WHERE role_id = v_role) <> 1 THEN
      RAISE EXCEPTION 'cursor-bundle-c2b file 5 proof: the permission listings:enforce is not declared';
    END IF;
    INSERT INTO public.user_roles (user_id, role_id, scope_type) VALUES (v_s, v_role, 'global');
    INSERT INTO auth.mfa_factors (id, user_id, friendly_name, factor_type, status, created_at, updated_at)
    VALUES (gen_random_uuid(), v_s, v_tag || '-f', 'totp', 'verified', now(), now());
    INSERT INTO auth.sessions (id, user_id, created_at, updated_at, aal) VALUES (v_sess, v_s, now(), now(), 'aal2');
    INSERT INTO auth.mfa_amr_claims (id, session_id, created_at, updated_at, authentication_method)
    VALUES (gen_random_uuid(), v_sess, now(), now(), 'totp');

    INSERT INTO public.listings (id, seller_id, category_id, location_id, title, description, home_country_code, status,
                                 published_at, published_first_at, expires_at, price_mode, price_amount, price_currency)
    VALUES (v_live, v_a, v_cat, v_city, v_tag || ' live', 'scratch description of the live ad', v_code, 'active',
            now(), now(), now() + interval '10 days', 'fixed', 100, v_cur),
           (v_other, v_b, v_cat, v_city, v_tag || ' other', 'scratch description of the other ad', v_code, 'active',
            now(), now(), now() + interval '10 days', 'fixed', 100, v_cur);
    INSERT INTO public.listing_locations (listing_id, location_id, position)
    SELECT l, v_city, 1 FROM unnest(ARRAY[v_live, v_other]) l;
    INSERT INTO public.listing_photos (id, listing_id, storage_path, paths, display_order, exif_stripped)
    VALUES (v_p1, v_live, v_k1o, jsonb_build_object('original', jsonb_build_object('key', v_k1o, 'partition', 'default'),
                                                      'thumb', jsonb_build_object('key', v_k1t)), 0, true),
           (v_p2, v_live, v_k2, '{}'::jsonb, 1, true),
           (v_p3, v_live, v_k3, jsonb_build_object('original', jsonb_build_object('key', v_k3, 'partition', 'default')), 2, true),
           (v_p4, v_other, v_k4, jsonb_build_object('original', jsonb_build_object('key', v_k4, 'partition', 'zone')), 0, true),
           (v_p5, v_other, v_k5, '{}'::jsonb, 1, true);
    IF EXISTS (SELECT 1 FROM public.storage_purges WHERE key LIKE v_tag || '%') THEN
      RAISE EXCEPTION 'cursor-bundle-c2b file 5 proof: inserting photo rows queued a file';
    END IF;

    -- (c) a staff edit that removes two photos queues exactly their files
    PERFORM set_config('request.jwt.claims', v_cs, true);
    PERFORM set_config('response.status', '', true);
    v_answer := public.admin_edit_listing(v_live, jsonb_build_object('remove_photos', jsonb_build_array(v_p1, v_p2)), 'photo', NULL);
    PERFORM set_config('request.jwt.claims', '{}', true);
    IF (v_answer ->> 'ok') IS DISTINCT FROM 'true'
       OR EXISTS (SELECT 1 FROM public.listing_photos WHERE id IN (v_p1, v_p2))
       OR NOT EXISTS (SELECT 1 FROM public.listing_photos WHERE id = v_p3) THEN
      RAISE EXCEPTION 'cursor-bundle-c2b file 5 proof (c): the staff edit answered %', v_answer;
    END IF;
    SELECT string_agg(q.key || '=' || q.partition || '/' || q.bucket || '/' || q.reason || '/' || q.attempts || '/' || coalesce(q.last_error, '-'), E'\n' ORDER BY q.key)
      INTO v_got FROM public.storage_purges q WHERE q.key LIKE v_tag || '%';
    v_want := v_k1o || '=default/listing-photos/row_deleted/0/-' || E'\n' || v_k1t || '=default/listing-photos/row_deleted/0/-' || E'\n'
           || v_k2 || '=default/listing-photos/row_deleted/0/-';
    IF v_got IS DISTINCT FROM v_want THEN
      RAISE EXCEPTION 'cursor-bundle-c2b file 5 proof (c): INC-1167: the staff edit removed two photos and the queue holds %', coalesce(v_got, 'nothing');
    END IF;

    -- a direct delete queues its file
    DELETE FROM public.listing_photos WHERE id = v_p3;
    IF (SELECT count(*) FROM public.storage_purges WHERE key LIKE v_tag || '%') <> 4
       OR NOT EXISTS (SELECT 1 FROM public.storage_purges WHERE key = v_k3 AND partition = 'default' AND reason = 'row_deleted') THEN
      RAISE EXCEPTION 'cursor-bundle-c2b file 5 proof (c): a direct delete did not queue its file';
    END IF;

    -- a file already queued is not queued twice, and its row is untouched
    UPDATE public.storage_purges SET attempts = 2, last_error = 'sqlstate_xx' WHERE key = v_k3;
    INSERT INTO public.listing_photos (id, listing_id, storage_path, paths, display_order, exif_stripped)
    VALUES (v_p6, v_live, v_k3, '{}'::jsonb, 5, true);
    DELETE FROM public.listing_photos WHERE id = v_p6;
    IF (SELECT count(*) FROM public.storage_purges WHERE key LIKE v_tag || '%') <> 4
       OR NOT EXISTS (SELECT 1 FROM public.storage_purges WHERE key = v_k3 AND attempts = 2 AND last_error = 'sqlstate_xx') THEN
      RAISE EXCEPTION 'cursor-bundle-c2b file 5 proof (c): a file already queued was queued again or its row changed';
    END IF;

    -- a photo row with nothing to name queues nothing
    INSERT INTO public.listing_photos (id, listing_id, storage_path, paths, display_order, exif_stripped)
    VALUES (v_p7, v_live, '', '{}'::jsonb, 6, true);
    DELETE FROM public.listing_photos WHERE id = v_p7;
    IF (SELECT count(*) FROM public.storage_purges WHERE key LIKE v_tag || '%') <> 4 THEN
      RAISE EXCEPTION 'cursor-bundle-c2b file 5 proof (c): a photo row naming no file queued one';
    END IF;

    -- an ad's deletion cascades into its photos' files, and a partition the paths name is kept
    DELETE FROM public.listings WHERE id = v_other;
    IF EXISTS (SELECT 1 FROM public.listing_photos WHERE listing_id = v_other)
       OR (SELECT count(*) FROM public.storage_purges WHERE key LIKE v_tag || '%') <> 6
       OR NOT EXISTS (SELECT 1 FROM public.storage_purges WHERE key = v_k4 AND partition = 'zone' AND reason = 'row_deleted')
       OR NOT EXISTS (SELECT 1 FROM public.storage_purges WHERE key = v_k5 AND partition = 'default' AND reason = 'row_deleted') THEN
      RAISE EXCEPTION 'cursor-bundle-c2b file 5 proof (c): the cascade from the ad queued % files', (SELECT count(*) FROM public.storage_purges WHERE key LIKE v_tag || '%');
    END IF;

    -- (d) the backfill statement, against a scratch bucket
    INSERT INTO storage.buckets (id, name) VALUES (v_bucket, v_bucket);
    INSERT INTO public.listing_photos (id, listing_id, storage_path, paths, display_order, exif_stripped)
    VALUES (gen_random_uuid(), v_live, v_tag || '/named-by-path.webp', '{}'::jsonb, 10, true),
           (gen_random_uuid(), v_live, v_tag || '/x', jsonb_build_object('original', jsonb_build_object('key', v_tag || '/named-by-paths.webp')), 11, true);
    INSERT INTO storage.objects (bucket_id, name, created_at) VALUES
      (v_bucket, v_tag || '/old-orphan.webp', now() - interval '3 days'),
      (v_bucket, v_tag || '/named-by-path.webp', now() - interval '3 days'),
      (v_bucket, v_tag || '/named-by-paths.webp', now() - interval '3 days'),
      (v_bucket, v_tag || '/young-orphan.webp', now() - interval '1 hour');
    INSERT INTO public.storage_purges (bucket, key, reason)
SELECT o.bucket_id, o.name, 'orphan'
  FROM storage.objects o
  LEFT JOIN (SELECT DISTINCT r.file_key
               FROM public.listing_photos p
              CROSS JOIN LATERAL public.photo_file_refs(p.paths, p.storage_path) r) refs ON refs.file_key = o.name
 WHERE o.bucket_id = v_bucket
   AND o.created_at < now() - interval '1 day'
   AND refs.file_key IS NULL
ON CONFLICT (bucket, key) DO NOTHING;
    SELECT string_agg(q.key || '=' || q.bucket || '/' || q.reason, ',' ORDER BY q.key) INTO v_got FROM public.storage_purges q WHERE q.bucket = v_bucket;
    IF v_got IS DISTINCT FROM v_tag || '/old-orphan.webp=' || v_bucket || '/orphan' THEN
      RAISE EXCEPTION 'cursor-bundle-c2b file 5 proof (d): the backfill queued %', coalesce(v_got, 'nothing');
    END IF;
    -- run again: nothing is queued twice
    INSERT INTO public.storage_purges (bucket, key, reason)
SELECT o.bucket_id, o.name, 'orphan'
  FROM storage.objects o
  LEFT JOIN (SELECT DISTINCT r.file_key
               FROM public.listing_photos p
              CROSS JOIN LATERAL public.photo_file_refs(p.paths, p.storage_path) r) refs ON refs.file_key = o.name
 WHERE o.bucket_id = v_bucket
   AND o.created_at < now() - interval '1 day'
   AND refs.file_key IS NULL
ON CONFLICT (bucket, key) DO NOTHING;
    IF (SELECT count(*) FROM public.storage_purges WHERE bucket = v_bucket) <> 1 THEN
      RAISE EXCEPTION 'cursor-bundle-c2b file 5 proof (d): the backfill queued a file twice';
    END IF;

    -- (e) the catalog
    IF NOT EXISTS (SELECT 1 FROM pg_trigger t WHERE t.tgrelid = 'public.listing_photos'::regclass AND t.tgname = 'listing_photos_files_queue'
                      AND t.tgtype = 9 AND t.tgenabled = 'O' AND t.tgfoid = 'public.listing_photo_files_queue()'::regprocedure AND NOT t.tgisinternal) THEN
      RAISE EXCEPTION 'cursor-bundle-c2b file 5 proof (e): listing_photos has no enabled AFTER DELETE FOR EACH ROW trigger listing_photos_files_queue';
    END IF;
    IF NOT (SELECT p.prosecdef AND p.provolatile = 'v' AND p.proconfig::text = '{search_path=public}' FROM pg_proc p WHERE p.oid = 'public.listing_photo_files_queue()'::regprocedure)
       OR NOT (SELECT NOT p.prosecdef AND p.provolatile = 'i' AND p.proconfig IS NULL AND p.proretset FROM pg_proc p WHERE p.oid = 'public.photo_file_refs(jsonb,text)'::regprocedure)
       OR EXISTS (SELECT 1 FROM pg_proc p, aclexplode(p.proacl) a
                   WHERE p.oid IN ('public.listing_photo_files_queue()'::regprocedure, 'public.photo_file_refs(jsonb,text)'::regprocedure)
                     AND (a.grantee = 0 OR a.grantee = 'anon'::regrole::oid OR a.grantee = 'authenticated'::regrole::oid))
       OR has_function_privilege('anon', 'public.photo_file_refs(jsonb,text)'::regprocedure, 'EXECUTE')
       OR has_function_privilege('authenticated', 'public.photo_file_refs(jsonb,text)'::regprocedure, 'EXECUTE')
       OR has_function_privilege('anon', 'public.listing_photo_files_queue()'::regprocedure, 'EXECUTE')
       OR has_function_privilege('authenticated', 'public.listing_photo_files_queue()'::regprocedure, 'EXECUTE')
       OR NOT has_function_privilege('service_role', 'public.photo_file_refs(jsonb,text)'::regprocedure, 'EXECUTE') THEN
      RAISE EXCEPTION 'cursor-bundle-c2b file 5 proof (e): the flags or grants of the two functions differ';
    END IF;
    IF NOT EXISTS (SELECT 1 FROM public.scheduled_jobs s WHERE s.job = 'storage-purge' AND s.kind = 'route' AND s.core IS NULL AND s.every_seconds = 300)
       OR (SELECT count(*) FROM cron.job j WHERE j.jobname = 'storage-purge' AND j.schedule = '*/5 * * * *'
                                              AND j.command = 'SELECT public.job_call(''storage-purge'')') <> 1 THEN
      RAISE EXCEPTION 'cursor-bundle-c2b file 5 proof (e): the registry row or the cron line of storage-purge differs';
    END IF;

    RAISE EXCEPTION 'c2b-file-5-proof-ok';
  EXCEPTION WHEN raise_exception THEN
    GET STACKED DIAGNOSTICS v_msg = MESSAGE_TEXT;
    IF v_msg <> 'c2b-file-5-proof-ok' THEN RAISE; END IF;
  END;
  PERFORM set_config('request.jwt.claims', '{}', true);
  PERFORM set_config('response.status', '', true);
  IF EXISTS (SELECT 1 FROM public.countries WHERE code = v_code)
     OR EXISTS (SELECT 1 FROM public.storage_purges WHERE key LIKE v_tag || '%' OR bucket = v_bucket)
     OR EXISTS (SELECT 1 FROM storage.buckets WHERE id = v_bucket)
     OR EXISTS (SELECT 1 FROM public.roles WHERE name LIKE v_tag || '%') THEN
    RAISE EXCEPTION 'cursor-bundle-c2b file 5 proof: the rollback left a scratch row';
  END IF;
END
$proof$;

INSERT INTO public.migration_marks (version) VALUES ('20261129180400') ON CONFLICT DO NOTHING;
