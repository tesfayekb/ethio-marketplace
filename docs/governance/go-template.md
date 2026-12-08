# The GO template and its census checklist

A GO (a task file for the executor) is written from this template, section by section, in this
order. Its census checklist is read by `scripts/conformance/briefs.test.ts` CF-BRIEF-15: the STEP 1
of the brief in force names every item below by its key word, or the STEP 1 or one of the brief's
rulings answers the item on a line `CENSUS-ITEM <key>: not applicable — <why>` (or `covered — …`,
`named …`). A new lesson is one new `CENSUS-ITEM` line here; the next GO must answer it. A brief
whose title says RECORDS TURN or RULES TURN (records-only or exact-copy-only) is exempt.

Before a GO is sent, the supervisor runs every law of `scripts/brief/go-laws.ts` on it against its
lock-exact clone:

```text
bun scripts/brief/check-go.ts <the GO's file> --root <the clone>
```

and the executor runs the same command at STEP 0 on the tree as saved, before any change, and pastes
its output into the census. After its checks it runs it again with `--at <the commit STEP 0 began
from>`: the tree laws read a snapshot of that commit (`git archive`, removed after), a COUNT that is a
git read runs in the repository, the allowlist and this template are read from `--root`, and the first
line names the commit. A finding that only a law THIS turn adds produces against this brief is expected output: name it in §11 and allowlist it with that reason; a brief is never edited after STEP 0. The laws a GO is written to:

- Every indented bullet of the premises item carries `SOURCE:` (the repository record read) or `OPEN:`
  (the question the census answers); an item with no bullet carries one of them, or `not applicable`
  (CF-BRIEF-25, S822).
- Every INC on a `COVERED HERE` line of a THE SYSTEM block, or on its indented continuation bullets,
  appears in the premises item on a bullet that carries `RED-FIRST:` (the test shown failing against
  the base) or `CONTROL:` (the positive control of a test that cannot be shown red) (CF-BRIEF-26,
  S817).
- A cited path in backticks exists, or its sentence says the turn makes it ("new", "created here",
  "built as", "built here", "(new)").
- A citation `path :N` with a backticked name beside it holds that name on line N (two lines either
  side for a comment above a declaration).
- A test id called new or free is used nowhere under src/, e2e/, scripts/.
- A count is written `COUNT: N := COMMAND` (a read-only shell line — rg, grep, find, ls, wc,
  sort, uniq, cut, head, tail, `python3 -c`, `bun -e`, `git` show/log/diff/ls-files; no `>`, no
  chain); a tolerance is written in words ("two lines").
- A configuration option is named `OPTION: <name> in <d.ts path>`; a claimed presence or absence is
  `ASSERT-PRESENT: <regex> in <path>` / `ASSERT-ABSENT: <regex> in <path>`.
- A dictated commit title is at most 72 characters.
- The SCOPE names no path rule 00 forbids the executor: nothing under `.claude/`, no `CLAUDE.md`, and
  nothing under `supabase/migrations/` while FLAGS carry `no-migration`.

## The GO, in order

````text
<TITLE LINE — what the turn does, in one sentence>. Base: dev <sha>

Stem: `<stem>` (brief `docs/governance/briefs/<stem>.md`; report `docs/governance/reports/<stem>.report.md`). Tier <A|B|C> (<why>). FLAGS: <no-migration, no-new-string, no-package-change, no-agents-change — each one the turn keeps>. <PLAN FIRST when the census stops once>.

PREVENTION (G70 — only when the turn fixes a recurrence): <the root cause> · Repository: <part> · Instructions: <rule> · Cursor rules: <rule or not needed> · Knowledge: <line or not needed>.

THE SYSTEM (G0)
CONCERN: <one sentence — what must behave the same everywhere>
MECHANISM: <path:line of the shared component / hook / utility / door / SQL function / constants module> | NONE YET — built in Part <x> as <path>, to <standard>
CONSUMERS (grep of <commit>, every one, tests and SQL included): <path:line> — uses | bypasses (<how>) …
COVERED HERE: <which bypasses move onto the mechanism, by part> | LEFT: <path:line — INC-### / roadmap line>
CONFORMANCE GUARD: <a path that exists at the base, or a path marked (new)> — enumerates <what>; fails on <the planted bypass>; allowlist <path> (reason + expiry per line); lands in Part <x>, the same turn as the mechanism
EXCEPTIONS: <allowlist line + reason + test/brief> | DEC-### | none
FIVE LENSES — security: <…> · performance: <…> · failure modes: <…> · consistency: <…> · future growth: <…>
FORWARD-SCAN: <the later REQs and register rows this design meets>. REGISTER: <the row cited, or a new row — "<concern>" → <mechanism> → <guard> → exceptions: <allowlist or none>>.

(one THE SYSTEM header per concern)

SCOPE, by area (the plan narrows it to files): <the folders the concern lives in, each source file's own tests included; the records files; what is read only>; never a path rule 00 forbids: `.claude/`, `CLAUDE.md`; `supabase/migrations/` only with a migration flag.

THE TURN, IN THIS ORDER
STEP 0 — on the lane: fetch, switch, `git status --short` empty. Save this brief byte for byte as `docs/governance/briefs/<stem>.md` (scripted copy, saved bare: the file is the task's text and nothing else; sha256 equal to the value the carrier states). Roadmap line 3: `The brief in force: docs/governance/briefs/<stem>.md (<what>). Previous: ` + the line as it stands after "The brief in force: ". Remove from `scripts/conformance/briefs-allowlist.txt` every line keyed to a brief other than this one. Run `bun scripts/brief/check-go.ts docs/governance/briefs/<stem>.md` on the tree as saved and paste its output (`[check-go] no finding`, or its findings — each is a premise for STEP 1). Commit `<stem>: task saved`; it is not pushed by itself — the turn's first push is a stop's or the final one, and the draft pull request opens with it.
STEP 1 — THE CENSUS (STOP at its end when the GO says PLAN FIRST). Answer every item by its key word, or write the line "CENSUS-ITEM <key>: not applicable — <why>":
<!-- CENSUS-ITEM: consumers -->
- consumers — every consumer by the concern's definition, across src/, e2e/, scripts/, supabase/, each file:line marked uses or bypasses; a value's consumers include every script that READS the file that holds it: grep the holder's path across scripts/, e2e/, src/ and .github/, and list each reader's form; a declaration, allowlist or manifest file is a consumer of the thing it describes: the census reads its content against that thing, never only its existence.
<!-- CENSUS-ITEM: definition -->
- definition — the concern's consumers enumerated by its definition, not by the pattern a COUNT line counts; the difference listed (a COUNT is a floor, never the scope).
<!-- CENSUS-ITEM: tests -->
- tests — each consumer's own tests.
<!-- CENSUS-ITEM: lists -->
- lists — every list a new name must join: the allowlists, the manifests, the e2e selector's groups, the exact-list assertions (`toEqual([…])`, `toStrictEqual`, `toMatchObject` with a full key list), the register.
<!-- CENSUS-ITEM: old-file-readers -->
- old-file-readers — every guard, test, script or document that reads a moved or renamed name's OLD file or name by path or text.
<!-- CENSUS-ITEM: second-readers -->
- second-readers — every second reader of a moved export: a dynamic `import()`, `loadOnce`, a `vi.mock` factory.
<!-- CENSUS-ITEM: chunk-graph -->
- chunk-graph — the bundler's chunk graph when a module moves: the entry closure before and after.
<!-- CENSUS-ITEM: environments -->
- environments — the environments a build option reaches: client, ssr, nitro.
<!-- CENSUS-ITEM: mechanisms -->
- mechanisms — the mechanisms that already serve the concern, by file:line, read before anything is proposed.
<!-- CENSUS-ITEM: first-download -->
- first-download — the first-download table from the executor's own lock-exact build, before and after; a change under src/ names `scripts/route-budgets.mjs` in SCOPE for ceilings only and asks the census for every page's room to the NEAR band.
<!-- CENSUS-ITEM: premises -->
- premises — every premise of this GO the census finds wrong; outside systems — a runner image, a platform event, a provider API, an artifact's contents: cite the repository record read (a ci-evidence log at its commit, the vendor's source file, the workflow's upload step) or write `OPEN: <the question>` for the census; never from memory; a setting the task changes is named with the decision that set it. A mechanism that reads through a database door cites the door's own matching and ordering line (file:line). A GO that fixes an INC names every allowlist line and test keyed to that INC.
<!-- CENSUS-ITEM: callee-codes -->
- callee-codes — every refusal a function a door calls can answer, and what the door does with each; not applicable when no door changes
<!-- CENSUS-ITEM: whole-app-calls -->
- whole-app-calls — every caller of a shared hook, component or helper the turn gives a side effect, and what each passes; and every whole-app test that enumerates calls (the failure crawl's reads and forced failures, the per-address dials, the accessibility and server-error censuses); each marked affected | not affected, with why (S820, S821).
<!-- CENSUS-ITEM: findings -->
- findings — what the census finds beyond the task, file:line.
<!-- CENSUS-ITEM: gate-reach -->
- gate-reach — a turn that adds a gate (an `AdminGate`, `door_context`, `has_permission` or route-caller change): every spec and helper that signs an account in and then reaches what the gate guards (file:line, the role, the screens, doors, routes or tables it reaches, the policies included), each marked moves | stays (why), and every PATH the gated authority is reachable by — a policy, a function, a route, a role read — each marked inherits the gate | moves onto it | named (why). A sign-in moves by its SUBJECT: a staff action or read that succeeds moves onto the staff helper (`signInStaff`, `asStaff`); a refusal, the step-up screen itself, and a member's or stranger's answer keep their sign-in and assert the answer the rule now gives (ruling 2, decision 8). CF-BRIEF-22 reads it.
<!-- CENSUS-ITEM: seeded-gates -->
- seeded-gates — every browser test this GO asks to assert an outcome, with each dial and feature switch its branch reads and its shipped value from the seed (file:line), on a line `SEEDED GATES:`, or `SEEDED GATES: none — <why>`. CF-BRIEF-29 reads it.
<!-- CENSUS-ITEM: user-cases -->
- user-cases — for every user-facing action the turn touches, every case a person can produce, each mapped to a test id or NONE: it works; each refusal the server can give, with its real wording and file:line; empty or invalid input; signed out and signed in; the sign-in ending, including in another tab; both languages; 360, 768 and 1280 px; a slow or failed network. A brief whose SCOPE names a route or component under `src/routes/`, `src/components/` or `src/features/` answers it (CF-BRIEF-23). Each case is its own indented bullet and carries `SOURCE:` (the file and line that produces its answer) or `OPEN:` (the question the census answers) (CF-BRIEF-25, planted by CF-BRIEF-27).
<!-- CENSUS-ITEM: permission-owner -->
- permission-owner — for every door the task adds or moves: the resource that owns what it writes or answers (scripts/doors/permission-register.txt), the action that names its act, and the permission it therefore asks; a new permission is born planned and made live in the change that wires its door; not applicable when no door is added or moved
<!-- CENSUS-ITEM: queued -->
- queued — every item an earlier ruling, a report's §13 or a roadmap line queued for this turn (rg the turn's name across docs/governance/briefs, docs/governance/reports, docs/features and roadmap.md), each marked built here | left (where).
`docs/governance/reports/<stem>.stop-1.md`; STOP.
STEP 2 → <n> — <the parts, in order; each part's tests; each part's commit>.
STEP <n+1> — `bun run typecheck`; `bun run lint`; `bunx vitest run scripts --maxWorkers=2`; `bun run checks`; the test ids the turn adds or changes, by `--grep` (DEC-374; no spec file whole unless new); `bun scripts/brief/check-go.ts docs/governance/briefs/<stem>.md --at <the commit STEP 0 began from>` (its output pasted). Then the self-review (rule 80), the self-review before the push; a fix it makes is followed by the checks that fix can affect.
STEP <n+2> — ONE push, after the final checks and the self-review — a stop's own push, when a stop happens, is rule 00's and is not the judged run; `gh pr checks <number> --watch --interval 60`; green on the last code commit → the comment per rule 00.
STEP <n+3> — the report, written while CI runs: rule 60's fourteen headings; §14 Records word for word; its push changes records only.

DECIDE-AND-NAME: <the questions the repository's laws already answer; the executor names each under §10 with its law and the work continues>.

RECORDS: <the DEC, INC status lines, register rows, changelog line and roadmap text the report's §14 carries, unnumbered>.

TOLERANCES (G60), by defect: <which red is a STOP (its failure names a path this turn changed), which is named under Limits; a local failure fixed at its cause, never retried or loosened>.

FINDINGS (G64): anything major beyond this task goes in §13 with file:line; a security hole is a STOP at once, described in the chat only.

LIMITS TO STATE: <what the executor cannot run here, and what is then the proof>.
````
