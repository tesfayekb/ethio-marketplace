# LS1 — plan (base lovable/next 42329139c, nothing changed)

Branch lovable/next (sandbox edit/ast-U32MXQXB), head 42329139c, tree clean.

## Part A
1. breadcrumbs.tsx:505 — `<span key className="contents">` becomes `<Fragment key={node.id}>`; separator and item become direct children of BreadcrumbList. Test BRC-4 in breadcrumbs.test.tsx: two-category path, every element child of the list is `li`.
2. Palette to tokens (search confirmed exactly six lines in five files):
   - categories-page.tsx:624, :639 — TipBadge gains tone `attention` → DRAWN `warning`; vocabulary line "attention — a state that asks for attention and stops nothing"; `data-tone="attention"`; the className colour string is removed.
   - attributes-page.tsx:362, attribute-dialogs.tsx:698, category-attributes-dialog.tsx:273 — `text-warning`.
   - stat-card.tsx:40 — `up: "text-success"`. No `dark:` twins.
3. src/look-law.test.ts: LLP-1 tree census (src, tests out), LLP-2 planted cases as ruled.
4. e2e/admin-attributes-editor.spec.ts:791 `/amber/` → `/text-warning/`.
5. Remove allowlist lines 91–95 only.

Readers found: `rg amber|emerald` — only the six lines plus comments/guide prose (en-guide.ts:277,291 say "amber": user-facing words now inaccurate in colour name only; flagged as question 2). Test ids: data-tone read in admin-countries/locations specs (tones secondary only, unaffected); category-missing-/needs-card- read by count/filter, not class; attribute-coverage- AT-48 only; breadcrumb-* by testid, unaffected by the wrapper.
TipBadge callers: categories-page, ai-page, on-off, location-editor, locations-page, country-editor, countries-page; tone type is the union `secondary|destructive|outline`, widened by `attention`.
Docs: design-foundation.md (look law/tokens) and the TipBadge vocabulary note in categories/locations docs; exact page confirmed in build.

## Part B
scripts/conformance/test-words.ts + .test.ts. Catalogue read as strings-layers.test.ts:8 does (`import { en } from src/i18n/locales/en`), keys via ownValue. Matcher: per form key, escape text, `{count}` → literal number, other placeholders → `[^"'`]*?`, left boundary `(^|[^\p{L}\p{N}.,-])`, right `\b`; strings taken by visitTs (kit), skipping first argument of describe/it/test and members. Run time measured against TREE_SCAN_MS (30 s). wired.test.ts: the new file is a census named by its test (non-test `.ts` caller rule).

## Part C
refusal-tail.test.ts:34 — fill `ownValue(en, "admin.categories.error.delete_has_children")` with "1"; expectation is the catalogue's `.one`-appropriate sentence a person reads (exact text taken from en-admin.ts:1017 at build).

## Census items
- Premise 1 confirmed (six lines, five files). Premise 2: evidence branch not read this turn — I can't confirm. Premise 3: rely on your prototype; CF-TW-1 proves it at build.
- UF rows touched: S6c.2 (breadcrumbs), A19.1/A19.2 (coverage), A18.2/CT rows (categories flags), A21.4 (stat tile). Viewport coverage per row named at build.

## Files
breadcrumbs.tsx(+test), tip-badge.tsx(+test), stat-card.tsx(+test), categories-page.tsx, attributes-page.tsx, attribute-dialogs.tsx, category-attributes-dialog.tsx, look-law.test.ts, refusal-tail.test.ts, test-words.ts/.test.ts, failure-crawl-allowlist.txt, admin-attributes-editor.spec.ts:791, one docs page.

## Questions
1. Tone name `attention` acceptable?
2. en-guide.ts:277,291 say "amber" — leave (out of scope) or new English?
3. Bundle baseline not measured this turn (a build writes files); measure at build start?

## K2
None beyond the six; amber comments at categories-page:631, attributes-page:193, attribute-dialogs:639,646, strings-page:895, pseudo.ts:13 are prose only.
