# lovable-lx6 — Stage 3, task 14

Base and current head: `b9ebf34df42a1c0dd3eddda909058c90308e56af`, clean working tree on `lovable/next`. Completed base CI: `b9ebf34` **SUCCESS**, run `52079703799`; its evidence says lanes were skipped using run `52077386030`'s proven code tree. Branch evidence separately names `08ab1eb` SUCCESS. This is a plan only: no application, migration, data, test, dependency or repository-history change, and no tests run.

## 1. Files and their tests

Paths below are proposed build scope, not permission to touch a closed path. Existing files keep their names and test ids. No source file is deleted. A new component has one file. New test names below are proposed ids, checked for uniqueness before the ruling. Existing tests retain their ids and gain the missing assertions. Generated route files are written only by the route generator.

### Turn 1 — items 0, 1, 2, 3 and 5

| Change/add | Test or proof |
|---|---|
| `src/features/contact/contact-service.ts` | Update `contact-service.test.ts`: scoped `help_page` read, all answer fields, malformed rows, topic/question arguments, identical-client retry, nullable topic/question/closes_at on request reads |
| `src/features/contact/contact-refusals.ts` | Update `contact-refusals.test.ts`: new Help door family; detail-specific topic/question recovery; original generic fallback stays |
| `src/features/contact/use-help-answers.ts` | Add `use-help-answers.test.tsx`: change its exported read to the Help page's single language/market query; no second answers mechanism |
| `src/features/contact/contact-page.tsx` | Update `contact-page.test.tsx`: HLP-1…8, all topic/search/form/loading/failure states, Back, visitor/member, at 360/768/1280 |
| `src/features/contact/common-questions.tsx` | `contact-page.test.tsx`: existing answer ids, plain text, one open answer, last-question tracking, step button |
| New `src/features/contact/help-topics.tsx` | New `help-topics.test.tsx`: HLT-1…3, card names/counts, none/one/many, topic navigation, empty topic opens form |
| New `src/features/contact/help-search-results.tsx` | New `help-search-results.test.tsx`: HLS-1…3, matching question/body, topic label, no-match Contact us, no extra read |
| New `src/lib/help-search.ts` | New `help-search.test.ts`: HSF-1…3, Unicode text matching, empty search, no mutation of read order |
| New `src/lib/help-step.ts` | New `help-step.test.ts`: HST-1…3, safe local step; `/contact` and `/help` steps open the form; query preserved; no protocol-relative/external step |
| `src/features/contact/contact-form.tsx` | `contact-page.test.tsx`: selected topic kind, Change preserves typed fields, member place fallback, same-client metadata fallback exactly once, no double send |
| `src/features/contact/new-request-link.tsx`, `requests-page.tsx` | Update `requests-page.test.tsx`: every New request and guide destination opens `/help`'s form, including closed requests |
| `src/features/contact/request-view.tsx`, `request-words.ts` | `requests-page.test.tsx`: topic under subject, conditional closes_at sentence, exact authors, unknown-code fallback |
| `src/features/contact/contact-confirm-page.tsx` | Update `contact-confirm-page.test.tsx`: remove token at `/help/confirm`, no call on opening, same token on retry |
| `src/lib/contact-search.ts` | Update `contact-search.test.ts`: topic key shape, old about values, explicit help-form entry, confirm token; shape-only imports |
| `src/routes/contact.tsx`, `contact_.confirm.tsx`; new `help.tsx`, `help_.confirm.tsx` | New `help-route.test.ts`: HLR-1…3, full-query redirects, canonical Help head, noindex confirm; generator owns `src/routeTree.gen.ts` |
| `src/features/admin-inbox/inbox-service.ts` | New `inbox-service.test.ts`: LXD-1…5, parse topic/question/closes_at; `admin_cases.p_topic`; topics read; permission-sensitive reads, malformed failures |
| `src/features/admin-inbox/inbox-refusals.ts` | Update `inbox-refusals.test.ts`: include topics' reader now; preserve each generic assertion |
| `src/features/admin-inbox/support-page.tsx`, `case-view.tsx` | Update `support-page.test.tsx`: topic column/filter/address/paging, no topics permission means no topics RPC/filter; detail name/fallback and closing sentence |
| `src/lib/inbox-search.ts`, `src/routes/admin.inbox.tsx` | Update `inbox-search.test.ts`, `support-page.test.tsx`: topic filter and case/back preserve other filters; route head words |
| `src/features/notices/notices-service.ts`, `notice-refusals.ts` | Update `notices-service.test.ts`; new `telegram-refusals.test.ts`: my_telegram, start, unlink, typed/sanitized answers, notOpen/dial/generic |
| New `src/features/notices/telegram-card.tsx` | New `telegram-card.test.tsx`: TGC-1…7, hidden/pending/failed/unlinked/link-out/linked/refused; no duplicate start; opener safety; no URL/code in cache/storage/logs |
| `src/features/notices/notice-settings.tsx`, `notice-settings-rows.ts`, `notice-settings-link.tsx` | Update `notice-settings.test.tsx`, `notice-settings-rows.test.ts`, `notice-settings-link.test.tsx`: card independent of empty preferences; linked-only Telegram column; failed reads Retry; settings link remains reachable when Telegram alone is offered |
| `src/features/notices/seller-settings-page.tsx` only if its composition must change | Update `seller-settings-page-states.test.tsx`: one card on seller and shop settings, no duplicate settings mount; otherwise test-only change |
| `src/routes/settings.tsx`, `auth.tsx`, `src/features/account/paused-section.tsx` | Update `settings-states.test.tsx`, `auth-landing-states.test.tsx`, `paused-section.test.tsx`: closed-account Contact us link wherever the sentence holds a link; plain refusal messages use the same words |
| `src/components/shell/app-footer.tsx`, `src/config/panels.ts`, `src/components/shell/menu-current.ts` | Update `app-footer-links.test.tsx`, `panels.test.ts`, `menu-current.test.ts`: /help, one Account owner, My requests distinction; legacy aliases recognized until redirected |
| `src/components/shell/breadcrumbs.tsx` only if existing derivation needs it | Update `breadcrumbs-trails.test.tsx`, `breadcrumbs-fixed-pages.census.test.ts`: new public names; My requests → New request; no duplicate Help crumb |
| `src/features/admin/sections.ts`, `rail-items.ts`, `src/features/admin-inbox/inbox-tabs.tsx` | Update `sections.test.ts`, `rail-items.test.ts`, `inbox-tabs.test.tsx`: Help/Reports split, existing ids preserved, correct purpose/link destinations; every section searchKey |
| New `src/features/admin/section-search.census.test.ts` | LXK-1/2: census every section's nonempty searchKey and plant a section without it |
| New `src/i18n/help-words.census.test.ts` | LXW-1/2: English Help values contain no retired wording; planted Help value fails; unrelated alphabet words, legal content and Move to inbox are not banned |
| `src/i18n/locales/en-base.ts`, `en-member.ts`, `en-admin.ts`, `en-guide.ts`, `en-mail.ts` | LXW, existing strings-layer/unread-key/mail/permission-help/guide censuses; exact English inventory below; supplied Amharic required in build ruling |
| `src/features/notices/notice-row.test.tsx`, `notice-words.test.ts`, `src/features/admin-ai/ai-spend-days.test.tsx` | Update only exact old-English assertions affected by item 0 |
| `docs/features/staff-desks.md`, `docs/features/settings-surface.md` | Document read/service/address contracts; covered by Help/Telegram and route tests, no standalone copy snapshots |
| `scripts/conformance/user-facing-manifest.txt` | Exact ruled rows below; `user-facing.test.ts` and branch guard |

`contact-form.tsx` keeps the existing composer, client-id holder and field primitives. Help shares one read across topic cards, answers and local search. Changing a topic or opening the form does not refetch; changing the viewing market or applied language changes its key. The form's words survive switching between form and topics. An answer's step is one button using the returned words; a Contact step targets the form rather than bouncing through the redirect. A metadata refusal retries once with **both** topic and question omitted, same client id and unchanged text; any subsequent failure is shown normally. New request explicitly opens the form, while a plain `/help` opens topics.

The Telegram card is an on-demand module of the settings feature, not an entry import. Its reusable service belongs to `notices-service.ts`; no second notification service. Only the safe status `{open, bot, linked, since}` is query-cached under the existing auth-derived notices root. A start response is used locally to open its URL and then discarded; only ends_at survives for the sentence. It never polls or auto-restarts: I pressed Start performs the next read. Both pending start and unlink disable conflicting presses. Unlink uses the shared confirm. Existing notice rows still come from `my_notice_prefs`, including channel codes the client does not know.

### Turn 2 — items 4, 6, 7 and 8

| Change/add | Test or proof |
|---|---|
| `src/features/admin-inbox/inbox-service.ts`, `inbox-refusals.ts` | LXD tests and `inbox-refusals.test.ts`: complete answer placement, topic setter, hold list/set/release; every field kept; unknown codes plain |
| `src/features/admin-inbox/answers-page.tsx`, `answer-editor.tsx`, `src/routes/admin.inbox_.answers.tsx` | Update `answers-page.test.tsx`: LXQ-1…6, Answers/Topics address views; all existing actions retained; columns/filter; common placement applies to all languages; failure/retry/read-only |
| New `src/features/admin-inbox/topics-table.tsx`, `topic-editor.tsx` | New `topics-table.test.tsx`, `topic-editor.test.tsx`: LXT-1…5, all columns, new/change/off, base name required, 60-character bounds, keys, markets, existing untranslated fields preserved |
| New `src/features/admin-inbox/answer-place-editor.tsx` | New `answer-place-editor.test.tsx`: LXP-1…4, one placement per answer key, every language's button, step/words pair, bounds/path, refused save stays open |
| Extend `src/lib/inbox-search.ts` | `inbox-search.test.ts`: answers view/topic and holds Standing/Released; invalid shapes discarded, filter/back retained |
| New `src/features/admin-channels/channels-service.ts`, `channel-refusals.ts` | New `channels-service.test.ts`, `channel-refusals.test.ts`: CHS-1…5, complete channels read, keyset posts, check response, full-row setter, obstruction action, malformed/failure/refusals; no secret fields |
| New `src/features/admin-channels/channels-page.tsx`, `channel-editor.tsx`, `channel-posts.tsx` | New `channels-page.test.tsx`, `channel-editor.test.tsx`, `channel-posts.test.tsx`: CHU-1…7, all list/verb/dialog states, stale check, rename, URL-selected posts, paging, unknown codes, reader without manage |
| New `src/lib/channels-search.ts` | New `channels-search.test.ts`: CHR-1/2, UUID channel, state and Back preservation; shape-only import |
| New `src/routes/admin.channels.tsx` | New `admin.channels.test.tsx`: section/permission/head; CHU proves view |
| New `src/features/admin-inbox/holds-page.tsx`, `hold-action.tsx` | New `holds-page.test.tsx`, `hold-action.test.tsx`: HLD-1…6, Standing/Released, links, staff-only reasons, null historical target, reason limits, step-up cancelled/refused/completed, keyset pages |
| New `src/routes/admin.inbox_.holds.tsx`; `src/features/admin-inbox/inbox-frame.tsx`, `inbox-tabs.tsx` | New `admin.inbox_.holds.test.tsx`, existing `inbox-tabs.test.tsx`: section/door/head and Reports area links, no borrowed permission |
| `src/features/admin-inbox/case-view.tsx`, `conversation-view.tsx`, `src/features/admin/users/user-detail.tsx` | Existing `support-page.test.tsx`, `conversations-page.test.tsx`, `user-detail-states.test.tsx`: one Hold this record action per record with own door; identity/record read stays authoritative |
| New `src/features/admin-channels/channel-objection.tsx` | New `channel-objection.test.tsx`: CHO-1…3, both permitted actions, reason, second sign-in, nothingChanged, no guessed objection flag |
| `src/features/admin/sections.ts`, `rail-items.ts` | Existing section/rail tests and LXK: siteChannels, inboxHolds, group/icons, all records covered |
| `src/features/shops/shops-service.ts`, `shop-activity.tsx` | Update `shops-service.test.ts`, `shop-page.test.tsx`: by_staff strict boolean, staff actor label with actor null, normal actor unchanged |
| `src/features/messages/messages-service.ts`, `conversation-row.tsx` | Update `messages-service.test.ts`; new `conversation-row.test.tsx`: assignee_me read, You from returned fact in both shop scopes, never inferred from name or mine filter alone |
| `src/features/admin-notices/notice-control-page-states.test.tsx` | Split NCP-1 into loading/channels/kinds assertions without dropping any; each stays below half its existing timeout; update manifest references if ids split |
| `src/features/admin-monetisation/use-monetisation-error.ts`, `src/features/admin-ai/ai-refusals.ts`, `src/features/admin-categories/category-refusals.ts` | Existing `use-monetisation-error.test.ts`, new `ai-refusals.test.ts`, existing `category-refusals.test.tsx`: non-refusal report exactly once, no report of known refusal/cancel, visible refusal unchanged |
| `src/i18n/locales/en-base.ts`, `en-admin.ts`, `en-member.ts`, `en-guide.ts` | Inventory below plus word/layer/guide censuses; supplied Amharic |
| `docs/features/staff-desks.md`, `docs/features/site-channels.md` | Describe topics, placement, channels and holds; channel doc's store typo corrected to `channel_objections`, verified at migration 20261227110200:125 |
| `scripts/conformance/user-facing-manifest.txt` | Ruled rows below, every new control covered |

Every list uses DataTable, its toolbar, columns, pagination and existing reader/error slots. Full-list doors (`admin_help_topics`, `admin_desk_answers`, `admin_site_channels`) use DataTable's local paging; **posts, Help requests and holds use server keyset pages**, no invented totals or slicing. Every column defines its key and cell together. One editor per move uses Field and existing dialog anatomy; reasons use SafetyConfirm's 10–280 check. UI permission switches name the actual door; the server alone authorizes. No model call, new database/table read, private endpoint, credential or dependency is introduced.

## 2. English strings — keys, layers and complete proposed values

Stable permission/resource, section, notice-event and mail-event ids stay. Values change at their existing catalog keys where that identity is a contract. New UI meanings use new keys. No Amharic is authored; no runtime topic/name/answer/market/service label is compiled into English. Existing common loading, Retry, Save, Cancel, Columns, pagination, On/Off, language and country labels are reused, not duplicated.

### Turn 1: existing values to replace

| Layer | Key | English |
|---|---|---|
| base | `footer.contact` | Help |
| base | `auth.deactivated` | Your account is deactivated and you have been signed out. Contact us if you think this is a mistake. |
| base | `post.refusal.aliasRole` | That name could mislead buyers. Choose another name. |
| base | `admin.nav.group.inbox` | Help |
| base | `admin.nav.alert.casesOverdue` | Late help requests wait in Help. |
| base | `admin.section.inbox.title` | Help requests |
| base | `admin.section.inbox.body` | Help requests from people. Take one, answer it, close it. |
| base | `admin.section.inboxAnswers.title` | Help answers |
| base | `admin.section.inboxAnswers.body` | Help answers and topics, in every language of the site. |
| member | `head.contact.title` | Help · ethio.com |
| member | `head.contact.description` | Find Help answers by topic, or contact ethio.com. |
| member | `contact.intro` | Find your answer by topic. If you need more help, contact us. |
| member | `contact.introNone` | Contact us and we answer you. |
| member | `contact.questions.title` | Help answers |
| member | `contact.questions.failed` | The Help answers could not be loaded. |
| member | `contact.write.title` | Contact us |
| member | `contact.write.ask` | Didn't find your answer? |
| member | `account.deactivatedBanner` | Your account is deactivated. Contact us. |
| member | `messages.refused.accountDeactivated` | Your account is deactivated. Contact us. |
| member | `messages.block.body` | They can't message you about any ad. You can still read this conversation. Only ethio.com can undo a block. |
| member | `requests.author.support` | ethio.com |
| member | `requests.author.assistant` | ethio.com, automatic answer |
| member | `notices.tells.caseAnswered` | ethio.com answered your help request. |
| member | `notices.event.caseAnswered` | ethio.com answered your help request. Open it to read the answer. |
| member | `notices.kind.supportCase` | Help requests |
| member | `notices.tells.supportCase` | A person sent a help request. |
| member | `admin.safety.notices.event.supportCase` | A new help request is waiting. |
| member | `notices.tells.standingCase` | A report needs a person's decision. |
| member | `admin.safety.notices.event.standingCase` | A report about a person waits for a decision. |
| admin | `admin.roles.perm.resource.support` | Help requests |
| admin | `admin.roles.perm.action.answers` | Help answers |
| admin | `admin.roles.perm.help.support.view` | See help requests and their drafted answers. |
| admin | `admin.roles.perm.help.support.work` | Take, answer, hand over and close help requests, and mark their drafted answers. |
| admin | `admin.roles.perm.help.support.answers` | Keep Help answers and topics, and see the writer's level, notes, trial questions and proposals. |
| admin | `admin.roles.perm.help.impersonation.use` | See another person's profile and ads as they see them, to help them. |
| admin | `admin.ai.feature.desk_assistant` | Help assistant |
| admin | `admin.ai.about.desk_assistant` | Sorts new help requests and answers a help question with a Help answer when one fits. |
| admin | `admin.operations.jobs.name.cases_prune` | Closed request clean-up |
| admin | `impersonation.reasonPlaceholder` | Help request reference |
| admin | `impersonation.readOnlyNote` | Read-only Help view — you are seeing this account's data, not acting as this account. No action here can change their data. |
| admin | `admin.inbox.support.col.last` | Last message |
| admin | `admin.inbox.reports.does.nothing` | Nothing changes for this person. The report closes. |
| admin | `admin.inbox.reports.does.fine` | The message stays as it is. The report closes. |
| admin | `admin.inbox.answers.error.question` | Write a question of 1 to 280 characters that can make a key. |
| guide | `admin.inbox.support.guide.what` | Help requests people sent to a desk, the newest message first. |
| guide | `admin.inbox.support.guide.col.last` | When the last message was written. |
| guide | `admin.inbox.reports.guide.how` | Open a report, read what it is about, choose a decision and give your reason. |
| guide | `admin.inbox.reports.guide.col.person` | The person the report is about; Appeal when an appeal waits. |
| guide | `admin.inbox.answers.guide.what` | Help answers, one row for each language, and their topics. |
| guide | `admin.inbox.answers.guide.next` | Answer the help requests. |
| guide | `admin.inbox.answers.guide.col.answer` | The Help answer people read. |
| guide | `contact.guide.what` | Help answers by topic, and a form to contact us. |
| guide | `contact.guide.part.questions` | Choose a topic, then open an answer. Search finds words in the answers. |
| guide | `contact.guide.part.form` | Didn't find your answer? Press Contact us and send your help request. |
| guide | `accountRequests.guide.part.request` | Your messages and our answers, in order. |
| guide | `accountRequests.guide.part.write` | Write again in the box under the messages while the request is open. |
| mail | `mail.case.reply.subject`, `mail.cases.answered.subject` | ethio.com answered your help request |
| mail | `mail.staff.support_case.subject` | A new help request is waiting |
| mail | `mail.staff.support_case.body` | A new help request is waiting in Help. Open it to take it. |
| mail | `mail.staff.privacy_case.body` | A new privacy request is waiting in Help. Open it to take it. |
| mail | `mail.staff.legal_case.body` | A new legal request is waiting in Help. Open it to take it. |
| mail | `mail.staff.standing_case.subject` | A report waits for a decision |
| mail | `mail.staff.standing_case.body` | A report about a person is waiting in Reports. Open it to decide. |
| mail | `mail.bot.other` | Nobody reads messages sent here. Contact us on ethio.com/help |

`contact.title` already says Contact us and `nav.help` already says Help. My requests, New request, existing form labels and confirmation subjects stay. Alphabet uses of letter, a device that supports tapping, and Move to inbox are not Help vocabulary. Section searchKey synonyms deliberately contain retired search words but are metadata, not a displayed string.

### Turn 1: added values

| Layer | Key | English |
|---|---|---|
| base | `admin.nav.group.reports` | Reports |
| member | `help.topics` | Help topics |
| member | `help.allTopics` | All topics |
| member | `help.answerCount.one` | {count} answer |
| member | `help.answerCount.other` | {count} answers |
| member | `help.search` | Search Help answers |
| member | `help.search.none` | No answer found. |
| member | `help.changeTopic` | Change |
| member | `help.missingPlace` | A place is missing from the lists |
| member | `requests.closesAt` | This request closes on {date} if nobody writes. |
| member | `telegram.title` | Get your notices in Telegram |
| member | `telegram.connect` | Connect Telegram |
| member | `telegram.starting` | Opening Telegram… |
| member | `telegram.start` | Press Start in Telegram. This link works until {time}. |
| member | `telegram.started` | I pressed Start |
| member | `telegram.connected` | Connected since {date} |
| member | `telegram.disconnect` | Disconnect |
| member | `telegram.disconnect.title` | Disconnect Telegram? |
| member | `telegram.disconnect.body` | Your notices will no longer arrive in Telegram. |
| member | `telegram.notOpen` | Telegram notices are not open yet. |
| member | `telegram.readFailed` | Your Telegram connection could not be read. |
| member | `telegram.failed` | Your Telegram connection could not be changed. |
| admin | `admin.inbox.support.col.topic` | Topic |
| admin | `admin.inbox.support.filter.topic` | Topic |
| admin | `admin.inbox.support.filter.allTopics` | All topics |
| admin | `admin.inbox.case.closesAt` | This request closes on {date} if nobody writes. |
| guide | `admin.inbox.support.guide.col.topic` | The Help topic the person wrote from. |

Existing channel vocabulary already supplies Telegram's column name. No topic/question fallback success notice is added: the person is not asked to send again.

### Turn 2: added values

Prefixes in this table denote full keys, not additional layers. Each listed suffix is one key.

| Layer / prefix | Suffix = English |
|---|---|
| base / `admin.section.siteChannels.` | `title` = Our channels; `body` = Keep our channels, check them and read their posts. |
| base / `admin.section.inboxHolds.` | `title` = Holds; `body` = Records kept from erasure, and the reasons they were released. |
| admin / `admin.inbox.answers.` | `view.answers` = Answers; `view.topics` = Topics; `col.topic` = Topic; `col.order` = Order; `col.markets` = Markets; `filter.topic` = Topic; `filter.allTopics` = All topics; `placement` = Change placement; `placement.title` = Place this answer; `placement.staffOnly` = Staff only, not on the Help page; `placement.step` = Button's page; `placement.button` = Button's words; `placement.pair` = Give a page and button words in every language of this answer, or leave both empty.; `placement.path` = Use a path of our own site beginning with one /. |
| admin / `admin.inbox.topics.` | `title` = Topics; `new` = Add topic; `change` = Change topic; `find` = Find a topic; `empty` = No Help topics.; `noneFound` = No topic found.; `read` = The Help topics could not be read.; `saved` = The Help topic was saved.; `col.name` = Name; `col.kind` = Kind; `col.answers` = Answers; `col.markets` = Markets; `col.order` = Order; `col.on` = State; `name` = Topic name; `kind.help` = A question or a problem; `kind.privacy` = Personal data; `kind.place` = A missing place; `everyMarket` = Every market; `error.name` = Give a name in the site's main language, up to 60 characters.; `error.order` = Choose a whole number from 0 to 10000.; `error.taken` = A topic already has this key. Change that topic instead.; `error.value` = Check the topic's names, kind, order and markets. |
| admin / `admin.channels.` | `new` = Add channel; `change` = Change channel; `find` = Find a channel; `empty` = No channels.; `noneFound` = No channel found.; `read` = The channels could not be read.; `saved` = The channel was saved.; `check` = Check; `checked` = The channel was checked.; `switchOn` = Switch on; `switchOff` = Switch off; `posts` = Posts; `back` = All channels; `col.name` = Name; `col.market` = Market; `col.category` = Category; `col.place` = Place; `col.language` = Language; `col.on` = State; `col.checked` = Last good check; `col.posted` = Posted; `col.marked` = Marked sold; `col.removed` = Removed; `col.failed` = Failed; `col.failure` = Last failure; `sevenDays` = Last seven days; `nameHelp` = Use the channel's Telegram name without @.; `allCategories` = All; `wholeMarket` = The whole market; `error.name` = Use 5 to 32 letters, numbers or underscores, starting with a letter, without @.; `error.taken` = This channel name is already on the list.; `error.notChecked` = Check the channel first.; `error.gone` = This channel is no longer here.; `error.value` = Check the market, category, place and language.; `error.provider` = The channel could not be checked. Try again.; `check.notFound` = The channel could not be found.; `check.notChannel` = This is not a channel.; `check.notAdmin` = The bot is not a channel administrator.; `check.cannotPost` = The bot cannot post in this channel.; `check.cannotEdit` = The bot cannot edit posts in this channel.; `check.cannotDelete` = The bot cannot remove posts in this channel. |
| admin / `admin.channels.posts.` | `empty` = No posts in this channel.; `read` = The posts could not be read.; `col.ad` = Ad; `col.state` = State; `col.failure` = Failure; `col.at` = When; `state.queued` = Queued; `state.posted` = Posted; `state.marked` = Marked sold; `state.removed` = Removed; `state.skipped` = Skipped; `state.failed` = Failed |
| admin / `admin.channels.objection.` | `stop` = Don't post this person's ads; `allow` = Allow posting again; `stopBody` = This person's ads will leave our channels, and no new ones will be posted.; `allowBody` = This person's ads may be posted in our channels again.; `saved` = The posting choice was saved. |
| admin / `admin.inbox.holds.` | `scope` = State; `standing` = Standing; `released` = Released; `empty` = No standing holds.; `emptyReleased` = No released holds.; `read` = The holds could not be read.; `col.kind` = Record; `col.reason` = Reason; `col.by` = Set by; `col.at` = Set on; `col.released` = Released on; `col.releaseReason` = Release reason; `kind.conversation` = Conversation; `kind.case` = Help request; `kind.person` = Person; `set` = Hold this record; `setBody` = A held record is not erased, whatever its age.; `release` = Release; `releaseBody` = This hold will no longer prevent erasure.; `reason` = Reason; `setDone` = The record was put on hold.; `releasedDone` = The hold was released.; `error.gone` = This hold is no longer here.; `error.unchanged` = This hold has already changed. |
| member / `shop.activity.staff` | ethio.com staff |
| member / `shop.messages.you` | You |

Guide additions (guide layer; full keys are prefix + suffix):

- `admin.inbox.answers.guide.col.topic` = The topic, or staff only when the answer has no topic.
- `admin.inbox.answers.guide.col.order` = The answer's order inside its topic.
- `admin.inbox.answers.guide.col.markets` = The markets where the answer is shown, or every market.
- Replace `admin.inbox.answers.guide.how` = Choose Answers or Topics. Keep each answer's text by language and its placement once for all languages. Switch a topic off instead of deleting it.
- `admin.inbox.topics.guide.what` = Topics that group the Help answers.
- `admin.inbox.topics.guide.how` = Add or change the names, kind, order and markets. The site's main language is required. Switch a topic off to stop showing it.
- `admin.inbox.topics.guide.next` = Keep the Help answers.
- `admin.inbox.topics.guide.col.name` = The topic's name in the reader's language, then the main language.
- `admin.inbox.topics.guide.col.kind` = The kind of help request this topic opens.
- `admin.inbox.topics.guide.col.answers` = How many answer keys belong to the topic.
- `admin.inbox.topics.guide.col.markets` = Where the topic is shown, or every market.
- `admin.inbox.topics.guide.col.order` = A lower number comes first.
- `admin.inbox.topics.guide.col.on` = On topics are shown on Help.
- `admin.channels.guide.what` = Our channels, their checks and the last seven days of posts.
- `admin.channels.guide.how` = Save a channel off, check it, then switch it on after a good check within 24 hours. Posts opens that channel's history.
- `admin.channels.guide.next` = Read the holds.
- `admin.channels.guide.col.name` = The channel's public name without @.
- `admin.channels.guide.col.market` = The market whose ads it posts.
- `admin.channels.guide.col.category` = One category, or all categories.
- `admin.channels.guide.col.place` = One place, or the whole market.
- `admin.channels.guide.col.language` = The language of its posts.
- `admin.channels.guide.col.on` = Whether posting is switched on.
- `admin.channels.guide.col.checked` = The last good check of this name.
- `admin.channels.guide.col.posted` = Posts made in the last seven days.
- `admin.channels.guide.col.marked` = Posts marked sold in the last seven days.
- `admin.channels.guide.col.removed` = Posts removed in the last seven days.
- `admin.channels.guide.col.failed` = Posts that failed in the last seven days.
- `admin.channels.guide.col.failure` = The last failure, in words when known.
- `admin.channels.posts.guide.what` = The posts of this channel, newest first.
- `admin.channels.posts.guide.how` = Open an ad to see it. Previous and Next read one page at a time.
- `admin.channels.posts.guide.next` = Return to the channels.
- `admin.channels.posts.guide.col.ad` = The ad, or no link if it no longer exists.
- `admin.channels.posts.guide.col.state` = What became of this post.
- `admin.channels.posts.guide.col.failure` = Why it failed, when known.
- `admin.channels.posts.guide.col.at` = When the post record was made.
- `admin.inbox.holds.guide.what` = Records kept from erasure by staff.
- `admin.inbox.holds.guide.how` = Choose Standing or Released. Release asks for a reason. Set a hold on the conversation, request or person's own page.
- `admin.inbox.holds.guide.next` = Read the reports.
- `admin.inbox.holds.guide.col.kind` = The record held, with its link when it still exists.
- `admin.inbox.holds.guide.col.reason` = Why the record was held; staff alone read it.
- `admin.inbox.holds.guide.col.by` = Who set the hold.
- `admin.inbox.holds.guide.col.at` = When it was set.
- `admin.inbox.holds.guide.col.released` = When it was released, if released.
- `admin.inbox.holds.guide.col.releaseReason` = Why the hold ended.

Unknown channel/service/post/hold codes remain plain text; no guessed mapping. Known inherited reason/gate/notChanged refusals reuse existing admin strings. No new per-feature refusal parser.

## 3. Section, view, route and registration records

- Preserve section ids `inbox`, `inboxAnswers`, `inboxReports`, `inboxDecisions`, `inboxConversations`, their addresses, permission/resource ids and test ids. Existing group id `inbox` becomes displayed Help, containing `inbox`, `inboxAnswers`. Add group `reports` displayed Reports before `services`, containing reports, decisions, conversations, then holds. Existing area-link ids stay; partition the area's links by group rather than leave a cross-group Inbox row; Notifications stays its current destination. Answers/Topics is an address view above one table, not a second console or new section.
- Add `siteChannels`: path `/admin/channels`, group `services`, door `admin_site_channels`, base title/body keys above; rail icon `Radio`. Add `inboxHolds`: path `/admin/inbox/holds`, group `reports`, door `admin_holds`, base title/body keys above; rail icon `LockKeyhole`; reports group icon `Shield`. Add these keys to the exhaustive section/group icon records.
- `/help`: member layer (as current Contact), canonical /help and translated head. `/help/confirm`: member layer, noindex, no mutation on opening. Legacy /contact routes redirect with **all** query parameters and hash preserved; public APIs and confirmation mail's old address remain valid.
- `contact-search.ts`: topic plus about/form choice; `inbox-search.ts`: requests topic, Answers/Topics view, answer topic filter, holds scope; new `channels-search.ts`: channel UUID, optional post state. Only shape/check imports reach route-entry closures; no service/schema shaper/table import in validateSearch or head. Admin children inherit the existing signed-in Admin guard and layers; no own getSession.
- `PUBLIC_PAGES`: /help and /help/confirm names; Account `ac-help` owns /help while /account/requests keeps My requests; legacy names retained for redirect transition. Footer's existing key/testid points to /help.
- Query keys: public Help keyed by applied language and `locationCountry`; staff topics, answer lists and holds under existing auth-derived Inbox root; channels/posts under a new auth-derived admin channels root; Telegram under auth-derived notices root. No sensitive URL/code/reason in query keys. Topic text and requests are read through the named feature services only.
- Guide prefixes added: `admin.inbox.topics`, `admin.channels`, `admin.channels.posts`, `admin.inbox.holds`; existing Contact and Help answers guide prefixes retained.

Every section gets searchKey; proposed metadata (no UI string):

```text
listings: ads, adverts, posts
screening: review, queue, listings
inbox: support, contact, ticket, question, inbox
inboxAnswers: FAQ, common questions, topics
inboxReports: reports, breaches, appeals
inboxDecisions: AI, decisions, review
inboxConversations: messages, conversations, chat
inboxHolds: holds, records, retention
siteChannels: channels, Telegram, posts
safety: overview, screening, safety
safetyExceptions: exceptions, screening
safetyLog: decisions, log, screening
safetyReadings: readings, screening
safetyNotices: notices, notifications
safetyDials: dials, limits, screening
safetyPolicy: policy, rules, screening
safetyWords: words, judge, screening
safetyLanguages: languages, models, trials
safetyQuality: quality, scores, tests
safetyStop: emergency, stop, screening
ai: AI, providers, features
users: people, users, accounts
roles: roles, permissions, access
categories: categories, catalog
attributes: attributes, fields, definitions
images: images, pictures, categories
search: search, names, letters, numbers
locations: places, locations, areas
countries: countries, markets
monetisation: pricing, prices, products, credits
translations: translations, languages, words
legal: legal, terms, privacy, agreements
operations: operations, jobs, health
errors: errors, failures, reports
audit: audit, security, history
noticeControl: notifications, channels, notices
```

Lines required from the supervisor before builds:

1. Exact Amharic for each changed/new English key, in its named layer. Stable dynamic permission/mail keys need the ruling to expressly allow value replacement if D5 is interpreted as requiring key retirement; no permission or event id will be renamed.
2. Exact budget rows/comments for `/help`, `/help_/confirm`, `/admin/channels`, `/admin/inbox_/holds`, and resulting legacy redirect rows; measured affected page ceilings and any MUST_NOT_CARRY marker. No estimate is offered as a measurement.
3. Exact crawl rows replacing FCR-107 /contact, FCR-108 /contact/confirm, FCR-109 member /contact, plus new channels and holds rows with allocated ids and audiences; exact breadcrumb e2e hunk. These files remain closed until that ruling.
4. Exact `admin-guides.test.ts` guided-prefix additions; it is closed by this brief. User-facing manifest rows are proposed below; no allowlist additions.
5. Route generator output is accepted as generated, never handwritten. No manual generated door map/types edits, even to reconcile #275.

## 4. User-facing manifest rows

Proposed rows follow `id | tests | description`; reuse current screen numbers. New screen numbers A49/A50 and test prefixes are proposals subject to the supervisor's allocation. Existing ids not listed here keep their cases; changed wording in their descriptions follows item 0. Each component test title carries its row ids, and asserts **all** cases of its row, not just its title. Existing non-task rows are not wholesale reworded.

```text
screen S26 | /help | Screen 26 — Help: help.tsx → contact-page.tsx, help-topics.tsx, common-questions.tsx, help-search-results.tsx and contact-form.tsx
S26.1 | HLP-1,HLT-1,HLT-2 | One help_page read in the applied language and viewing market; topic cards name the topic and answer count; loading, none, one and many; missing-language answers keep their returned language; malformed and failed reads say so with Retry and the form available
S26.2 | HLP-2,HLT-3,HST-1 | A topic opens at ?topic= with All topics; Back returns to topics; answers open in place as plain text; one returned step button leads on; a Contact step opens the form in place; an empty topic goes straight to the form
S26.3 | HLP-3 | The form's selected topic supplies help/privacy/place; member place form keeps country/place facts and the help form still offers A place is missing from the lists; Change opens topics without losing typed words
S26.4 | HLP-4 | Contact us sends once: member case_open, visitor contact route, topic and last read question included; subject/message/email and original sent/refused/confirmation states retained; no duplicate client id
S26.5 | HLP-5 | A badValue:topic or badValue:question sends once more without both metadata values, same client id and words, no second question to the person; any further failure stays visible with Retry
S26.6 | HLP-6,HLS-1,HLS-2,HLS-3 | Search matches questions and answer words locally; each result names its topic and opens its answer; no result says No answer found. and offers Contact us; typing makes no extra read
S26.7 | HLR-1,HLP-7 | Help footer and New request destinations, one Account owner, /contact redirect retaining complete query; ?about= still opens the form; New request opens the form, plain /help opens topics
S26.8 | HLP-8 | Title and trail say Help, My requests and New request at their proper places; no Help tabs; a visitor and member at 360/768/1280
S26.9 | HLP-2,HLP-3 | Didn't find your answer? and Contact us remain under topic answers; opening the form does not hide the answers' failure or lose typed words
S26.10 | CTP-15 | Existing off-site-link refusal and same-site permission stay; no link is sent on refusal
screen S27 | /help/confirm | Screen 27 — confirmation page; /contact/confirm is its query-preserving redirect
S27.1 | HLR-2 | Opening does not confirm; token removed at /help/confirm and held only in page state; no link drawn
S27.2 | CCP-1 | Confirm posts once to the existing public confirm API; identical success sentence retained
S27.3 | CCP-2 | Failed call keeps token for retry
S27.4 | CCP-3 | Missing token says so, no button/call
S28.2 | RQP-3,LXD-3 | Request subject and topic name/fallback, conditional closes_at sentence, existing facts/state/day/messages/seen/failed/gone states; authors You, ethio.com, ethio.com automatic answer
S28.7 | RQP-8 | New request on list and closed request opens /help's form; My requests remains the list's name
S6e.4 | FTL-1 | Existing footer links and ids retained; footer-contact says Help and points to /help
A43.1 | LXK-1,IBT-1,IBT-2 | Help group contains Help requests and Help answers; Reports contains reports, decisions, conversations and holds, before AI and safety; each section/area link keeps its own door and stable id
A43.4 | SUP-1,LXD-1 | Existing keyset request list additionally shows Topic; Topic filter from admin_help_topics only for its reader; otherwise plain topic key, no filter or forbidden read; topic preserved in address and Back
A43.5 | SUP-2,LXD-3 | Existing request detail adds topic name/fallback beneath subject and closes_at sentence only when set; existing staff facts/messages/actions unaffected
A43.11 | HLD-4 | Hold this record on a request, for admin_hold_set's reader: reason 10–280, line A held record is not erased, whatever its age.; cancelled/refused/completed second sign-in; no phantom success
A46.8 | HLD-5 | Hold this record on a conversation: same reason/permission/second-sign-in cases, no additional conversation text cached
A47.1 | LXQ-1,LXQ-2 | Help answers view keeps existing table and actions; Topic, Order, Markets columns and topic filter; empty, loading, failed/malformed with Retry; readers without change rights see no verbs
A47.5 | LXQ-3,LXT-1 | Answers and Topics views in the address; Topics lists name, kind, answer count, markets, order and On/Off with shared table controls and Guide; Back/reload retains view
A47.6 | LXT-2,LXT-3,LXT-4,LXT-5 | Add/change topic in one editor, all stored languages and markets preserved; required base name at most 60 characters, generated key and duplicate protection; kinds and sort bounds; off not delete; cancelled/refused/saved states
A47.7 | LXP-1,LXP-2,LXP-3,LXP-4 | One placement editor per answer key: topic or staff-only, order, markets, local step, all answer languages' button words; unpaired step/words refused before call; save once through guard, refusal stays, all languages preserved
screen A49 | /admin/channels | Our channels, siteChannels, services group; channels-page.tsx
A49.1 | CHU-1,CHU-2 | Own reader gate, headings/Guide/toolbar/Columns/pages; channel name/market/category/place/language/state/check/seven-day counts/last failure; empty/one/more/failed/malformed; no private chat/token/code fields
A49.2 | CHU-3,CHU-4 | Add/change full channel row; public name without @, market/category/place/language; good or refused save and cancelled second sign-in; existing fields never dropped
A49.3 | CHU-5,CHU-6 | Check reads checked true/false and words for what bot cannot do; Switch on offered only after good check within 24h of same name; renamed/stale/failed check never grants it; channelNotChecked own words; Switch off and reader-without-manage
A49.4 | CHU-7,CHR-1 | Posts opens ?channel= in place, ad link or none, state/failure/date, server keyset pages, empty/error/Retry/Back; unknown codes plain
screen A50 | /admin/inbox/holds | Holds, inboxHolds, Reports group; holds-page.tsx
A50.1 | HLD-1,HLD-2,HLD-3 | Standing initially, Released choice in address; record link, staff-only reason, set by/time, release reason/time; null historical item has no link; keyset pages/Guide/Columns; empty/loading/failed/malformed/Retry; no write for view-only reader
A50.2 | HLD-6 | Release with reason and SafetyConfirm; limits, second-sign-in cancelled/refused/saved, row stays historically; already released/gone refusal in words
A6.14 | HLD-4,CHO-1,CHO-2,CHO-3 | Person page adds Hold this record under legal_requests:work and posting-objection actions under privacy_requests:work; reasons, second sign-in, refused/unchanged/saved; no assumed objection state
S29.11 | SHP-U7 | Shop history by_staff shows ethio.com staff even with null actor; ordinary actors still use their name/fallback
S29.12 | MSG-U8 | Shop conversation assignee_me says You in either scope; false uses returned assignee, never inferred by matching name
S9.14 | TGC-1,TGC-2,TGC-3 | Notification settings' Telegram card hidden when unavailable/unlinked, visible for an existing link even if shut; status failure says so with Retry; one card on account/seller/shop settings
S9.15 | TGC-4,TGC-5 | Connect Telegram asks start once, safe new tab with noopener, no stored/logged URL/code, expiry sentence; I pressed Start reads again; pending prevents duplicate presses; notOpen/dial/generic refusals
S9.16 | TGC-6,TGC-7 | Connected since date, Disconnect confirmation and refusal; Telegram preference column only for linked status, still from the returned channel rows; empty preferences do not hide the card
```

Before ruling these rows, bind existing CTP/CCP/RQP/SUP ids to their actual assertions rather than claim a renamed or unavailable id. S9/A6/S29 suffixes need supervisor allocation in their neighbours. Split NCP-1 references on A42.2/A42.3 to the new loading/channel/kind test ids with all existing cases retained. No browser range is claimed by these component tests; e2e remains Cursor's scope.

## 5. Reader census and required expectation changes

### `help_answers`

Runtime readers: `src/features/contact/contact-service.ts:78`, `common-questions.tsx:12` (contract comment), `contact-refusals.ts:53`; indirect read holder `use-help-answers.ts:5`. Tests: `contact-service.test.ts:94,103` and page tests mocking that service. Update these to help_page and topic shape. Other records: `docs/features/staff-desks.md:169,171`, `user-facing-manifest.txt:483`. Generated/catalog records remain untouched: `src/integrations/supabase/types.ts:11760`, `src/lib/door-codes.generated.ts:988`, `scripts/doors/manifest.txt:298`, `scripts/public-surface-allowlist.txt:384`. No e2e runtime reader of help_answers was found by git grep; `e2e/help-page.spec.ts` already exercises help_page and topic arguments.

### `/contact` page address versus unchanged APIs/import paths

Page address readers to move: `app-footer.tsx:10,12,25`; `app-footer-links.test.tsx:40`; `menu-current.ts:98`, `menu-current.test.ts:72–76,146–150`; `config/panels.ts:158,194–195`, `panels.test.ts:85,92`; `breadcrumbs-trails.test.tsx:97,155`; `account/paused-section.tsx:104`, its test:222; `contact/new-request-link.tsx:11`; `requests-page.tsx:18`, its tests:136,164,318; `contact-confirm-page.tsx:31`, its test:55; `routes/contact.tsx:9,16`, `contact_.confirm.tsx:11`; `en-mail.ts:109`; `docs/features/staff-desks.md:46,169–173`; manifest S6e.4, S11.16, S26/S27/S28.1. Migration steps at `20261227111000:333–338` explicitly contain `/contact?topic=safety`: interpret those as form steps, do not rewrite migration data.

Closed page-address readers: `e2e/breadcrumbs.spec.ts:214`; crawl `e2e/helpers/crawl-pages.ts:50,51,61`; `src/server/desk/case-mail.ts:23`; `src/server/sitemap.ts:23`, `src/routes/sitemap.test.ts:225`; `src/routes/api/public/contact.test.ts:191,193,234,238`; budget rows `scripts/route-budgets.mjs:170,172`. The old mail URL works through redirect; sitemap primary-address correction needs Cursor's closed-path ruling.

Unchanged API callers/contracts: `contact-service.ts:116,138`, its tests:157,180; `e2e/staff-inbox.spec.ts:223`; public route sources/tests, schemas/contact imports, generated permission route records, dial comments, screening-hook list and e2e selection patterns. `/features/contact/...`, ad contact module imports, price mode contact and contact-detection imports are **not** page URLs and do not move. Link sample `scripts/conformance/link-samples.ts:63` is intentionally foreign-host evidence, not navigation; remains.

### Retired displayed-word readers

- Titles/menu/purpose: `routes/admin.inbox.tsx:17`, `admin.inbox_.answers.tsx:12`; `admin-inbox/support-page.tsx:56,254`, `answers-page.tsx:63,233`, `inbox-tabs.tsx:13,41`, `admin/sections.ts:122,155`; tests `support-page.test.tsx:188`, `inbox-tabs.test.tsx:52,56,77,81,87`, `rail-items.test.ts:13,36–90`.
- Public Help: `contact-page.tsx:46,51,62`, `common-questions.tsx:21,35`, `contact-refusals.ts:51`, `routes/contact.tsx:21`; `contact-page.test.tsx:100,141,148,397,410–415`; author map `request-words.ts:23–25` and `requests-page.test.tsx:213–215`.
- Closed accounts: `routes/auth.tsx:634`, `features/auth/deactivated.ts:14` (closed, key preserved), `routes/settings.tsx:439`, `settings-states.test.tsx:160`; `messages/message-refusals.ts:33`, `conversation-confirm.tsx:84`; e2e `auth-signout.spec.ts:647,686`, `admin-users.spec.ts:259` read the catalog, so new values travel without selector rewrites.
- Notices: `notices/notice-words.ts:120,225,229–230,295,366,370`; tests `notice-row.test.tsx:122`, `notice-words.test.ts:280,292`; no event id is renamed.
- Permission names/help are dynamic: `admin/roles/permission-matrix.tsx:89–92,111–115` builds `admin.roles.perm.{resource|action}.*` and `admin.roles.perm.help.<resource>.<action>`, with `features/permissions/permission-help.test.ts` census. Lack of literal-key rg matches is not lack of readers.
- AI feature words: `admin-ai/ai-service.ts:86,108`, `ai-spend-days.test.tsx:73`. Job name: `admin-operations/job-names.ts:13`.
- Help view words: `admin/impersonation/impersonation-starter.tsx:95,116`, `impersonation-view.tsx:185`, `admin-listings/listing-page.tsx:976`, `listings-page.tsx:829` read the catalog; only word values change, no listing/impersonation behavior.
- Desk text: `support-page.tsx:244`; `report-decide.tsx:51,79,92`; `answer-editor.tsx:87`, `inbox-refusals.ts:175`. Guide words are read dynamically by PageGuide/DataTable from prefixes on `contact-page.tsx:18–19`, `requests-page.tsx:18–19`, `support-page.tsx`, `answers-page.tsx`, `reports-page.tsx`; no literal guide-key match is evidence of no reader.
- Mail: `server/mail/case-reply.ts:9,21,38`, `server/desk/case-mail.test.ts:76` and dynamic event reader `server/mail/mail-words.ts`/render. Telegram test `routes/api/public/telegram.test.ts:212` compares enMail dynamically, so its expectation follows the changed value; no closed test edit needed there. `i18n/mail-words.census.test.ts` inventories keys, not the old Contact URL: unchanged.
- Generic vocabulary exemptions: legal text readers and Move to inbox unchanged. Alphabet/format uses of letter, package-key character rules and a device supporting tapping are unrelated. Seller saved-reply guide's common questions describe buyers, not Help, so `seller-settings-page-states.test.tsx:70` stays.

English retirement census has no key removals: stable keys keep their readers; new words are checked by meaning/prefix, including dynamic permission, mail and guide readers. Source comments, backend kind `case`, raw codes, test titles and ids are not displayed-word replacements.

## 6. Two-build-turn order and checks

1. Turn 1: naming and address records; strict Help read and topic/search flow; metadata recovery and request details; staff Topic column/filter; Telegram status/start/unlink/card/preferences; people-facing tests and manifest rows. Help sends to the existing desk destination, never a stand-in or new submission store.
2. Turn 2: staff Topics and answer placement; channels and posts; holds and three record actions; small fixes; guides, manifest and registration tests. Preserve full stored fields and completed reads while a save is refused.

For both turns: named component/service tests, related tests, English/Amharic layer and unread-key censuses, section/guide/table/manifest/test-id checks, format/lint, typecheck/build/budgets only as the exact build ruling says. Layout assertions at 360/768/1280 for changing layouts, role/name keyboard checks, both supplied languages where words change; list loading/empty/one/more/failure/refusal, new/change editors, permission failure versus no right, second-sign-in cancel/none/refuse/save, double-tap and historical target cases. No allowlist, timeout inflation, weakened assertion, browser test edit or direct local browser run under this plan. Failure crawl/browser proofs are supplied by Cursor's ruling, not falsely claimed from unit tests.

## 7. Confirmed code contradictions and limits

| Evidence | Difference from this task / required handling |
|---|---|
| `contact-service.ts:78–87`, `contact-page.tsx:30–34`, `common-questions.tsx:42–75` | Flat help_answers and local Write to us state, no topic/search/step; replace inside existing service/page as planned |
| `contact-search.ts:12–17` | Only privacy/place about accepted; topic and an explicit New request form entry missing |
| `contact-service.ts:93–107,124–126`, `contact-form.tsx:128–160` | No topic/question sent; recovery missing; visitor form has no kind/facts |
| `lib/schemas/contact.ts:25–40`, `routes/api/public/contact.ts:65–76`; migration `20261227111100:191–215` | Visitor API accepts topic/question but no kind or place facts; its writer always creates kind contact. **A true visitor privacy/place request cannot be implemented here without Cursor's closed intake/schema/database work.** Do not silently send place fields that the route drops. Topic context is supported; retain today's visitor intake until a ruling resolves this contract limit |
| `contact-service.ts:214–226,260–269`; `admin-inbox/inbox-service.ts:106–143,194–226` | Topic/question/closes_at returned by newest migration are not parsed; parse strict nullable fields, then render |
| Newest `my_case` and `admin_case` declarations (`20261227111200:211,240`) | They return topic **key**, not its name. Resolve names through the existing scoped Help read/public cache or permitted staff topics read; off/unknown/unavailable topic falls back to key. No invented topic name and no forbidden staff RPC |
| `support-page.tsx:204–250`, `inbox-service.ts:169–184`, `inbox-search.ts:17–32` | Topic column/filter/argument/address missing |
| `answers-page.tsx:26–34,183–230`, `inbox-service.ts:813–856` | No Topics view and placement fields absent, despite `admin_desk_answers` returning them; editor must round-trip them separately per answer key |
| `sections.ts:62,118–159`, `rail-items.test.ts:36–90` | One Inbox group/five pages and no searchKey; implement split and census, keep section/link ids |
| `notices-service.ts`, `notice-settings.tsx:75–80` | No Telegram status/start/unlink readers; empty preferences currently return before any independent card; keep card outside that early return |
| `admin/users/admin-users-service.ts` and `use-admin-users.ts` have no objection/hold-status field | No authority for a guessed objection/standing-hold toggle. Offer independently gated requested actions, let the door say nothingChanged, and refresh available reads; no new direct table lookup |
| `shops-service.ts:24–33,185–193`, `shop-activity.tsx:37` | Drops by_staff, null actor becomes departed-person label; use returned by_staff |
| `messages-service.ts:43–45,152`, `conversation-row.tsx:61–65` | Does not read assignee_me; You inferred from mine-filter fact rather than returned row; read exact fact |
| `notice-control-page-states.test.tsx:203–248` | NCP-1 still combines loading, channels and every kind; split preserving assertions |
| `use-monetisation-error.ts:32`, `ai-refusals.ts:63,96`, `category-refusals.ts:98` | INC-1946 reporting **already uses noteFailure** on generic failures. No missing-report claim; add specific non-refusal/refusal/cancel tests, change production code only if those expose a genuine gap |
| `server/sitemap.ts:23`, `server/desk/case-mail.ts:23` | Primary sitemap/mail constants still /contact. Redirect makes mail valid; sitemap canonical correction belongs to closed Cursor scope |

No live database values, deployed settings or third-party privacy/compliance were queried or claimed. The new-door grep given in the task returned no screen callers at this head. Migration declarations were read only; no migration tool opened.

## 8. K2 list

- Shared concern already served, but omitted fields: `contact-service.ts:78,93,214`, `admin-inbox/inbox-service.ts:169,194,813`, `shops-service.ts:185`, `messages-service.ts:139`. Fix in scope, never create parallel readers.
- Address ownership outside the route: `menu-current.ts:98`, `panels.ts:158,194–195`, footer:12, requests guide:18, paused link:104. Fix all in scope together; no special Help owner in a new component.
- Closed address paths: sitemap:23, case-mail:23, crawl:50–61, breadcrumbs e2e:214. Name for Cursor/ruling, do not touch.
- No second caller of the new Help/Telegram/channels/holds doors found in screen code by the specified grep. API channel check already exists; channels service calls it through callRoute, never reimplements provider access.
- No missing-report bypass confirmed in the three item-8 families: their shared noteFailure calls already exist. Retain them and prove behavior instead of writing another reporter.
- Documentation bypass only: `docs/features/site-channels.md` names channel_post_objections; schema names channel_objections. Correct that factual row in the requested feature document.
- Existing guide and permission words are dynamic readers; they must not be wrongly retired as unused after a literal-key-only search.

## 9. Shared paths with #275

The task states #275 changes one job-name line in `en-admin.ts`/`am-admin.ts` and generated door files. This plan shares those two word **files**, and changes `en-admin.ts:828` (`admin.operations.jobs.name.cases_prune`) for item 0. The exact #275 job key/hunk is not present in this checkout and was not independently obtained; do not claim a same-line collision or clean merge without that patch. Preserve #275's other job word when the supervisor supplies its exact hunk; resolve a real same-key edit in the ruling. Amharic comes from the supervisor, not this plan. Generated door files, permission maps, Supabase types and migrations are read-only in this lane; no shared generated hunk is edited. No pull request is opened or merged here.
