# Lane LTR — Stage 2 translation screens (plan only, base c6859fbf0)

Branch lovable/next (sandbox edit/<id>), head c6859fbf0. Nothing changed. Plan read against c6859fbf0; places that read #189's files: translations-service.ts :28, :89-107, :119, :152, :200, :424, :544, :580-650, :652, :673, :701-712, :721, :798; src/routes/api/translate.ts :33, :88, :279, :290 (read only).

## Premises (searched)
`rg -n <name> src -g '!src/integrations/supabase/types.ts'` for the six door names, `/api/translate-test`, `approved_kind`, `ai_note`, `p_mark`: hits only in door-permissions.generated.ts, door-codes.generated.ts, routeTree.gen.ts, routes/api/translate-test.ts(+route test), src/server, schemas/translate-test.ts, and TMW-2's planted lines. `approved_kind` 0 hits; `p_mark` only in my-listings and admin-safety. Premise holds: no screen calls them.

## Declarations read
- Kit reader 20261205090000 :491; term writer :355 answers {ok,id,result: added|changed|unchanged}; refusals (core :172-321): badValue item|kind|source|target|note|active|lang, badLanguage, required source|target, tooLong source|target|note, unknownTerm, termExists, tooManyRows. Style :445 tooLong guide, :457 {ok}; badLanguage, baseLocked (:127-137).
- Lists 20261206020400 :68-73, :118: approved_kind text, ai_note jsonb `{passed, codes[], review, tasks[], at}` (:264-265); p_mark badValue mark (:84).
- Languages :212-231: ai_test {run,state,started_at,finished_at,done,total,counts,translator,reviewer}; counts e.g. {total,clean} (:597) — full key set still OWED from the declaration.
- Switch 20261206020300 :242-269: badValue on; testNotPassed none|running|failed|abandoned|outdated; {ok,on}.
- Test start 20261206020100: sample 200 (50 with value, 150 without), sampleTooSmall :74-76. Route: 25 texts a call (:17); answer {run,state,done,total,counts} (:194); unknownRun 404.
- Codes: TRANSLATION_CHECK_CODES src/server/translation-checks.ts :57 (13 codes); review words src/server/ai/tasks.ts :235. Outcomes VERDICT_OUTCOMES translation-verdict.ts :19.

## Census findings that need a ruling
- TMW-1 forbids `ai_note` in every src/ file; LTR-2 must read it in translations-service.ts. Q1.
- LTR-5: the code is lost in Cursor's src/server/translation-languages.ts :18-20 (two-letter loop only). Picker (:20 FENCE_RE, :32) and listProviderLanguages (:701) pass any code. Lane change: only the picker test with a three-letter entry.

## Items
LTR-1 Kit: a "Term list" section on the one-language page (routes/admin.translations_.$lang.tsx, screen A14), loaded on demand (resilientLazy). Files: kit-panel.tsx, kit-term-editor.tsx, kit-style-editor.tsx, use-kit.ts, service additions; tests kit-panel-states.test.tsx (KIT-1 load/empty/failed+Retry, KIT-2 add/change/retire/restore, KIT-3 every refusal, KIT-4 guide length/4000, KIT-5 view-only hides writes) at 360/768/1280. Import control (Q2): file picker + preview + one door call, ~6 keys, +1 test file.
LTR-2 Mark: one `TranslationMark` + `MarkReasons` in src/features/admin/translations (shared by two pages and the summary, same folder so no src/components). Service reads approved_kind/ai_note into `mark` and `reasons` (codes filtered to the client closed list; unknown code → one fixed line). Filter `mark` in validateSearch of both pages. Tests MRK-1..4 both pages, three widths.
LTR-3 Approval/test on languages-page.tsx row: switch, state, progress, result, Start test behind AlertDialog. Loop in use-language-test.ts: one call at a time, stops on unmount/AbortSignal, a failed call keeps `run` and offers Continue; resumes from ai_test.run when state running. Tests LAT-1..8 beside languages-page-states.test.tsx.
LTR-4 Press summary: AiTranslateItem gains usedOn (ui: the key's context; entity: the row address — Q4); AiTranslateResult gains outcomes; ai-bulk-bar draws counts per outcome, held texts with MarkReasons, unknown → unrecorded. Callers: use-translations.ts :199, :274. Tests ABB-O1..4, service SVC-O1.
LTR-5 picker test LP-3 only.

## Readers of TranslationRow / EntityTranslationRow
use-translations.ts, transfer-bar.tsx, strings-page.tsx, data-scope.tsx, string-editor-readonly.test.tsx, pseudo-generate.test.tsx, export-all.test.ts, ai-bulk-bar.test.tsx (line-level list owed in ruling turn).

## New keys (admin layer, English placeholders)
admin.translations.kit.{title,term,keep,source,target,note,add,save,retire,restore,empty,guide,guideCount ({count}/{max}),refusal.termExists,refusal.unknownTerm,refusal.tooLong,refusal.tooManyRows,refusal.required}
admin.translations.mark.{person,ai,machine,filter,all,unknownReason} + admin.translations.reason.<13 codes>
admin.translations.aiApproval.{label,shutAt ({date}),start,confirmTitle,confirmBody,progress ({done}/{total}),continue, state.none|running|passed|failed|abandoned|outdated, refusal.testNotPassed.<5>, refusal.sampleTooSmall, refusal.unknownRun, refusal.runAbandoned, refusal.reviewUnavailable}
admin.translations.ai.outcome.{approved,passed,held,stale,gone,unrecorded} ({count})
No shipped string changes.

## First download
/admin/translations: none added at first paint if the switch/test UI imports only service types; use-language-test.ts and the dialog ride on demand. One-language page: TranslationMark, MarkReasons and the reason-key list join first paint (table cells); kit-panel.* on demand.

## K2
- src/features/admin-screening/name-checks.tsx :203 draws an account id.
- strings-page.tsx :76 status chips and data-scope.tsx :155 filters: address held (to confirm in ruling turn).
- Full K2 sweep owed in turn 1.

## Turns
1 LTR-2 service+mark; 2 LTR-2 pages; 3 LTR-4; 4 LTR-3; 5 LTR-1 (+import if ruled); 6 LTR-5 test + Amharic paste; 7 browser runs.
Write-back first and last each turn.

## Questions
1. TMW-1: add translations-service.ts to its ALLOWED (in src/test, in scope), or read the note under another name?
2. Does the kit import join this lane?
3. Kit as a section of A14 or its own route?
4. usedOn values per kind.
5. LTR-5 needs Cursor's translation-languages.ts change — raise to Cursor?
