RULING — cursor-bundle-c2a, stop 3: both files join SCOPE; the allowance line and the three assertions, exactly; the smoke lane's later guards read on ethio-staging. Base: cursor/bundle-c2a e78653ec1

**MODEL — Claude Sonnet 5.5, in the SAME Cursor chat.**

Stem: `cursor-bundle-c2a-ruling-3`, saved as `docs/governance/briefs/cursor-bundle-c2a-ruling-3.md` (new) by scripted copy; `expected.txt` in the folder holds its sum. It answers `docs/governance/reports/cursor-bundle-c2a.stop-3.md`. The brief and rulings 1 and 2 stand except where the items below change them.

1. SCOPE: this ruling adds two files, for these edits only: `scripts/acceptance-doors-allowlist.txt` (one line) and `e2e/ad-page-doors.spec.ts` (AP-34's three assertions). The two misses are mine as much as yours: the brief's census items named the readers of `functionRefusalCode` by name, not the readers of the folded message across `e2e/`, and its lists item did not name the acceptance allowance a new write door joins. I record both and change my gate; your report names them under §10.

2. THE ALLOWANCE LINE, exactly, as the line after `admin_set_location_active` (in the allowlist's alphabetical run):
   `admin_set_pause(text,boolean) | staff | Writes pause_switches, audit_log; rejects callers lacking services:manage before its mutations`
   - The file's sha256 after: `4bcbe52c22e40a7d0640c87f1b82ef5ec6ce5a01927cb79fc9ac7eed93cd7940`. `SELF_TEST=1 bun scripts/check-acceptance-doors.ts` prints that the real allowance is well formed.
   - On ethio-staging, which holds this lane's five files, I ran the guard's own query against the allowlist with this line. `admin_set_pause` was the only VOLATILE function granted to `authenticated` with neither an acceptance check nor a line, and no line was stale. Its body calls `door_context('staff', 'services', 'manage', 'staff_config', NULL, 'global')` before its first write to `pause_switches`.

3. AP-34: each of the three assertions, the lines with `toContain` (`e2e/ad-page-doors.spec.ts` :1102, :1108, :1124), becomes `toBe("unknownSeller")`. The helper hands back the error's `message` (`e2e/helpers/door-callers.ts` :104), and `door_refuse`'s message is the bare code, so equality is the exact refusal (the door laws: a refusal is asserted with its detail). The file's sha256 after: `7ad2606121c09a29fac409a8c3a3b3a3d0d4401a69b32b905a75d71e119826ba`; prettier clean.

4. THE SMOKE LANE'S LATER GUARDS, which have not run on this tree, read on ethio-staging:
   - security lints: the functions `anon` may execute are all on `scripts/public-surface-allowlist.txt`, and the five counted lints read 0, their baseline;
   - performance advisor: no `auth_rls_initplan` or `duplicate_index` finding (the only kinds that fail the step);
   - outbound calls: `job_call` is still the one body that calls `net.*`.
   The live door guard and the live seller-name judge read every function's body, which my connector cannot carry whole; CI judges those two.

5. THEN, in this order:
   - commit the two files alone: `turn C2a: the pause door's allowance line; AP-34 reads the bare refusal code (ruling 3)`. It is the last code commit;
   - `bun run e2e:local -- e2e/ad-page-doors.spec.ts --grep "AP-34"` in `mobile-360` and `desktop-1280`, the count lines in the report;
   - `bun run checks` on that tree, its last line with no FAIL;
   - the reviewer on that commit, in the foreground;
   - the report: the header's final commit and review line; §2; §5 (AP-34's run); §7 (the allowlist's count before and after, the new line); §10 (this ruling's items and the two misses); §11 (the run of your push); §14 with INC-1393 below;
   - push both commits together.

NUMBERS AND RECORD TEXT (G66), for §14 word for word:

- "INC-1393 (the supervisor's record) — the acceptance-doors guard runs only on CI's temporary backend, against the live catalogue (read: .github/workflows/local-backend-proof.yml:616), so a new write door without its allowance line passes every local check and is first refused by the smoke lane (Cursor bundle C2a, admin_set_pause). Class: a guard with no local half (mechanism: scripts/check-acceptance-doors.ts). Owner: lane C3's test-and-CI part — the guard's static half over the migrations' last declarations, run by bun run checks."

CHECKED (cursor, base e78653ec1, head e78653ec1+edits): `22 test files run, Tests  161 passed (161);covers: cursor/bundle-c2a e78653ec1 with ruling 3's allowance line and AP-34's three assertions, the acceptance judge read on ethio-staging: admin_set_pause the only missing door, no stale line`
