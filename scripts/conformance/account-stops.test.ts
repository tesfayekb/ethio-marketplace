import { describe, expect, it } from "vitest";

import { appFiles, appFindings, functionsNow, STOP_RULES, stopFindings } from "./account-stops";
import { TREE_SCAN_MS } from "./kit";

/** Cursor s2f1 — the guards of a stopped account and of a report's ending, each proven planted. */
const root = process.cwd();
let read: Map<string, string> | undefined;
const now = () => (read ??= functionsNow(root));

const rulesOf = (id: string) => STOP_RULES.filter((rule) => rule.id === id);

/** What the rules of `id` find once `body` is planted as one more function. */
const planted = (id: string, body: string) =>
  stopFindings(new Map([...now(), ["planted_road", body]]), rulesOf(id));

describe("CF-STOP — a stopped account and a report's ending", () => {
  it(
    "CF-STOP-1 one writer of the status and every road to a suspension is named; a planted second caller, writer and road are found",
    () => {
      expect(stopFindings(now(), rulesOf("CF-STOP-1"))).toEqual([]);
      expect(planted("CF-STOP-1", "PERFORM public.account_status_set(p, 'active', NULL);")).toEqual(
        ["CF-STOP-1 planted_road: calls account_status_set"],
      );
      expect(
        planted("CF-STOP-1", "UPDATE public.profiles SET account_status = 'active' WHERE 1=1;"),
      ).toEqual(["CF-STOP-1 planted_road: writes profiles.account_status"]);
      expect(
        planted("CF-STOP-1", "PERFORM public.account_action_apply(p, 'suspend', 1, 'x', c, s);"),
      ).toEqual(["CF-STOP-1 planted_road: is a road to a suspension"]);
    },
    TREE_SCAN_MS,
  );

  it(
    "CF-STOP-2 the two doors that answer a stopped account are the only two; a planted third is found",
    () => {
      expect(stopFindings(now(), rulesOf("CF-STOP-2"))).toEqual([]);
      expect(planted("CF-STOP-2", "v_ctx := public.door_context('stopped');")).toEqual([
        "CF-STOP-2 planted_road: answers a stopped account",
      ]);
    },
    TREE_SCAN_MS,
  );

  it(
    "CF-STOP-3 the ban list is written by the core and read by ban_mark_hit alone; a planted second reader and writer are found",
    () => {
      expect(stopFindings(now(), rulesOf("CF-STOP-3"))).toEqual([]);
      expect(planted("CF-STOP-3", "SELECT b.mark FROM public.account_bans b;")).toEqual([
        "CF-STOP-3 planted_road: reads the ban list",
      ]);
      expect(planted("CF-STOP-3", "DELETE FROM public.account_bans b WHERE true;")).toEqual([
        "CF-STOP-3 planted_road: writes the ban list",
      ]);
    },
    TREE_SCAN_MS,
  );

  it(
    "CF-STOP-4 a report is ended by listing_report_close alone; a planted second ending and removal are found",
    () => {
      expect(stopFindings(now(), rulesOf("CF-STOP-4"))).toEqual([]);
      expect(
        planted(
          "CF-STOP-4",
          "UPDATE public.listing_reports SET status = 'closed', outcome = 'gone' WHERE id = p;",
        ),
      ).toEqual(["CF-STOP-4 planted_road: ends a report"]);
      expect(planted("CF-STOP-4", "DELETE FROM public.listing_reports WHERE id = p;")).toEqual([
        "CF-STOP-4 planted_road: removes a report",
      ]);
      // turning a report to staff ends nothing
      expect(
        planted("CF-STOP-4", "UPDATE public.listing_reports SET status = 'open' WHERE id = p;"),
      ).toEqual([]);
    },
    TREE_SCAN_MS,
  );

  it(
    "CF-STOP-5 account.move is set by the account's core and read by the state machine alone; a planted second setter, declared or rebuilt into a live function, is found",
    () => {
      expect(stopFindings(now(), rulesOf("CF-STOP-5"))).toEqual([]);
      expect(planted("CF-STOP-5", "PERFORM set_config('account.move', p::text, true);")).toEqual([
        "CF-STOP-5 planted_road: sets account.move",
      ]);
      const rebuild = {
        file: "supabase/migrations/99999999999999_planted.sql",
        sql: [
          "DO $cut_resume_listing$",
          "DECLARE v_def text;",
          "BEGIN",
          "  v_def := pg_get_functiondef('public.resume_listing(uuid)'::regprocedure);",
          "  v_def := replace(v_def, E'BEGIN\\n',",
          "    E'BEGIN\\n  PERFORM set_config(''account.move'', p_listing_id::text, true);\\n');",
          "  EXECUTE v_def;",
          "END",
          "$cut_resume_listing$;",
        ].join("\n"),
      };
      expect(stopFindings(functionsNow(root, [rebuild]), rulesOf("CF-STOP-5"))).toEqual([
        "CF-STOP-5 resume_listing: sets account.move",
      ]);
    },
    TREE_SCAN_MS,
  );

  it(
    "CF-STOP-6 app code names no stop store or function and writes no report; a planted call and a planted write are found",
    () => {
      expect(appFindings(appFiles(root))).toEqual([]);
      expect(
        appFindings(
          new Map([
            ["a.ts", 'await admin.rpc("account_action_apply", {});'],
            ["b.ts", 'await admin.from("listing_reports").update({ status: "closed" });'],
            ["c.ts", 'await client.from("listing_reports").select("id");'],
          ]),
        ),
      ).toEqual(["a.ts", "b.ts"]);
    },
    TREE_SCAN_MS,
  );
});
