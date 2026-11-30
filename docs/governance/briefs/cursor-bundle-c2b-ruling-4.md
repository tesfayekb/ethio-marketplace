RULING — cursor-bundle-c2b, stop 3: PP-8 and PP-25 read the deletion queue, not storage; then finish ruling 3's items 4 and 5. Base: cursor/bundle-c2b 82bba1297

**MODEL — Claude Sonnet 5.5, in the same Cursor chat** (or a NEW one that first reads `docs/governance/reports/cursor-bundle-c2b.stop-3.md` and ruling 3). Work on `cursor/bundle-c2b` at 82bba1297.

Save this ruling as `docs/governance/briefs/cursor-bundle-c2b-ruling-4.md` (new) by scripted copy (its sha256 line is in `expected.txt`).

PREVENTION (G70)
- S891 (mine) — ruling 3's owed list and file list were drawn from the two causes CI's run had shown; C2b's own report already said "a replaced photo's old files are no longer deleted by the upload route", and I did not grep `e2e/` for the tests that assert the old deletion. Class: a behaviour change whose report names it, without the census of every browser assertion of the old behaviour (S875's class). Cause, fix, prevention: my pre-send gate now refuses a ruling that leaves an unfinished lane's report claim "no longer …" without an `e2e/` census line for it.

E2E CENSUS: `rg -n "objectExists\(|objectsUnder|purgeListingObjects|storage\.from" e2e/` at 82bba1297 — the deleted-file assertions are PP-8 (photo-pipeline.spec.ts:375) and PP-25 (:1573), both changed here; :359, :416, :433 and :1637 assert files that stay. Your stop report's census of `storage.from(…).list|remove|download` found no other.

DECISIONS
1. Your option 1, made robust to the job. The `storage-purge` job runs every 300 seconds on ethio-staging and on CI's backends, so a file may be queued or already deleted by the time the test reads. PP-8 and PP-25 assert each old file is either queued (`storage_purges`, bucket `listing-photos`, its key, reason `row_deleted`) or gone from storage, and never still stored with no queue row. I read ethio-staging: the trigger's rows carry the key in `keyOf`'s form (`default/<seller>/<listing>/…`, partition `default`). The test removes no queue row: the job deletes the files and the rows.
2. `e2e/photo-pipeline.spec.ts` joins the file list; PP-8 joins the owed ids.
3. UPH-13, UPH-14 and UPH-15 stay. CT-13's change stays, with the two allowlist counts it lowered.

ITEM 1 — THE EDIT, exactly this diff on `e2e/photo-pipeline.spec.ts` (no other line of the file changes):
````diff
diff --git a/e2e/photo-pipeline.spec.ts b/e2e/photo-pipeline.spec.ts
index 87405febc..34eee9553 100644
--- a/e2e/photo-pipeline.spec.ts
+++ b/e2e/photo-pipeline.spec.ts
@@ -83,6 +83,23 @@ function wideJpeg(width: number, height: number): Buffer {
   return Buffer.from(jpeg.encode({ data, width, height }, 85).data);
 }
 
+/**
+ * C2b Part F — a deleted photo row's files are queued in `storage_purges` (reason `row_deleted`, by the
+ * AFTER DELETE trigger) and the `storage-purge` job deletes them every 300 seconds. A file is therefore
+ * either still queued, or already deleted by the job with its queue row; a file still stored with no
+ * queue row would never be deleted. Throws on a failed read.
+ */
+async function queuedOrGone(key: string): Promise<"queued" | "gone" | "stranded"> {
+  const { data, error } = await adminClient()
+    .from("storage_purges")
+    .select("reason")
+    .eq("bucket", "listing-photos")
+    .eq("key", key);
+  if (error) throw new Error(`[e2e] storage_purges read for ${key}: ${error.message}`);
+  if (data.some((row) => row.reason === "row_deleted")) return "queued";
+  return (await objectExists(key)) ? "stranded" : "gone";
+}
+
 /** The tile tests (PP-10) pick a real file from the device, as a seller does. */
 const FIXTURE = join(
   import.meta.dirname ?? new URL(".", import.meta.url).pathname,
@@ -372,7 +389,9 @@ test.describe("PHOTO PIPELINE", () => {
       "PP-8: the row is gone",
     ).toEqual([rows[0]!.id]);
     for (const key of keys) {
-      expect(await objectExists(key), `PP-8: ${key} must be gone from storage`).toBe(false);
+      expect(await queuedOrGone(key), `PP-8: ${key} is queued for deletion or deleted`).not.toBe(
+        "stranded",
+      );
     }
   });
 
@@ -1570,7 +1589,10 @@ test.describe("PHOTO PIPELINE", () => {
     expect(after[1]!.exif_stripped).toBe(true);
     expect(await coverOf(listingId), "PP-25: the cover moved").toBe(first.id);
     for (const key of oldKeys) {
-      expect(await objectExists(key), `PP-25: the old photo's ${key} is still stored`).toBe(false);
+      expect(
+        await queuedOrGone(key),
+        `PP-25: the old photo's ${key} is queued for deletion or deleted`,
+      ).not.toBe("stranded");
     }
 
     // The cover, edited: the new photo is first, and it is the cover.
````
sha256 of the file after the edit: `f2d1898ca013765e708f921d628b5d102899d71b69bc99915184a0f7977d3d2f`.

ITEM 2 — then ruling 3's item 4, whole: `e2e/photo-pipeline.spec.ts` whole and alone, both projects; by id PP-8, PP-12, PP-25, PW-4, SC-21, PR-50, LG-19, DRF-5 and DRF-6 (the legal and categories files already ran whole; re-run them only if a later edit touches them). Paste every count line and the server log's `[ssr-error]` count by path. A red is a STOP with its failure body.

ITEM 3 — ruling 3's item 5: `bun run checks` once on the final tree; the report's addendum (done, files, tests, departures — the three UPH tests, CT-13 and this ruling — CI, limits, Records with INC-1405 and INC-1406 word for word); take #137 out of draft; one push. No migration, no new string, no package change. The files: ruling 3's list plus `e2e/photo-pipeline.spec.ts`, this ruling's file and the report. Anything else is a STOP.

CHECKED (cursor, base 82bba1297, head 82bba1297+edits): `132 test files run, Tests  649 passed (649);covers: cursor/bundle-c2b 82bba1297 with ruling 4's edit (PP-8 and PP-25 read the purge queue through a spec-local queuedOrGone, typecheck, prettier and eslint clean, the spec itself runs only in the browser run the ruling owes)`
