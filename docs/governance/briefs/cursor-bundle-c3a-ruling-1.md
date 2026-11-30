RULING — cursor-bundle-c3a, stop 1: continue; the guard reads the rule itself, not its words (both allowance lines go); the sweep moves onto the rule in one further file (INC-1408). Base: cursor/bundle-c3a 2c0c39d45

**MODEL — Claude Sonnet 5.5, in the same Cursor chat** (or a NEW one that first reads `docs/governance/reports/cursor-bundle-c3a.stop-1.md` and this ruling). Work on `cursor/bundle-c3a` at 2c0c39d45.

Save this ruling as `docs/governance/briefs/cursor-bundle-c3a-ruling-1.md` (new) by scripted copy (its sha256 line is in `expected.txt`).

THE APPLY. The operator applied your file on ethio-staging at 30 Nov 00:30 New York from the raw link pinned to 2c0c39d45 (a 73 KB file is not carried through my connector). Read back by me: mark `20261130070000` present; the nine bodies' md5 are the new ones (count_listing_share d3feae5b…, count_listing_view 16b602e8…, feed_index_check 083810e9…, feed_index_refresh b70f0e83…, feed_page 85759c34…, my_saved_listings 5f5b0cf0…, report_listing ea80f542…, save_listing fb509af1…, seller_feed_page e08eb59e…); each one's ACL, volatility, SECURITY DEFINER and search_path unchanged from my read before the apply; no scratch row left. `continue`.

PREVENTION (G70)
- "INC-1408 (the supervisor's record) — feed_index_check_sweep still writes the visible-ad rule's sold half in reverse (a sold ad past its window: `l.status = 'sold' AND (l.sold_at IS NULL OR l.sold_at <= (SELECT public.sold_cutoff()))`, read: supabase/migrations/20261019223105_fee22f72-e321-4aa2-9f6a-9c2a066e9e7a.sql:158), and CF-FK-INDEX-3 did not see it: holdsRule asked for the words 'active' and 'sold' and sold_cutoff anywhere in a body (read: scripts/conformance/fk-index.ts:74), so it missed a body without 'active' and flagged two bodies that call the rule beside other status words. Cause: a guard that matches a rule's words, not its shape. Fix: C3a ruling 1 — the sweep calls the rule (item 2); holdsRule takes out the rule's own calls and reads the sold half (item 1). Prevention: item 1's planted cases in CF-FK-INDEX-4."
- S895 (mine) — my C3a task said all nine allowance lines would go without running the guard on the redeclared bodies; your census found two it still flags and the sweep it missed. Cause: a guard's verdict on the turn's output predicted, not run. Fix: this ruling, its CHECKED line from a worktree that holds the guard change and the sweep's draft. Prevention: my pre-send gate runs every conformance census on the ruled worktree (gate/presend.sh, S878) — it did here before this ruling went out.

ITEMS (the operator's word of 30 Nov 00:3x adds item 2 to this lane)
1. THE GUARD (`scripts/conformance/fk-index.ts` with `scripts/conformance/fk-index.test.ts`; your question: yes, this lane). Make exactly this change (it is the diff of my worktree; the files' sha256 after it are below):
````diff
diff --git a/scripts/conformance/fk-index.test.ts b/scripts/conformance/fk-index.test.ts
index 4cfc1c214..e651a812b 100644
--- a/scripts/conformance/fk-index.test.ts
+++ b/scripts/conformance/fk-index.test.ts
@@ -132,6 +132,20 @@ describe("keys, policies and the visible-ad rule (Cursor bundle C2b, Part E)", (
       "status = 'active' OR (status = 'sold' AND sold_at > (SELECT public.sold_cutoff()))";
     expect(holdsRule(rule)).toBe(true);
     expect(holdsRule("status = 'active'")).toBe(false);
+    // C3a ruling 1: the rule's own call is not a writing of the rule, even beside a status named for another purpose;
+    // the rule's reverse (a sold ad past its window) is one.
+    const called = "public.listing_is_public(l.status, l.sold_at, (SELECT public.sold_cutoff()))";
+    expect(
+      holdsRule(
+        `WHERE ${called} AND (SELECT count(*) FROM live WHERE status = 'sold') > 0 AND status = 'active'`,
+      ),
+    ).toBe(false);
+    expect(holdsRule(`WHERE ${called} AND ${rule}`)).toBe(true);
+    expect(
+      holdsRule(
+        "WHERE l.status = 'sold' AND (l.sold_at IS NULL OR l.sold_at <= (SELECT public.sold_cutoff()))",
+      ),
+    ).toBe(true);
     const policy = state(
       `${TABLES} ALTER TABLE public.children ENABLE ROW LEVEL SECURITY; CREATE POLICY p ON public.children FOR SELECT TO anon USING (${rule});`,
     );
diff --git a/scripts/conformance/fk-index.ts b/scripts/conformance/fk-index.ts
index 486de1cba..14ecdd085 100644
--- a/scripts/conformance/fk-index.ts
+++ b/scripts/conformance/fk-index.ts
@@ -70,9 +70,19 @@ export function duplicatePolicies(state: SchemaState): string[] {
     .sort();
 }
 
-/** True when the text writes the visible-ad rule: an active ad, or a sold one after the cut-off. */
+/**
+ * True when the text writes the visible-ad rule (an active ad, or a sold one after the cut-off) or its sold half or
+ * reverse itself: a sold ad judged against its `sold_at` and the cut-off. The rule's own calls,
+ * `listing_is_public(status, sold_at, (SELECT public.sold_cutoff()))`, are taken out first, so a body that calls the rule
+ * and also names a status for another purpose (a count of sold ads, a sold ad's place in an order) is not a writer of the
+ * rule (cursor bundle C3a ruling 1: `feed_index_check` and `seller_feed_page` after Part A).
+ */
 export function holdsRule(text: string): boolean {
-  return /sold_cutoff/i.test(text) && /'active'/.test(text) && /'sold'/.test(text);
+  const own = text.replace(
+    /(?:public\.)?listing_is_public\s*\((?:[^()]|\((?:[^()]|\([^()]*\))*\))*\)/gi,
+    " ",
+  );
+  return /sold_cutoff/i.test(own) && /'sold'/.test(own) && /\bsold_at\b/i.test(own);
 }
 
 /** The arguments of every call of `listing_is_public(` in `text`, split at the top level. */
````
   After it: `scripts/conformance/fk-index.ts` sha256 `bf481d1e00e68f80e295b225b330183c68b632dc2199d6542145ab543a514e3a`; `scripts/conformance/fk-index.test.ts` sha256 `4c10f068d2839c300ed00150e8ff3e70d5066af88c20cc8f7a04a63788892079`. Remove the two lines of `scripts/conformance/fk-index-allowlist.txt` (named by `scripts/conformance/wired.test.ts`, read by CF-FK-INDEX-1) that start `function#feed_index_check |` and `function#seller_feed_page |`; after it the file's sha256 is `c9fbff2b1ac59d318280e98131fce29795824b1c5458e710150841be772a28a4`. With item 2's file in the tree, CF-FK-INDEX-1 passes with no `function#` line left (my worktree: `scripts/conformance/fk-index.test.ts` Tests  5 passed (5)); without it, CF-FK-INDEX-1 names `feed_index_check_sweep` — that is item 2's red, not a stop.
2. THE SWEEP, ONE FURTHER FILE (rule 30; G39's correction at a migration stop rides one further file in the final push; no second stop). `feed_index_check_sweep()` redeclared WHOLE from its last declaration (`supabase/migrations/20261019223105_fee22f72-e321-4aa2-9f6a-9c2a066e9e7a.sql`, its line 141; live md5 `e7d7b2326601a94bb114cd027d47d783` on ethio-prod and ethio-staging, read 30 Nov 00:3x; ACL `{postgres=X/postgres,service_role=X/postgres}`, VOLATILE, SECURITY DEFINER, `SET search_path TO 'public'`), byte for byte but for ONE line: `     WHERE l.status = 'sold' AND (l.sold_at IS NULL OR l.sold_at <= (SELECT public.sold_cutoff()))` becomes `     WHERE l.status = 'sold' AND public.listing_is_public(l.status, l.sold_at, (SELECT public.sold_cutoff())) IS NOT TRUE` (the same rows: for a sold ad the rule answers `sold_at > cut-off`, so IS NOT TRUE keeps both the past window and a NULL `sold_at`). The file's pre-check reads the live md5 above, its post-check the new one (THE CARRIER LAW); its REVOKE/GRANT restated as its last declaration closed it; its mark above `20261130070000` and above the ledger's newest when you commit; one proof block on scratch rows: sold ads inside the window, past it and with a NULL `sold_at`, and an active ad, each with a feed_index row; the set the sweep's statement selects before and after equal (read the statement's set, not the sweep's side effects, or roll back). `bun run db:proof --fresh`; `bash scripts/check-migrations.sh`. Its apply on ethio-staging is mine at your final report; until then CI's staging preflight on the final push may read "STAGING BEHIND" for this file — expected, named here, never re-run to turn it green. The records: INC-1408 FIXED.
3. Then Parts B, C and D as the brief orders (STEP 4), STEP 5's checks, ONE push, the report while CI runs. The report's tests section names item 1's planted cases; its migrations section the second file with its pairing line `apply <fragment> → expect mark <MARK>`; its departures section this ruling.

YOUR TWO OTHER NOTES. The 73 KB single file: accepted, my brief's order (one file); recorded as my departure. Your two commands of rule 50's never-run list (one `python3` from stdin, one `bun -e`): noted; Part B's hook refuses both forms from now on — keep them out of the rest of this turn. Your finding that rule 00 also forbids `git checkout`, `git restore` and tag creation: add those to the hook's families in Part B (refused), with `git restore --staged <path>` and `git checkout -- <path>` left as the brief's allowed twins only if a rule or script names them (name each under §10).


CHECKED (cursor, base 2c0c39d45, head 2c0c39d45+edits): `134 test files run, Tests  654 passed (654);covers: cursor/bundle-c3a 2c0c39d45 with ruling 1: holdsRule takes out the rule's own calls and reads the sold half (its tests with the planted cases), the two stale allowance lines removed, and a DRAFT of the sweep's one-line redeclaration (the lane writes its own file with checks and proof)`
