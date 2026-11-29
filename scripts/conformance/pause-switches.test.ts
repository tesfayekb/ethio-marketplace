import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

import { TREE_SCAN_MS } from "./kit";
import {
  configProblems,
  doorProblems,
  GOVERNED,
  hookGrantProblems,
  hookProblems,
  pauseFindings,
  switchNames,
} from "./pause-switches";

/**
 * Cursor bundle C2a, Part C — THE INCIDENT PAUSES. Every switch the table holds has its check in
 * every door the census named for it (or in the sign-up hook), the hook is closed to the browser
 * and on in the local backend. Each rule is proven on a planted bypass through the same functions.
 */

const GOOD_DOOR = [
  "BEGIN",
  "  PERFORM public.door_context('owner', NULL, NULL, 'post');",
  "  IF (public.pause_state() ->> 'posting')::boolean THEN PERFORM public.door_refuse('paused', 'posting'); END IF;",
  "  RETURN 1;",
  "END",
].join("\n");

const GOOD_HOOK = [
  "BEGIN",
  "  IF (public.pause_state() ->> 'signups')::boolean THEN",
  "    RETURN jsonb_build_object('error', jsonb_build_object('http_code', 403, 'message', 'signupsPaused'));",
  "  END IF;",
  "  RETURN '{}'::jsonb;",
  "END",
].join("\n");

const GOOD_CONFIG = [
  "[auth.mfa]",
  "x = 1",
  "",
  "[auth.hook.before_user_created]",
  "enabled = true",
  'uri = "pg-functions://postgres/public/hook_before_user_created"',
  "",
  "[edge_runtime]",
  "enabled = false",
].join("\n");

const GOOD_GRANTS = [
  "REVOKE ALL ON FUNCTION public.hook_before_user_created(jsonb) FROM PUBLIC, anon, authenticated;",
  "GRANT EXECUTE ON FUNCTION public.hook_before_user_created(jsonb) TO supabase_auth_admin;",
].join("\n");

describe("the incident pauses (Cursor bundle C2a, Part C)", () => {
  it(
    "CF-PAUSE-1 the tree: every switch has its check, the hook is closed to the browser and on locally",
    () => {
      expect(pauseFindings(process.cwd())).toEqual([]);
      // The census is not blind: three switches, three governed doors.
      expect(Object.values(GOVERNED).flat().sort()).toEqual([
        "publish_listing",
        "renew_listing",
        "reveal_listing_contact",
      ]);
    },
    TREE_SCAN_MS,
  );

  it("CF-PAUSE-2 a governed door: its check after the gate refuses; none, the wrong switch or one before the gate is named", () => {
    expect(doorProblems("publish_listing", GOOD_DOOR, "posting")).toEqual([]);
    expect(
      doorProblems("publish_listing", GOOD_DOOR.replace(/^ {2}IF .*\n/m, ""), "posting"),
    ).toEqual(["publish_listing: does not refuse paused:posting"]);
    expect(doorProblems("publish_listing", GOOD_DOOR, "reveals")).toEqual([
      "publish_listing: does not refuse paused:reveals",
    ]);
    const before = GOOD_DOOR.split("\n");
    before.splice(1, 0, before.splice(2, 1)[0] ?? "");
    expect(doorProblems("publish_listing", before.join("\n"), "posting")).toEqual([
      "publish_listing: asks the posting switch before its gate",
    ]);
    expect(doorProblems("publish_listing", "BEGIN RETURN 1; END", "posting")).toEqual([
      "publish_listing: no door_context gate",
    ]);
  });

  it("CF-PAUSE-3 the hook's body: the sign-up switch first, 403 signupsPaused; the check moved down or another answer is named", () => {
    expect(hookProblems(GOOD_HOOK)).toEqual([]);
    expect(hookProblems(GOOD_HOOK.replace("signupsPaused", "somethingElse"))).toEqual([
      "hook_before_user_created: its paused answer is not 403 signupsPaused",
    ]);
    expect(hookProblems(`BEGIN\n  v := 1;\n${GOOD_HOOK.replace("BEGIN\n", "")}`)).toEqual([
      "hook_before_user_created: does not ask the signups switch first",
    ]);
  });

  it("CF-PAUSE-4 the hook's grants and the local config: a browser grant, a second grantee, a hook left off or unnamed is named", () => {
    expect(hookGrantProblems(GOOD_GRANTS)).toEqual([]);
    expect(
      hookGrantProblems(
        GOOD_GRANTS.replace("TO supabase_auth_admin", "TO supabase_auth_admin, anon"),
      ),
    ).toEqual([
      "the hook's last grant is to supabase_auth_admin, anon, not supabase_auth_admin alone",
    ]);
    expect(hookGrantProblems(GOOD_GRANTS.replace("PUBLIC, anon, authenticated", "PUBLIC"))).toEqual(
      ["the hook is not revoked from anon", "the hook is not revoked from authenticated"],
    );
    expect(configProblems(GOOD_CONFIG)).toEqual([]);
    expect(configProblems(GOOD_CONFIG.replace("enabled = true", "enabled = false"))).toEqual([
      "[auth.hook.before_user_created] is not enabled",
    ]);
    expect(configProblems(GOOD_CONFIG.replace("hook_before_user_created", "another"))).toEqual([
      "[auth.hook.before_user_created] does not name hook_before_user_created",
    ]);
    expect(configProblems("[auth.mfa]\nx = 1\n")).toEqual([
      "[auth.hook.before_user_created] is not enabled",
      "[auth.hook.before_user_created] does not name hook_before_user_created",
    ]);
  });

  it("CF-PAUSE-5 the table's CHECK is read from its creating file; a fourth switch nothing governs would be named", () => {
    const sql = readFileSync(
      "supabase/migrations/20261129081200_6eec6ddd-7a1c-4e0b-8b6e-2f3b9c1d0a52.sql",
      "utf8",
    );
    expect(switchNames(sql)).toEqual(["signups", "posting", "reveals"]);
    expect(
      switchNames(
        "CREATE TABLE public.pause_switches (\n  switch text NOT NULL PRIMARY KEY CHECK (switch IN ('signups', 'posting', 'reveals', 'planted')),\n  paused boolean\n);",
      ),
    ).toEqual(["signups", "posting", "reveals", "planted"]);
  });
});
