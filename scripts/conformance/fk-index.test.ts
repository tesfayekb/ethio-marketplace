import { describe, expect, it } from "vitest";

import {
  ALLOWLIST,
  bodyCalls,
  callerProblems,
  callsOf,
  CUTOFF_ARGUMENT,
  duplicatePolicies,
  holdsRule,
  keyFindings,
  ruleProblems,
  unindexedKeys,
} from "./fk-index";
import { TREE_SCAN_MS } from "./kit";
import { replayDdl } from "./schema-state";

/**
 * Cursor bundle C2b, Part E (INC-1388, INC-1400, DEC-526) — KEYS AND POLICIES, AND THE ONE RULE FOR
 * WHICH ADS A VISITOR MAY OPEN. Every foreign key has its index; no table has two permissive
 * policies for one role and action; no policy or body outside listing_is_public writes the visible-ad
 * rule; every caller passes the cut-off as (SELECT public.sold_cutoff()); the rule's body calls no
 * function. Each rule is proven on a planted case through the same functions.
 */

const TABLES =
  "CREATE TABLE public.parents (id uuid PRIMARY KEY); CREATE TABLE public.children (id uuid PRIMARY KEY, parent_id uuid REFERENCES public.parents(id), other_id uuid);";
const state = (sql: string) => replayDdl([{ file: "x.sql", sql }]);

describe("keys, policies and the visible-ad rule (Cursor bundle C2b, Part E)", () => {
  it(
    "CF-FK-INDEX-1 the tree: every key has its index, no role has two permissive policies for an action, the rule is written once",
    () => {
      expect(keyFindings(process.cwd(), ALLOWLIST(process.cwd()))).toEqual([]);
    },
    TREE_SCAN_MS,
  );

  it("CF-FK-INDEX-2 a foreign key without an index is named; a leading index, a unique key and a not-null partial index serve it", () => {
    expect(unindexedKeys(state(TABLES))).toEqual(["children.parent_id"]);
    expect(
      unindexedKeys(
        state(`${TABLES} CREATE INDEX children_parent_id_idx ON public.children (parent_id);`),
      ),
    ).toEqual([]);
    expect(
      unindexedKeys(
        state(
          `${TABLES} CREATE INDEX children_parent_other_idx ON public.children (parent_id, other_id);`,
        ),
      ),
    ).toEqual([]);
    expect(
      unindexedKeys(
        state(
          `${TABLES} CREATE INDEX children_other_parent_idx ON public.children (other_id, parent_id);`,
        ),
      ),
    ).toEqual(["children.parent_id"]);
    expect(
      unindexedKeys(
        state(
          `${TABLES} CREATE INDEX children_parent_id_idx ON public.children (parent_id) WHERE parent_id IS NOT NULL;`,
        ),
      ),
    ).toEqual([]);
    expect(
      unindexedKeys(
        state(
          `${TABLES} CREATE INDEX children_parent_id_idx ON public.children (parent_id) WHERE other_id IS NULL;`,
        ),
      ),
    ).toEqual(["children.parent_id"]);
    expect(
      unindexedKeys(
        state(`${TABLES} ALTER TABLE public.children ADD CONSTRAINT c_u UNIQUE (parent_id);`),
      ),
    ).toEqual([]);
  });

  it("CF-FK-INDEX-3 a second permissive policy for one role and action is named; a restrictive one, another role and another action are not", () => {
    const base = `${TABLES} ALTER TABLE public.children ENABLE ROW LEVEL SECURITY;
      CREATE POLICY a ON public.children FOR SELECT TO authenticated USING (true);`;
    expect(duplicatePolicies(state(base))).toEqual([]);
    expect(
      duplicatePolicies(
        state(
          `${base} CREATE POLICY b ON public.children FOR SELECT TO authenticated USING (false);`,
        ),
      ),
    ).toEqual(["children authenticated SELECT: a + b"]);
    expect(
      duplicatePolicies(
        state(`${base} CREATE POLICY b ON public.children FOR SELECT TO public USING (false);`),
      ),
    ).toEqual(["children authenticated SELECT: a + b"]);
    expect(
      duplicatePolicies(
        state(`${base} CREATE POLICY b ON public.children FOR ALL TO authenticated USING (false);`),
      ),
    ).toEqual(["children authenticated SELECT: a + b"]);
    expect(
      duplicatePolicies(
        state(
          `${base} CREATE POLICY b ON public.children AS RESTRICTIVE FOR SELECT TO authenticated USING (false);`,
        ),
      ),
    ).toEqual([]);
    expect(
      duplicatePolicies(
        state(`${base} CREATE POLICY b ON public.children FOR SELECT TO anon USING (false);`),
      ),
    ).toEqual([]);
    expect(
      duplicatePolicies(
        state(
          `${base} CREATE POLICY b ON public.children FOR INSERT TO authenticated WITH CHECK (true);`,
        ),
      ),
    ).toEqual([]);
    expect(
      duplicatePolicies(
        state(
          `${base} CREATE POLICY b ON public.children FOR SELECT TO authenticated USING (false); DROP POLICY b ON public.children;`,
        ),
      ),
    ).toEqual([]);
  });

  it("CF-FK-INDEX-4 a policy or a body that writes the visible-ad rule itself is named; the rule's own function is not", () => {
    const rule =
      "status = 'active' OR (status = 'sold' AND sold_at > (SELECT public.sold_cutoff()))";
    expect(holdsRule(rule)).toBe(true);
    expect(holdsRule("status = 'active'")).toBe(false);
    // C3a ruling 1: the rule's own call is not a writing of the rule, even beside a status named for another purpose;
    // the rule's reverse (a sold ad past its window) is one.
    const called = "public.listing_is_public(l.status, l.sold_at, (SELECT public.sold_cutoff()))";
    expect(
      holdsRule(
        `WHERE ${called} AND (SELECT count(*) FROM live WHERE status = 'sold') > 0 AND status = 'active'`,
      ),
    ).toBe(false);
    expect(holdsRule(`WHERE ${called} AND ${rule}`)).toBe(true);
    expect(
      holdsRule(
        "WHERE l.status = 'sold' AND (l.sold_at IS NULL OR l.sold_at <= (SELECT public.sold_cutoff()))",
      ),
    ).toBe(true);
    const policy = state(
      `${TABLES} ALTER TABLE public.children ENABLE ROW LEVEL SECURITY; CREATE POLICY p ON public.children FOR SELECT TO anon USING (${rule});`,
    );
    const bodies = new Map([
      [
        "listing_is_public",
        "SELECT p_status = 'active' OR (p_status = 'sold' AND p_sold_at > p_cutoff)",
      ],
      ["feed_thing", `SELECT 1 WHERE ${rule}`],
    ]);
    expect(ruleProblems(policy, bodies, new Set()).problems).toEqual([
      "policy children.p writes the visible-ad rule itself",
      "feed_thing writes the visible-ad rule itself",
    ]);
    expect(ruleProblems(policy, bodies, new Set(["function#feed_thing"])).problems).toEqual([
      "policy children.p writes the visible-ad rule itself",
    ]);
  });

  it("CF-FK-INDEX-5 a caller that passes the cut-off bare, or the wrong number of arguments, is named; the rule's body that calls a function is too", () => {
    const good = `public.listing_is_public(l.status, l.sold_at, ${CUTOFF_ARGUMENT})`;
    expect(callerProblems([{ name: "good", text: `SELECT ${good}` }])).toEqual([]);
    expect(
      callerProblems([
        {
          name: "bare",
          text: "SELECT public.listing_is_public(l.status, l.sold_at, public.sold_cutoff())",
        },
        { name: "old", text: "SELECT public.listing_is_public(l.status, l.sold_at)" },
        {
          name: "spaced",
          text: `SELECT listing_is_public(l.status, l.sold_at,  (SELECT  public.sold_cutoff()))`,
        },
      ]),
    ).toEqual([
      `bare does not pass ${CUTOFF_ARGUMENT} as its third argument`,
      `old does not pass ${CUTOFF_ARGUMENT} as its third argument`,
    ]);
    expect(callsOf(`WHERE ${good} AND ${good}`)).toHaveLength(2);
    expect(
      bodyCalls("SELECT p_status = 'active' OR (p_status = 'sold' AND p_sold_at > p_cutoff)"),
    ).toEqual([]);
    expect(
      bodyCalls(
        "SELECT p_status = 'active' OR (p_status = 'sold' AND p_sold_at > public.sold_cutoff())",
      ),
    ).toEqual(["sold_cutoff"]);
    const calling = new Map([
      [
        "listing_is_public",
        "SELECT p_status = 'active' OR (p_status = 'sold' AND p_sold_at > public.sold_cutoff())",
      ],
    ]);
    expect(ruleProblems(state(""), calling, new Set()).problems).toEqual([
      "listing_is_public calls sold_cutoff",
    ]);
  });
});
