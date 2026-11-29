RULING — cursor-bundle-8c-3c, stop 2: DLG-E12's blur rule bounded by its panel; UFA-71 is not this lane's. Base: cursor/bundle-8c-3c 3b3642a68

**MODEL — Claude Sonnet 5.5, in the SAME Cursor chat.**

Save this ruling as `docs/governance/briefs/cursor-bundle-8c-3c-ruling-2.md` (new), by scripted copy (sha256 in `expected.txt`).

PREVENTION (G70)
- Class (S852, mine): ruling 1's decision 6 worded the blur rule over "an ancestor of the rows" with no bound. Every ancestor counted, the document's body included. I did not run the folder's tests against it, and FP-U28 caught it. This is the third time this class has reached an executor (S845, S851): a change ruled without running the tests of the files it touches.
  - Instructions: changed, in force now. A ruling that changes a rule in code or a guard is simulated on the base first, and the touched files' tests run with it. The ruling then cites that run. This ruling's run is in decision 1.
  - Repository: for the next rules turn, a check-go law that a ruling which widens SCOPE to a `src/` file carries a `SIMULATED:` line.
  - Cursor rules, Knowledge: not needed.

DECISIONS

1. Q1, DLG-E12: neither (a) nor (b). The ancestor counts only inside the panel that holds the rows.
   - THE RULE: the blur closes the list unless focus moves either to a node inside the rows, or to a node that contains the rows and lies inside the rows' panel. The rows' panel is the nearest `[role="dialog"]` ancestor of the rows. Where there is none, no ancestor keeps the list open.
   - Why not (b): the bug is focus falling to the panel itself (DLG-E12). Focus that leaves the panel, to the body or anywhere above it, closes the list on every engine. (b) names the body alone. The panel bound says what the rule means, and it holds for any container between the body and the panel.
   - FP-U28 stays as it is. Its rows sit in no panel, so its blur to the body closes the list.
   - LSP-U11, your new test, takes four cases, with the rows inside a `role="dialog"` element:
     - focus to the panel keeps the list open;
     - focus to a node between the panel and the rows keeps it open;
     - focus to the body closes it;
     - focus to a node outside the panel closes it.
   - SIMULATED: on dev `6f184c0ea` the rule as below, with a test of those four cases inside `src/components/shell/`. That test fails on the base rule at its panel case and passes with the new rule. `bunx vitest run src/components/shell src/components/select-list`: every test passed, FP-U28 included. Your implementation decides the words; this is the shape I ran:
     ```
     const panel = rows?.closest('[role="dialog"]') ?? null;
     const kept = next instanceof Node && (rows?.contains(next) === true || (panel !== null && rows !== null && panel.contains(next) && next.contains(rows)));
     ```
   - Run DLG-E12 again on the four projects with the bounded rule, red first on webkit-1280 as before.
   - The report names the panel's role at each width: the phone's sheet and the desktop's popover (`src/components/shell/toolbar-panel.tsx`). If either carries no `role="dialog"`, STOP and name it.
   - The comment above the rule (`select-list.tsx` lines 194–196) says the new bound in one sentence.
   - The first-download growth is named chunk by chunk, as your stop says.

2. Q2, UFA-71: not this lane's. Do not add its file to SCOPE.
   - It is INC-1227's class: a test's time limit set for an idle machine. This occurrence: once, on base code, in a Lovable file, with dev's three later runs green.
   - INC-1227's owner is Lovable L4 (DEC-510, the operator's order of 28 Nov 18:25 New York). Your Records add the evidence line below.
   - If UFA-71 fails again on your final push, write it under §11 with this decision's words and finish the turn as planned. I rule on that run. No re-run, no timeout change.

3. SCOPE: unchanged from ruling 1. `src/components/select-list.tsx` stays in for the blur rule only, with its test file. No other file.

4. THE STEPS from here: STEP 3's DLG-E12 commit (`cursor-bundle-8c-3c part B: DLG-E12 at its cause`), then STEPS 6 to 8 as the GO says.

RECORDS (§14), word for word, beside ruling 1's:
- "INC-1227 (later word, 28 Nov; Cursor 8c-3c stop 2): one more test of the class — UFA-71 in `src/features/admin-monetisation/monetisation-page-states.test.tsx` timed out at 5,298 ms (limit 5,000 ms) in Component tests on run 46158750266 (cursor/bundle-8c-3c, `c1e1e6131`, base code); the file's three tests take 1.28 s together alone; dev's three later runs passed. Owner: Lovable L4 (DEC-510). Status: open."
- "INC-1273: fixed — the select list's blur keeps the list open when focus falls to the rows' panel or a node between the panel and the rows, and closes it when focus leaves the panel (ruling 2, decision 1); DLG-E12 red on webkit-1280 before, green on the four projects after."

NUMBERS ASSIGNED (G66): none new. S852 is the supervisor's own record.
