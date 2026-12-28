# lovable-lx8 — one Help page, "Contact us" as its own step (plan only)

CI read first: dev `3906eedee` SUCCESS (run 52232629731); lovable/next `73e9f7764` SUCCESS (run 52228301121), no failed guard, last browser run passed. Branch lovable/next, head `3906eedee`. Nothing was changed.

## 1. Files, with their tests

Turn 1 (items 1, 3, 4)
- `src/features/contact/contact-page.tsx` — one title `nav.help`; search, then the row My requests (signed in), then topics; the section `contact-write` and the in-page form go. Tests in `contact-page.test.tsx`: CTP-13, CTP-14, HLP-4, HLP-7, HLP-8 rewritten; CTP-2..12, CTP-15, HLP-3, HLP-5 move to the step's test in turn 2 (same ids, same `uf:` rows); new HLP-9 (order: search, My requests row, topics; row absent for a visitor), HLP-10 (Contact us from each of its four places carries `topic`, `question`, `s`), HLP-11 (no topic, failed read, loading: the button with its line, never a form).
- `src/features/contact/contact-ask.tsx` (new) — the line `contact.write.ask` with the link Contact us to `/help/contact`; drawn at the foot of the topics and of a topic (`contact-write-open`, kept), under an opened answer (`contact-answer-ask`, new). Test `contact-ask.test.tsx`, HCA-1, HCA-2.
- `src/features/contact/common-questions.tsx` — an opened answer draws the ask; a step to the form becomes a link to `/help/contact` with its `about`, `topic`, `question`. CTP-1, HLP-2 updated.
- `src/features/contact/help-search-results.tsx` — "No answer found." keeps its button `help-search-contact`, now a link carrying the words as `s`. HLS-3 updated.
- `src/features/contact/requests-page.tsx` — title `nav.requests`. RQP-1 updated (name, New request to /help).
- `src/features/contact/help-one-name.census.test.ts` (new guard) — HON-1 the Account row Help opens `/help`; HON-2 `/help`'s title reads no reader; HON-3 "Contact us" stands after the answers in `contact-page.tsx` and no form is imported there; HON-4 plants each fault and fails.
- `src/lib/contact-search.ts` — `helpContactSearch` (`about`, `topic`, `question`, `s`), `SUBJECT_MAX`. `contact-search.test.ts`: CTS-5 (each value's shape; a wrong one dropped), CTS-6 (`s`: over the limit, a control character, a link off the site dropped).
- `src/lib/help-step.ts` — `FORM_PAGES` gains `/help/contact`; the form step carries no state. `help-step.test.ts`: HST-1 updated, HST-4.
- `src/routes/help.tsx` — `?about=` moves (301) to `/help/contact` with its query. `help-route.test.ts`: HLR-1 updated, HLR-4.
- `src/routes/help_.contact.tsx` (new) — public, `noindex`, member layer, `validateSearch: helpContactSearch`. Turn 1 draws today's form there as it stands (see 7a). HLR-5.
- `src/config/panels.ts` — row `ac-help`: `path: "/help"`, `owns: "/account/requests"`; `PUBLIC_PAGES` gains `/help/contact`; `OFF_MENU_PAGES` gains My requests. `panels.test.ts`: PNL-6 rewritten.
- `src/components/shell/menu-current.ts` — a signed-in reader's `/help` and the pages beneath it are Account. `menu-current.test.ts`: PO-U4 rewritten, MCU-5 unchanged (it already holds this shape); `menu-current.census.test.ts` MCR-1 run.
- `src/components/shell/breadcrumbs.tsx` — Home › Help; Home › Help › Contact us; Home › Help › My requests (Help a link to `/help`). `breadcrumbs-trails.test.tsx`: BRC-7 rewritten; `breadcrumbs-fixed-pages.census.test.ts` PRW-3 run.
- `src/routes/auth.tsx`, `src/routes/auth_.reset.tsx` — one closing line with the link Help, in the sign-in, create-account and forgot views and in each reset state. `auth-forms.test.tsx`: ATH-1, ATH-2.
- `src/server/sitemap.ts` — `/help` in place of `/contact`. Its test is `src/routes/sitemap.test.ts` (one line).
- `src/features/contact/new-request-link.tsx`, `src/i18n/locales/en-base.ts`, `en-member.ts`, `en-guide.ts`, `docs/features/` Help page.

Turn 2 (item 2)
- `src/features/contact/contact-step-page.tsx` (new) with `contact-step-page.test.tsx`: HCS-1 Back to Help and the topic with Change; HCS-2 signed in, empty; HCS-3 no match, no box; HCS-4 one match; HCS-5 more than three, best first; HCS-6 a match opened in place, words kept, it is the request's `question` only in the request's topic; HCS-7 a failed read keeps the form; HCS-8 the card signed out; HCS-9 "I cannot sign in" opens the form with its line; HCS-10 mail sent and not sent; HCS-11 a wrong-shaped address; HCS-12 Amharic, and a language with no words; HCS-13 at 360, 768, 1280. The moved CTP and HLP ids land here.
- `src/features/contact/contact-suggestions.tsx` (new) — "These may answer it"; `contact-suggestions.test.tsx` HSG-1..3.
- `src/features/contact/contact-draft.ts` (new) — the typed words, in the page's memory; `contact-draft.test.ts` HDR-1, HDR-2.
- `src/features/contact/contact-form.tsx` — subject starts from `s`; a slot under the subject; the line under Send; `contact.haveAccount` row goes.
- `src/lib/help-search.ts` — `suggestHelp` (at most three, best first); `help-search.test.ts` HSF-4.

Ids checked free by `git grep`: HON, HCA, HCS, ATH (no hit); HSG, HDR are checked again before use. HLP-9..11, CTS-5..6, HST-4, HLR-4..5, HSF-4 are the next free numbers of their files.

## 2. Strings (English only)

New
- `auth.trouble` "Trouble signing in?" — base (`/auth` and `/auth/reset` declare no layer); the link reuses `nav.help`.
- `nav.contact` "Contact us" — base: the trail's name for `/help/contact` (the shell reads it on a page's first paint).
- `help.requests.row` reuses `nav.requests`: no new key.
- member: `contact.back` "Back to Help"; `contact.suggest.title` "These may answer it"; `contact.signIn.title` "Sign in to contact us"; `contact.signIn.line` "We answer you in My requests."; `contact.cannotSignIn` "I cannot sign in"; `contact.cannotSignIn.line` "Tell us what happens. We answer at the e-mail address you give."; `contact.send.line` "We answer in My requests."; `head.helpContact.title` "Contact us · ethio.com"; `head.helpContact.description` "Write to ethio.com."
- guide: `contact.guide.what`, `.part.form`, `.how` describe the form on the Help page; reworded as new keys in turn 2 (text for your ruling).

Changed: none in place (D5).
Retired when unread: `contact.introNone`, `contact.haveAccount`, `contact.title` if `nav.contact` takes its readers (PageGuide title), `nav.newRequest` only if My requests' button is renamed — this text keeps "New request", so it stays, read by `new-request-link.tsx` alone.

## 3. Records keyed by an address

- `PUBLIC_PAGES` (`panels.ts`): `"/help/contact": "nav.contact"`.
- `OFF_MENU_PAGES`: `{ id: "ac-requests", labelKey: "nav.requests", path: "/account/requests" }`.
- The menu's current row: `ac-help` path `/help` (so `/help/contact`, `/help/confirm`), owns `/account/requests`; `panelOf` signed in.
- `SIGNED_IN_PAGES`: unchanged (`/help/contact` is public).
- The sitemap: `/help`; never `/help/contact`.
- Lines I need from you: the crawl's two rows for `/help/contact`; the ceiling line and its blank line for `/help_/contact` in `scripts/route-budgets.mjs`, and any ceiling the entry's growth moves; the Amharic of every key above; the lines of `e2e/breadcrumbs.spec.ts` BR-4 and `e2e/help-page.spec.ts`.

## 4. Manifest rows (form of the neighbours)

- `screen S26 | /help /contact |` … reworded: one page, no form.
- S26.2: a step to the form is a link to `/help/contact` with `about`, `topic`, `question`; a topic with no answer draws the ask.
- S26.3, S26.4, S26.5, S26.10 move to the new screen.
- S26.6: nothing found, Contact us carries the words as `s`.
- S26.7: Account's Help row opens `/help`; `?about=` on `/help` moves to `/help/contact`.
- S26.8: the page's name is Help for every reader.
- S26.9: "Didn't find your answer?" with Contact us at the foot of the topics, of a topic, under an opened answer and with No answer found; it opens `/help/contact`; the page never draws the form.
- S26.11 (new): My requests `help-my-requests`, signed in, between the search and the topics.
- `screen S30 | /help/contact |` `src/routes/help_.contact.tsx` → contact/contact-step-page.tsx, contact-form.tsx, contact-suggestions.tsx. S30.1 Back to Help, the topic with Change, typed words kept; S30.2 signed in: the form (old S26.3, S26.4); S30.3 "These may answer it"; S30.4 signed out: the card; S30.5 "I cannot sign in": the form by e-mail; S30.6 refusals (old S26.5, S26.10); S30.7 the address's shapes.
- S28.1: the page's name My requests. S16/S17: the line "Trouble signing in?" with Help, one row each.

## 5. Readers

- `/help`: `help.tsx` (canonical, unchanged); `contact-page.tsx`, `help-topics.tsx` (unchanged); `new-request-link.tsx` (unchanged); `requests-page.tsx` Guide `next` (unchanged); `account/paused-section.tsx:104` "Contact us" link — reads `/help` today; I propose `/help/contact` (your yes needed, PSD test line 220); `app-footer.tsx` (unchanged); `panels.ts`, `menu-current.ts`, `breadcrumbs.tsx` (changed, above); `contact.tsx` redirect (unchanged: `/contact?about=` reaches the step in two moves); `contact-search.ts` `movedAddress` (unchanged); `route-budgets.mjs`; crawl FCR-107, FCR-109 (unchanged); `en-mail.ts`/`am-mail.ts` `mail.bot.other` "ethio.com/help" (unchanged, still true); `admin-inbox/answer-place-editor.test.tsx` step samples (unchanged).
- `/contact`: `sitemap.ts:23` (changed); `help-step.ts` `FORM_PAGES` (kept, plus the new address); `src/server/desk/case-mail.ts:23` `/contact/confirm` (closed, unchanged, still moved by `contact_.confirm.tsx`); `scripts/conformance/link-samples.ts:63` (unchanged); PRW-3's exemptions (unchanged).
- `/account/requests`: route file, `send-step.tsx`, `request-view.tsx`, `request-list.tsx`, `contact-form.tsx:210`, `notice-row.tsx`, `notice-words.ts`, `server/mail/open-link.test.ts`, crawl FCR-110: all unchanged; `panels.ts` and its test, BRC-7 changed.
- `?about=`: `contact-search.ts` (kept on the step's address; dropped from `/help`'s), `help.tsx` (moves it), `help-step.ts`, HLP-7, CTP-4, HST-1, HLR-1.
- `nav.newRequest`: `contact-page.tsx:82` and `breadcrumbs.tsx:350` stop reading it; `new-request-link.tsx` keeps it; e2e BR-4 line 215 reads it and fails until your text.
- e2e: `breadcrumbs.spec.ts:209-223` (BR-4: `contact-write`, `breadcrumb-owner`, New request) breaks in turn 1; `help-page.spec.ts:214, 237` open `/account/requests?r=` only and hold.

## 6. Order

Turn 1: items 1, 3, 4, the address shapes and the route file drawing today's form; guard HON. Turn 2: the step's own page (card, suggestions, memory, lines), the moved tests, manifest S30, the feature page.

## 7. What the code contradicts

a. The order. Item 1's button opens `/help/contact`, which is item 2: the typed router refuses a link to a route that is not there. Turn 1 therefore carries the route file with today's form, plain.
b. `src/server/sitemap.ts` has no test beside it; `FIXED_PAGES` is tested in `src/routes/sitemap.test.ts`.
c. "Change … keeps the typed words": the form now leaves the page, so its state is lost. The message (4,000 characters) and a typed e-mail do not belong in an address: I keep them in the page's memory (`contact-draft.ts`, this tab only, written by key presses in the browser alone, emptied after Send), and only `s` rides the address.
d. `s` "at most the subject's own limit": the limit (120) lives in `contact-service.ts:56`, which the entry may not carry; the number moves to `contact-search.ts` and the service reads it there. "No link off the site" is `hasForeignLink` (`src/lib/links.ts`), not in the entry today: I use `movedAddress`'s own rule (`://`, backslash, control characters) in the entry and the form's box still refuses by `hasForeignLink`. Say if the entry must carry the full rule; its bytes are then listed chunk by chunk.
e. `panels.test.ts` PNL-6, `menu-current.test.ts` PO-U4 (`/help/confirm` is nobody's section when signed in) and BRC-7 assert DEC-736's shape; each is rewritten to this text, not weakened.
f. `nav.requests` is a member-layer word and becomes the trail's name of `/account/requests`, a route that declares that layer; if the strings-layer census asks for it in base, that is a new key and your ruling.
g. (d) of item 1 says "as today": today "No answer found." has the button without the line "Didn't find your answer?". I keep it so.
h. Knowledge C9: the test ids `contact-write`, `contact-form-loading` on `/help`, `contact-have-account` and `contact-sign-in` leave by this text; BR-4 reads the first.
i. Two near-equal lines stand: "We answer you in My requests." (card) and "We answer in My requests." (under Send). Two keys, as written.

## 8. K2

- `src/routes/auth_.reset.tsx:146-208` draws `<main>` by hand, where `auth.tsx` uses `PageShell`; untouched.
- `help-search-results.tsx`, `common-questions.tsx` hold their own link classes beside `STEP_LINK`/`BACK_LINK`; untouched.
- `src/features/admin-inbox` step samples and `stepOk` accept `/help?about=`; staff may still write the old address, which now moves. Not in scope.
- `src/server/desk/case-mail.ts:23` still writes `/contact/confirm` in mails (closed; Cursor's).
