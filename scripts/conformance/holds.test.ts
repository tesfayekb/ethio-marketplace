import { describe, expect, it } from "vitest";

import { unheldDeleters } from "./holds";
import { TREE_SCAN_MS } from "./kit";
import { readTree } from "./scheduled-jobs";

/** Cursor stage 3 x3 (contract 6) — CF-HOLD: every eraser of a held record asks the hold. */
describe("a held record is never erased (CF-HOLD)", () => {
  it(
    "CF-HOLD-1 every function that deletes from the conversations, the cases or their children asks record_held",
    () => {
      const bodies = readTree(process.cwd()).bodies;
      expect(unheldDeleters(bodies)).toEqual([]);
      // The census is not blind: the two erasers are read, and one that stops asking is named.
      for (const name of ["conversations_erase_core", "cases_prune_core", "delete_draft"]) {
        const silent = (bodies.get(name) ?? "").replace(/record_held\s*\(/g, "record_free(");
        expect(unheldDeleters(new Map([[name, silent]])), name).toHaveLength(1);
      }
    },
    TREE_SCAN_MS,
  );

  it("CF-HOLD-2 planted: a deleting function that does not ask is named; one that asks, and one that deletes another table, pass", () => {
    const planted = (body: string) => unheldDeleters(new Map([["planted", body]]));
    expect(planted("BEGIN DELETE FROM public.messages WHERE id = p_id; END")).toEqual([
      "planted: deletes from messages and never asks",
    ]);
    expect(planted("BEGIN TRUNCATE TABLE public.staff_case_letters; END")).toHaveLength(1);
    expect(
      planted(
        "BEGIN IF NOT public.record_held('case', p_id) THEN DELETE FROM staff_cases; END IF; END",
      ),
    ).toEqual([]);
    expect(
      planted("BEGIN DELETE FROM public.listing_photos; RAISE 'delete from messages'; END"),
    ).toEqual([]);
  });

  it("SEC3-H1 planted: a function that removes an ad or a profile without asking is named; one that asks passes", () => {
    const planted = (body: string) => unheldDeleters(new Map([["planted", body]]));
    expect(planted("BEGIN DELETE FROM public.listings WHERE id = p_id; END")).toEqual([
      "planted: deletes from listings and never asks",
    ]);
    expect(planted("BEGIN DELETE FROM profiles WHERE user_id = p_id; END")).toEqual([
      "planted: deletes from profiles and never asks",
    ]);
    expect(
      planted(
        "BEGIN IF NOT public.record_held('conversation', v_c) THEN DELETE FROM public.listings; END IF; END",
      ),
    ).toEqual([]);
  });
});
