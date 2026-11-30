# Lovable L8 — staff photo sizes (INC-1375, staff half) and the legal editor's gate (INC-1370)

Base: dev f9d56f04a = lovable/next. Dev CI `f9d56f0`: **SUCCESS** (run 46513279417; lanes skipped, tree proven by run 46459915260 on head 64ec74a). The e2e and guards failure files say no lanes ran and show no failure.

## Part 1 — staff photo sizes
- In `parseStaffPhotos` (posting-service.ts:511): read `row["width"]` and `row["height"]`. Pass each one on only when `Number.isInteger(v) && v > 0`. Anything else (null, absent, 0, negative, fractional, string) passes nothing and is not a refusal. The values go to `photoRowOf`, which already keeps them only when both are present (:497).
- Update `photoRowOf`'s comment ("absent from the staff's door").
- There is no gallery change: `galleryPhotos` (photo-links.ts:79) already reads `width`/`height` from each row.

## Part 2 — the legal editor's gate
- The route declares `staticData: { acts: LEGAL_EDITOR_ACTS }`, with `[{ door: "admin_save_legal_draft" }, { door: "admin_publish_legal_version" }]`. The list lives in a new file, `src/features/admin/legal/legal-editor-acts.ts`, so the route and the links read one list.
- Remove line 2 of `scripts/conformance/route-acts-allowlist.txt`.
- The links read the same list through the existing `useMayCall`: `mayOpenEditor = LEGAL_EDITOR_ACTS.some((act) => mayCall(act))`. That matches the layout's `mayOpenPage` reading: `permissionOf` per door, open when any act is held. This flag replaces `mayEdit` as the switch for:
  - `legal-edit-draft` and `legal-new-version` (legal-page.tsx:264, :269, :353)
  - the Add country block with `legal-add-country` (:355–393)
  - `legal-edit-draft` in legal-version-view.tsx:562 (today `mayCall(admin_save_legal_draft)`)
- `mayEdit` stays for anything else it switches. The build lists each use.

## Census
- **consumers**:
  - `src/features/posting/posting-service.ts` (tests: `src/features/admin-screening/photo-doors.test.ts`, new cases).
  - `src/routes/admin.legal_.edit.tsx`
  - new `src/features/admin/legal/legal-editor-acts.ts`
  - `src/features/admin/legal/legal-page.tsx` and `legal-version-view.tsx` (tests: the legal folder's existing page tests plus new cases).
  - `scripts/conformance/route-acts-allowlist.txt` (line removed).
  - `scripts/conformance/user-facing-manifest.txt`: A15.4 and A16.4 get the new test ids.
  - `docs/features/` legal-admin doc, one gate line (H1).
- **definition**:
  - Staff photo screens fed by `readStaffPhotos`:
    - (a) Screening preview: screening-page.tsx:286 → `photos.data` → `ListingDetail` (:1030) → `galleryPhotos` (listing-detail.tsx:350). This screen gains sizes with no change.
    - (b) Screening decision dialog: screening-page.tsx:288/560 draws a fixed 160×160 thumb `Picture` through `photoUrl`, not a gallery. No width rule applies and it is unchanged.
    - (c) Admin edit page: `use-edit-draft.ts:143/149` (actor admin) → the editor's photo grid, which is not `galleryPhotos`. OPEN: the build confirms the grid's sizing. If it has its own srcset, that returns to you.
  - Legal routes that edit: only `admin.legal_.edit.tsx`. Difference from the named files: legal-version-view.tsx:562 also links into the editor. It is not named in the task and is added to scope here for your ruling.
- **lists**:
  - route-acts-allowlist: one line removed, none added. CF-RAC-1 then judges the route by its declared acts.
  - user-facing-manifest: A15.4 ("Edit draft / New version / Add country") and A16.4 get test ids (proposed `LGE-1..3`, free by `rg`, checked at build).
  - route-budgets: no change is expected. The new acts file is tiny and shared by the route and the legal chunks; the build measures it.
- **old-file-readers** (`rg -n "parseStaffPhotos|readStaffPhotos" src e2e scripts`):
  - posting-service.ts:511/542/545
  - use-edit-draft.ts:26/143/149 and its test
  - use-screening.ts:7/261
  - photo-doors.test.ts:22/62/76/90
  - edit-draft-crumb.test.tsx:15
  - nothing in e2e/ or scripts/.
- **old-file-readers** (`rg -n "legal/edit|legal-edit|editorLink" src/features e2e scripts/conformance`):
  - legal-page.tsx:94/96/264/269/353/394
  - legal-version-view.tsx:563/565
  - manifest:529
  - failure-crawl-allowlist:84
  - crawl-fixtures.ts:135
  - crawl-pages.ts:126 (FCR-76)
  - e2e/legal-admin.spec.ts:132/274/436/514/524/713/934/963
- **Accounts in the browser tests**:
  - The legal-admin.spec tests that open the editor (LGA-2 and others) use `signInJobSuperAdmin`, who holds every permission. They are still admitted.
  - :514 asserts `legal-edit-draft` has count 0 for its reader. It stays 0 unless that reader holds `legal:publish` without `legal:edit`. Cursor should confirm.
  - :262 is an `admin`-role account that sees `admin-access-notice` on /admin/legal. That is unchanged.
  - FCR-76 uses the crawl's staff account. I can't confirm from here whether it holds edit or publish rights (e2e helper). If it holds neither, it returns to you.
- **second-readers**: `galleryPhotos` in use-photo-reviews.test.ts:78 and the screening layout's fixed thumbs (above). Nothing else reads a staff photo's size.
- **chunk-graph**:
  - Moves: `/admin/legal_/edit` (index.js: the route's acts list, a few bytes; the acts file joins the route's or legal's chunk) and `/admin/legal` and `/admin/legal/$versionId` (the acts file).
  - Does not move: screening, since posting-service is already in its chunk.
  - Measured at build; any NEAR or over page is reported.
- **environments**: screening preview/decision and the legal list/version/editor at 360/768/1280. These are logic changes; no layout changes.
- **mechanisms**: `photoRowOf`; `galleryPhotos`' width rule; `staticData.acts` + `actsKeyOf`/`mayOpenPage` (admin.tsx:100–109); `useMayCall`/`permissionOf`.
- **premises**:
  - (1) The links are already gated today: `mayEdit = mayCall(admin_save_legal_draft)` (legal-page.tsx:76). So after the change a publish-only viewer is admitted to the editor, and the links must widen to edit OR publish, not narrow.
  - (2) Is the editor usable by a publish-only viewer who may not save a draft? That needs your product ruling: is publishing without a saved draft possible from the editor?
  - The other premises hold at f9d56f04a. I could not read C5's migration as applied on staging from here.
- **callee-codes**: not applicable — no door changes.
- **whole-app-calls**: none new.
- **findings**: the editor's Save for a publish-only viewer (premise 2). legal-version-view.tsx:562 is a second link into the editor outside the named files.
- **gate-reach**: the editor's gate narrows from `legal:view` to `legal:edit` or `legal:publish`. The links switch on the same pair. Nothing else changes.
- **user-cases → tests**:
  - Photo with a size, photo without one, and a database that does not answer sizes (key absent), plus bad values (0, -1, 1.5, "800"). Covered by photo-doors.test.ts PSZ-1..3 (free ids checked at build) and a screening preview srcset assertion through `ListingDetail`.
  - Legal viewer with only view rights (no links; editor turned away by the layout's `mayOpenPage`), edit only, publish only, and both. Covered by LGE-1..3 in legal page and version-view tests, plus a route-acts unit case.
  - The 360/768/1280 widths add no layout; the browser half is Cursor's (J3).
- **queued** (`rg "INC-1375|INC-1370"` in briefs/reports/roadmap.md): cursor-bundle-c1 report :21/:117/:217/:305 and brief :74/:75/:181. No roadmap hit.

## New strings
None.

## Conflicts / questions
1. Should a publish-only viewer see the links? My reading of "admits" says yes. Confirm that the editor works for them (premise 2).
2. Is legal-version-view.tsx in scope?
3. A new 1-file module `legal-editor-acts.ts`, or declare the acts inline in the route and repeat the two doors in the page? Repeating them risks the two lists drifting.
