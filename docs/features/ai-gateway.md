# AI gateway — Foundations turns 15–19

This project's "AI gateway" is its own module over its own provider keys (DEC-248), distinct from the Lovable AI Gateway SDK.

## One call

`src/server/ai/gateway.ts` orchestrates `aiCall(taskId, material, ctx, images?)`. The task lookup is the only step outside the audited try; everything after it — rendering, the model name, the input hash, the D158 gate, the stand-in flag, the provider's key, the caller's reservation, the images, the material supplier, the stand-in or the provider, the parse, the spend — runs inside one try whose every exit writes the content-free audit row, and a rejection anywhere is `unavailable` with its row. It returns success with `{ value, fake, latencyMs }`, or `featureOff`, `budget`, `unavailable`, `timeout`, `providerError` (with HTTP status), `unusableAnswer`, `providerBlocked` (the provider blocked the prompt or the answer, with its own code; billed, and logged under that word, INC-1477), or `reserved` (the caller's reservation refused: no model was asked, no spend, no audit row — the one exit without one). Spend is recorded only for a billed answer (a 2xx, including an unusable one, or a stand-in).

The order is key-first (turn 17, CHANGE 1): the gate answers on, then `fake = standInMode(task.fakeFlag)`; when not fake and the task's provider has no key, the answer is the task's declared `noKey` (`"featureOff"` or `"unavailable"`, default `"unavailable"`) with its audit row and no reservation — a keyless tool never spends a seller's try. Then `ctx.reserve?.({ fake })`, then the images, then the material.

`tasks.ts` registers `name_check`, `category_icon`, `writing_helper`, `photo_screen`, `background_removal` and `category_image`, each with a literal id — `TaskId` is the registry's union and `OutputOf<T>` the task's inferred schema type, so an unknown id is a compile error (AIG-14) and `taskOf`'s one cast sits at that trust boundary. Output objects refuse or strip unknown keys so none survives (GWC-4); seller-name `of` is trimmed and capped at 80 characters, icon names at 60, the writing helper's title and description clamp to 120/1200 before their bounds, the screen's evidence at 200. The registry checks unique ids, known features and deadlines no longer than 120 seconds.

`template.ts` renders the declared fields in order by kind (turn 16): `text` and `lines` are a person's words, always one quoted string (`lines` keeps single line breaks); `list` quotes each item on its own `- ` line under the label, capped at `maxItems`; `code` is a value the field's own `allow` (a RegExp or a literal list) accepts, written unquoted, otherwise the field's `fallback`. An empty optional field with `none` writes `<label>: (none)`. The instruction closes with `withUntrustedRule` exactly once. No person's words become instructions; no String.replace filling.

## Images and image answers (turn 17)

Image material rides beside the text. A task declares `images: { max, maxBytes, min?, all?, lowDetailAfterFirst? }` (CHANGE 3): the gateway type-allowlists (JPEG/PNG/WebP) and bounds size and count before the call; with `all`, one image that would be dropped fails the call BEFORE the provider is asked, logged `image <n> dropped: <why>` — a task that must see every image is never asked with fewer; `min` likewise. `lowDetailAfterFirst` is a Gemini adapter capability (D165): every image after the first carries `mediaResolution: { level: "MEDIA_RESOLUTION_LOW" }`, and a 400 naming the setting is retried once without it, logged as today. An empty rendered user text sends the images alone. The audit hash covers the rendered text and each sent image's byte length and SHA-256.

The screening judges (cursor-stage2-b6, DEC-611): `screening_second` and `screening_appeal` declare `images: { max: PHOTOS_MAX, maxBytes: PHOTO_BYTES_MAX, lowDetailAfterFirst: true }` (no `all`: the gateway drops, silently, an image it cannot send), so the worker that supplies them (`src/server/jobs/screening-photos.ts`) never hands over more than the cap, an image over the ceiling or one of another type, and the call it makes carries exactly the doubted photos it was to show — a call that could not is a failed try with no call (`docs/features/screening-judges.md`).

Material and images may be suppliers (CHANGE 2): resolved once, after the reservation and (for material) after the images, so a caller defers a read it needs only for a real call — the screen's category name, the cut-out's signed cover link — and material derived from the images (the writing helper's photo count) reads true. A stand-in never touches the network.

A second provider and an image answer (CHANGE 4): `provider: "gemini-text" | "gemini-image" | "photoroom-segment"`. `providers/photoroom.ts` (DEC-249: own code over `upstream`, no vendor SDK) posts the image only — multipart `image_file`/`format=webp`/`channels=rgba`/`size=hd`, the key in `x-api-key`, one deadline across headers and body — and answers an image only when the content type is image/png, image/webp or image/jpeg and the body is 1 byte to 8 MiB; any other 2xx is `unusable` and metered (the provider charged for it). The gateway parses an image answer with the task's image output schema; an image answer is never rendered as text (GWC-8).

## The stand-in switch

`standInMode(flag)` in `src/server/stand-in.ts` (DEC-249) is the one stand-in switch: a stand-in exists only in the E2E build, and only when its own flag or the harness-wide `E2E_FAKE_TRANSLATE` is set; a normal build answers false whatever the environment says (INC-828). Every stand-in reader calls it — the AI tasks through the gateway, the category images, the translations. The geocoder's `E2E_FAKE_GEOCODE` is not an AI call and stays outside the AI census by design. SIN-1…3 hold the census and the build gate (INC-828/INC-839, ids unchanged).

## Consumers

The seller-name route spends its existing imitation dial before `aiCall`; every non-success remains pass-unchecked: the door `save_posting_identity` records every new name `unchecked` in `name_checks` in the same transaction, and only a clean answer, after the door answered ok, is marked clean by the service-only `name_check_mark` for the exact text asked (Foundations turn N1a, INC-977; the `alias.unchecked` audit row is retired). A name staff assign through `admin_update_profile` is recorded clean. Staff see the count waiting and the oldest in Admin › Screening (`admin_name_check_summary`, listings:view). Staff icon suggestions use `defineRoute`, `categories:assets`, the strict body from `src/lib/schemas/category-icon.ts` and `checkIcon`'s allowlist/fallback. The writing helper (src/routes/api/listings/assist.ts) reserves its assist dial through `aiCall`'s reserve callback after the gate answers on, fetches up to three photos lazily, and maps the gateway's reasons onto today's refusal payload; its validator refuses an answer carrying an e-mail, a web address or a run of nine or more digits.

Photo screening (turn 17, CHANGE 5): `photo_screen` carries today's instruction, the category/title fields rendered only when given, every stored size as images (`max 4, maxBytes 4 MB, min 3, all, lowDetailAfterFirst`) and today's width-rule stand-in written as the provider's JSON shape, so one mapping — `screenAnswerOf` in src/server/media/policy.ts — serves fake and real alike: ok → today's verdict mapping; `featureOff`/`budget`/`reserved` → held; any other non-ok → `providerUnavailable` with retry. The site's day cap on paid screens (D184) is the call's reservation, skipped for a stand-in.

Background removal (turn 17, CHANGE 6): `background_removal` is a `photoroom-segment` task with `noKey: "featureOff"`, empty instruction and fields (no words leave the server), one image (`max 1, maxBytes 4 MB, min 1, all`) and the image output schema; its stand-in is today's fixed 400 × 300 cut-out, moved beside the task. The route keeps its order as the call's reservation — the daily dial, the ids, ownership as the caller, the cover, the ad's two tries — each refusal held in the route's closure and answered as today's Response; the image supplier signs the cover's link and reads it through `readSource` only for a real call.

**What a call used** (INC-1959): both Gemini adapters read the provider's own token counts
(`usageMetadata`: the prompt's, of which cached, the answer's, the thinking's) through
`src/server/ai/usage.ts`; the gateway hands them with the model to the meter and to the audit row, and
the database prices the call from the model's own row (`ai_model_prices`). An answer without counts, a
broken count and a stand-in have none: the call then costs its feature's unit price. AIG-67, AIM-3.
`ai_calls` keeps the counts (`input_tokens`, `cached_tokens`, `output_tokens`, `thought_tokens`) and
`cost_microusd`, the cost `ai_call_cost` gave when the row was written; `ai_record_call` takes the counts
as four trailing `DEFAULT NULL` arguments. The prices and their doors are in
[AI services](ai-services.md).

**Thinking and the answer's bound** (INC-1959 b): a text task may set `thinking` (the provider's
thinking level) and `maxOutputTokens` (the most one answer and its thinking may take). A task without
them sends neither. Both are part of the task's words, so a change raises its version (GWC-16). An
answer the bound cuts is not JSON and reads as unusable. AIG-68.

The existing own-key Gemini text adapter lives in `providers/gemini.ts`, calls `upstream` and sends the secret only in `x-goog-api-key`. One deadline spans the headers and the body read: a deadline passed during the body read is `timeout`; any other thrown read is an answered-but-unusable provider (billed).

## Audit and retention

`audit.ts` awaits service-only `ai_record_call` before returning. `ai_calls` records feature, task/version, model, actor UUID or NULL, the SHA-256 input hash, outcome, provider status or NULL, latency and fake status, and for an `unusableAnswer` the cause that made it unusable in `unusable_cause` (`parse`, `validate`, `schema` or `provider`; NULL for every other outcome; a CHECK on the four words; `ai_record_call` takes it as `p_unusable_cause`, `DEFAULT NULL`, INC-1618; the migration `supabase/migrations/20261214124725_288d6b58-6f74-4cf5-92d6-405cc4797774.sql`). The gateway sets the cause at each place it makes an answer unusable (`aiCall`: the provider's answer with nothing usable in it, text that is not JSON, the task's own `validate` refusing, the schema refusing), `audit.ts` holds the four words (`UNUSABLE_CAUSES`) and sends the cause only with the outcome `unusableAnswer`; AIG-60…65 hold each path and the words' match with the CHECK. No prompt, material, provider body or key is stored. The hash covers the task id and version, the rendered text, the material itself as key-sorted JSON, and each sent image's length and SHA-256 (Foundations turn A1, INC-887), so a field-less task such as translation hashes what it was asked.

An audit failure logs once (F4). Foundations turn A1 (INC-952, DEC-280) adds the person-mark: every task in `tasks.ts` declares `judgesPerson`, literally true or false (GWC-10). `name_check`, `writing_helper` (the assist's screening) and `photo_screen` are marked. `photo_screen` is marked by the supervisor's ruling, beyond DEC-280's two named examples, because a photo verdict holds or refuses a person's ad; the operator may overrule. For a marked task whose row cannot be written, the gateway answers `unavailable`, never the verdict, and each caller takes its existing path:

- the identity check takes D158's unchecked path: the name goes to the door and stays `unchecked` in `name_checks` (N1a);
- the assist answers `providerUnavailable`;
- the photo screen answers `providerUnavailable` with retry.

The spend already recorded stands: in the gateway's order the provider was asked and billed before the row is written. Unmarked tasks (`background_removal`, `category_icon`, `category_image`, `translation`) stay best-effort: the answer is kept. Proofs: AIV-1…8.

Outside-call deadlines are classified once by `isDeadline` (src/server/upstream.ts, INC-888; AIA-1). AIA-3 refuses a deadline-error name elsewhere in src/server or src/routes/api. Actor and provider-status RPC parameters are omitted by conditional spreads when null, using M2's trailing `DEFAULT NULL` arguments; generated types are not hand-edited.

DEC-247 retention is enforced in `public.ai_calls_prune()`: rows older than 90 days are purged daily at `17 4 * * *` UTC. Every run writes `ai_calls_prune_runs`, including zero deletions; heartbeats older than 14 days are purged. Both tables and functions are closed to browser roles.

## Staff last calls (Foundations turn A2)

`admin_list_ai_calls(p_feature, p_outcome, p_before_at, p_before_id, p_limit)` gates authentication then `services:view`, validates the paired cursor and the 1–100 limit, and invokes the private SECURITY INVOKER core with `p_hide_e2e=true`. The core has no PUBLIC, anon, authenticated or service_role execute grant. The public door intentionally is SECURITY DEFINER with fixed search_path; linter 0029 flags its intended signed-in grant just as the existing staff readers. Deny and ACL proofs passed; the warning is reviewed, not removed by opening the table or deleting the required door.

Newest first by `(created_at,id)`, strictly newer than the 90-day edge, feature/outcome filters and one lookahead row. Returns only time, feature, model, outcome, latency, row id/cursor and the person projection. No task, provider, units, hash, prompt, answer or actor id. Uses the existing `profiles.display_name` identity source: names only with `profiles:view`, otherwise `kind:hidden`; null actor is `kind:system`. Existing time and feature/time indexes suffice in live EXPLAIN; no index was added.

The AI page reuses DataTable's toolbar/columns and new keyset mode, with Next/Previous and cursor history. A ReaderError or malformed result shows the translated error with retry, never an empty-success table. QueryState is not installed in this tree (register row 18 lists it as future); the existing DataTable state slots are reused rather than adding a second mechanism. ACR-1…6 cover the reader/consumer/primitive/census; ACR-E1 is the real-door page check. A failed scope read returns 500 with an incident id; an unusual provider 4xx returns 502 `modelCallFailed` (A1 rulings).

M1 `f5f6c8fb` declares mark `20261025140000`; operator-ruled M2 `71ad0a58` declares `20261025150000`, replaces the unused audit signature with nullable trailing defaults and keeps the same INSERT body and service-only ACL. Both projects hold both marks per operator read-back.

## The day budget and the screening judges (Stage 2, pull request B, part 2)

`ai_features.daily_budget_cents` (null: no day budget) is the gate's too: `ai_feature_gate` answers off with the reason `budget` while the feature has a day budget and today's `ai_spend_days` row (the UTC day, as `ai_record_spend` writes it) holds a cost at or above it; a new day needs no write, and `ai_record_spend` is unchanged. Calls already in flight may pass the budget by their own cost, never more. Two features and two tasks join the registry: `screening_first` and `screening_second` (`src/server/ai/tasks.ts`; each with its version line in `ai-task-versions.txt`, its feature row in `AI_FEATURES` and the feature check, both held equal by AIM-4 and the features census). Both are called only by the screening worker, through `aiCall`, with the person's words as quoted material and the answer parsed against the schema of the judge's fields; see `docs/features/screening-judges.md`. The AI page names neither feature yet (its identifiers show).

## Census and next wave

`gateway.census.test.ts` uses the conformance kit: GWC-1 provider hosts only in adapters; GWC-2 provider key/model/stand-in env reads only under AI (every spelling: `process.env.X`, bracket and destructured forms, `import.meta.env`, `serverEnv(`, `stubEnv(`, `standInMode(`); GWC-3 feature list matches the newest migration; GWC-4 bounded deadlines, no surviving unknown keys, bounded strings and the quoting rule; GWC-5 planted violations bite; GWC-6 every `standInMode(` with an AI flag outside the gateway is allowlisted; GWC-7 a planted file holding each env-read form is reported once per form; GWC-8 every image-answer task declares an image output schema, photo_screen/background_removal declare `images.all`, and every task with input images declares `max` and `maxBytes` (planted-task proof). `wired.test.ts` names the caller. AIG-1…36 cover orchestration, the audited-throw order, typed ids, body-read deadlines, reservations, field kinds, images, the contact-detail validator, the stand-in pair, the key-first order, supplier timing, the `all`/`min` rules, the low-detail retry, images-alone calls, the Photoroom adapter and the screen's stand-in mapping. AIM-6 shares the feature-census helper with GWC-3. UNT-4/UNT-5 hold the quoting census and the writing helper's rendered prompt.

GWC-8's image checks apply to the two image providers (`gemini-image`, `photoroom-segment`) since turn 19. GWC-9 (turn 19): every task's `units` is a pure count of its material — no `async`/`await`, fetch, `upstream`, environment read, dynamic import, RPC, clock, randomness or log in its source; called twice on the same material it answers the same non-negative integer — and a task without `units` is metered as 1 (the gateway's one spend call; planted-task proof). AIG-37…44 covered the Google Translate adapter and task, which stage 2 part 3 retired (AIG-39 and AIA-2 stay, rewritten for the marker round trip and a site translation's audit hash; AIG-50…55 cover the two translation tasks, AIRS-6 the derived schemas, GWC-11…13 the checks module's purity and the verdict module's one caller).

`scripts/conformance/ai-gateway-allowlist.txt` is EMPTY since turn 19 (INC-876 closed): no file outside `src/server/ai/` names a provider host, key or stand-in flag. Turn 18 had one expiring exception (translation). No package change accompanied turns 18 or 19.

## Translation (turn 19)

Three providers: `provider: "gemini-text" | "gemini-image" | "photoroom-segment"` (Gemini's text and image adapters, Photoroom). Google Translate, its adapter (`providers/google-translate.ts`), its `translation` task, its language list (`translationLanguages`, `FAKE_LANGUAGES`) and the html masking form were removed in stage 2 part 3 (DEC-575, DEC-580): machine translation is two Gemini text tasks.

**The two tasks of stage 2 part 3** (feature `translations`, stand-in flag `E2E_FAKE_TRANSLATE`, `judgesPerson: false`; both one `gemini-text` call on the shared field kind `numbered` — `renderField` writes each item as `<n>. ` plus its quoted line, at most `TRANSLATION_BATCH` = 25 items of at most 5000 characters, none → `(none)`):

- `site_translation`: model env `GEMINI_TRANSLATE_MODEL` (fallback the strongest text model), 60-second deadline, temperature 0.2. Material `language`, `target`, `guide`, `terms`, `keep`, `examples`, `texts` (numbered), `notes` (numbered). Answer `{ items: [{ n, text }] }`, strict; its second judgement is one entry per number, in count. Stand-in: today's `fakeTranslate` per number.
- `translation_review`: model env `GEMINI_REVIEW_MODEL`, 30-second deadline, temperature 0. Material the kit above plus `sources`, `candidates`, `notes`. Answer `{ items: [{ n, code }] }`; `code` is one of the seven review words (`TRANSLATION_REVIEW_CODES`, ONE exported list that the route and the database's `translation_verdict_note` read; AIG-54 holds it equal to the migration's own). Stand-in: `ok`, and `meaning` for a candidate holding `E2EREVIEW`.
- The reviewer is never the translator: the registry's load-time check (`reviewerIsTranslator`) refuses a registry in which the two tasks name the same model fallback or environment name, and `taskStamp(taskId)` (gateway) is the ONE reader of a task's `{ task, version, model }` (the environment's value, else the fallback) so no file outside `src/server/ai/` reads the environment for a model (GWC-2). When the two stamps name one model the route asks no review and every item carries `reviewUnavailable`.
- `units` meter the characters sent (`texts`; `sources` plus `candidates`), pure (GWC-9).

`translate-tokens.ts` holds the masking rules (pure, no I/O): each `{token}` travels as a bare `⟦i⟧` marker, is restored by index, and a missing or duplicated marker hands the model's text back for the writer's validator to flag; and the stand-in `fakeTranslate` (`⟪<lang>⟫ <source>`, E2EBREAK drops every placeholder and marker).

**The three tasks of a language's test** (stage 2 part 4, DEC-582; feature `translations`, stand-in flag `E2E_FAKE_TRANSLATE`, `judgesPerson: false`, one `gemini-text` call each, temperature 0, their one caller `src/server/translation-test-step.ts`): `translation_back` (the reviewer's model, 60 seconds; material `language`, `texts`; answer `{ items: [{ n, text }] }`, the translation turned back into English), `translation_same` (the translator's model, 30 seconds; material `originals`, `returns`; code `same` or `different`) and `translation_versus` (the reviewer's model, 30 seconds; the kit's fields plus `sources`, `first`, `second`, `notes`; code `first`, `second` or `same`). Each has a second judgement that refuses a wrong count (and, for the two with codes, a word outside the list), and `units` that meter the characters sent. The registry's load check (`translationTestLeavesThePair`) refuses a test task that names another model than the pair's (GWC-14). `maskByTable` masks a text by another text's table so a marker means one placeholder in the four texts of an item (the stand-in's leading mark comes off with `stripFakeMark`). `canonicalJson` is exported from the gateway for the version record (below).

**A task's version names its words** (GWC-16): `scripts/conformance/ai-task-versions.txt` holds a line `id | version | sha256` for every task of the registry, the hash of its instruction, field labels, temperature and answer shape; a change of any of them under the same version, a task with no line and a line with no task are each refused. A task's version is raised, with its new line, in the commit that changes its words.

The gate's mark (ruling R2 on turn 19's stop 1): the answers `aiCall` builds from the gate — `featureOff`, `budget`, and `unavailable` when the switch could not be read (a gate read that throws included) — carry `gate: true`; no other answer does. A caller that must tell "switched off" from a failed call keys on it (translate.ts's first chunk).

## Category image answer (turn 18)

`category_image` uses `gemini-image`, model env `GEMINI_IMAGE_MODEL` with fallback `gemini-3.1-flash-image`, and a 60-second deadline across headers and body. `geminiImage` sends one user text and both TEXT/IMAGE response modalities, without systemInstruction. It decodes the first inlineData once, reads PNG/JPEG/WebP type from magic bytes rather than provider declarations, and refuses missing, unsupported or over-8-MiB images as billed unusable answers.

`promptMode: "inline"` joins the instruction, one untrusted rule and rendered material. A text field's fixed `fallback` writes the marketplace root for an empty parent; person-supplied category and parent names remain quoted. `renderTask` exports the exact text sent; successful answers carry measured `latencyMs`. The captured stand-in is pinned by AIG-35 (8,884 bytes, decoded SHA-256 and every PNG CRC). BGR-13 likewise pins the restored cut-out (INC-879). AIG-36 clears both provider keys before every test; real-path tests set their own keys (INC-880).

POST and GET generate-image use defineRoute with categories:assets and strict shapes in schemas/category-image.ts. They read the category and home parent as the caller before aiCall. Unknown categories remain 404. POST returns generated/prompt/genMs/base64; GET returns raw bytes, their read type, X-Gen-Ms and no-store. Both use fixed failure words; no provider text escapes the probe. CIR-1…6 cover authority, read order, switch mapping, provider mapping, probe and customPrompt rejection. Legacy gate/provider/prompt/fixture files are retired. The browser uses callRoute's 30-second budget, then preserves canvas variants, session uploads, persistence and pruning; generation_prompt is always NULL.

## Response schema derived from the output (J-1, INC-1002)

Every `gemini-text` call asks the provider for `providerSchemaOf(task.output)` (src/server/ai/response-schema.ts): the input side of the task's zod output, a key required unless the parse accepts it absent, `nullable` never emitted. No task writes a schema by hand; an underivable output throws, never a silent no-schema. The census `scripts/conformance/ai-response-schema.test.ts` (ARS-1/2) judges it. An unusable answer logs a content-free sub-reason, `unusable answer: parse | shape`. name_check reads `"of": null` as absent.

## The appeal task and the day budget (cursor-stage2-b3)

`screening_appeal` (src/server/ai/tasks.ts) is the second judge reading a seller's first appeal: feature
`screening_second`, `judgesPerson`, the stand-in flag `E2E_FAKE_SCREENING`; its instruction is pinned by the
task version record (GWC-16) and the sentence is rendered last, quoted, under `Appeal`. `ai_feature_gate`
also answers off (`budget`) while a feature's UTC day spend is at its `daily_budget_cents`; a new day needs
no write.

## The desk and under-age tasks (cursor-stage3-x2)

`desk_sort` and `desk_answer` (feature `desk_assistant`, `judgesPerson` false, model env
`GEMINI_TEXT_MODEL`, stand-in flag `E2E_FAKE_ASSIST`) sort a help case and name one approved answer
or none; their words are in `src/server/desk/desk-tasks.ts`. `minor_check` and `minor_appeal`
(feature `age_check`, `judgesPerson`, model env `AGE_CHECK_MODEL`, stand-in flag
`E2E_FAKE_SCREENING`) read a stated age and an appeal against it; their words are in
`src/server/age/age-tasks.ts`, and a pause stands only on a quote found in the person's own text.
Each has a 20-second deadline and temperature 0. Both features ship off.

## The message judges (cursor-stage3-b2)

`screening_message_first` and `screening_message_second` (src/server/ai/tasks.ts) are the two judges of a
message: the ad judges' own definitions under one server-constant frame (`MESSAGE_FRAME`,
`src/server/screening/message-judge.ts`) that says the text is a message between two people and not an
ad, with the same features (`screening_first`, `screening_second`), `judgesPerson`, the stand-in flag
`E2E_FAKE_SCREENING` and the day budget; the person's words enter only as quoted material under the one
untrusted-text rule. The answer is parsed against the ad judges' schema, and `messageAnswerOk` refuses an
answer whose code names any box but the message's own (`description`). Their instructions are pinned by the task version record
(`scripts/conformance/ai-task-versions.txt`, GWC-16). The stand-in reads a marker
(`e2e-judge-code-<code>`) in the message's text, never in a title. A call may carry a deadline of its own
(`ctx.timeoutMs`), which shortens the gateway's and never lengthens it: the judge at once gives the first
judge `AT_ONCE_MS` (3 s) inside the send route's 8 s race.

## Providers, refused payment and credit (cursor-stage2-scr)

`ai_providers` holds one row per outside provider (`google`, `photoroom`; a test's is `e2e-…`), and every
`ai_features` row names its `provider` and whether it is a `probe` (a feature a scheduled job calls). No
gateway code changes: the state is kept from the call log.

- **Stopped and back.** A trigger on `ai_calls` (real calls only, never a stand-in's) stops a provider on a
  status in its `stop_statuses` (402) and brings it back on the next `ok` call that began after the stop (one
  already under way then changes nothing, INC-1957), telling staff once each
  (`staff.ai_provider_stopped`, `staff.ai_provider_back`).
- **The gate.** While a provider is stopped, `ai_feature_gate` answers its features off with the reason
  `provider`. The job `ai-credit-review` opens a probe every 15 minutes: the probe features may then call
  (all of the provider's features where it has none). Staff can lift the pause (`admin_ai_provider_resume`).
- **Credit.** The site cannot read a balance. Staff record the balance, top-ups and refills they see at the
  provider (`admin_record_ai_credit`); `ai_provider_figures` estimates what is left from the metered spend,
  and the review tells `staff.ai_credit_low` once a week for each reason that stands (`days`, `refills`,
  `cap`, `unchecked`).
- **Doors.** `admin_ai_providers` (`services:view`); `admin_set_ai_provider`, `admin_record_ai_credit` and
  `admin_ai_provider_resume` (`services:manage`), each audited. `admin_ai_features` gains `provider` and
  `paused`.
