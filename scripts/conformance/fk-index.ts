import { join } from "node:path";

import { readAllowlist } from "./kit";
import { lastDeclarations } from "./migration-reader";
import { schemaState, type SchemaState } from "./schema-state";

/**
 * Cursor bundle C2b, Part E (INC-1388, INC-1400, DEC-526) — KEYS AND POLICIES, AND THE ONE RULE FOR
 * WHICH ADS A VISITOR MAY OPEN. This reads the migrations' last state:
 *
 *   1  every foreign key of a `public` table has an index whose leading columns are its columns (the
 *      advisor's rule 0001); a partial index counts only when its predicate is the key column's
 *      `IS NOT NULL`, since a parent's delete reaches every other row
 *   2  no table has two permissive policies for one role and action (rule 0006)
 *   3  no policy or function body outside `listing_is_public` writes the visible-ad rule (an active
 *      ad, or a sold one after `sold_cutoff()`), except the allowlist's bodies
 *   4  every caller of `listing_is_public` (a policy or a body) passes exactly
 *      `(SELECT public.sold_cutoff())` as its third argument, so the planner reads the cut-off once
 *      per statement (INC-1400)
 *   5  the body of `listing_is_public` calls no function (an inlined rule that calls one is
 *      evaluated for every row it touches)
 */

export const RULE_FUNCTION = "listing_is_public";
export const CUTOFF_ARGUMENT = "(SELECT public.sold_cutoff())";

const BROWSER_ROLES: Readonly<Record<string, readonly string[]>> = {
  public: ["anon", "authenticated"],
};

const normal = (text: string): string =>
  text
    .replace(/["\s]+/g, "")
    .replace(/^\((.*)\)$/, "$1")
    .toLowerCase();

/** `table.col,col` of every foreign key of a public table that no index serves. */
export function unindexedKeys(state: SchemaState): string[] {
  const missing: string[] = [];
  for (const key of state.keys) {
    if (!state.tables.has(key.table)) continue;
    const served = state.indexes.some(
      (index) =>
        index.table === key.table &&
        key.columns.every((column, at) => index.columns[at] === column) &&
        (index.where === null ||
          (key.columns.length === 1 &&
            normal(index.where) === `${(key.columns[0] ?? "").toLowerCase()}isnotnull`)),
    );
    if (!served) missing.push(`${key.table}.${key.columns.join(",")}`);
  }
  return [...new Set(missing)].sort();
}

/** `table role action: policy + policy` for each role and action with two permissive policies. */
export function duplicatePolicies(state: SchemaState): string[] {
  const by = new Map<string, string[]>();
  for (const policy of state.policies.filter((entry) => entry.permissive)) {
    const actions =
      policy.command === "ALL" ? ["SELECT", "INSERT", "UPDATE", "DELETE"] : [policy.command];
    for (const role of policy.roles.flatMap((entry) => BROWSER_ROLES[entry] ?? [entry]))
      for (const action of actions) {
        const key = `${policy.table} ${role} ${action}`;
        by.set(key, [...(by.get(key) ?? []), policy.name]);
      }
  }
  return [...by]
    .filter(([, names]) => names.length > 1)
    .map(([key, names]) => `${key}: ${names.join(" + ")}`)
    .sort();
}

/**
 * True when the text writes the visible-ad rule (an active ad, or a sold one after the cut-off) or its sold half or
 * reverse itself: a sold ad judged against its `sold_at` and the cut-off. The rule's own calls,
 * `listing_is_public(status, sold_at, (SELECT public.sold_cutoff()))`, are taken out first, so a body that calls the rule
 * and also names a status for another purpose (a count of sold ads, a sold ad's place in an order) is not a writer of the
 * rule (cursor bundle C3a ruling 1: `feed_index_check` and `seller_feed_page` after Part A).
 */
export function holdsRule(text: string): boolean {
  const own = text.replace(
    /(?:public\.)?listing_is_public\s*\((?:[^()]|\((?:[^()]|\([^()]*\))*\))*\)/gi,
    " ",
  );
  return /sold_cutoff/i.test(own) && /'sold'/.test(own) && /\bsold_at\b/i.test(own);
}

/** The arguments of every call of `listing_is_public(` in `text`, split at the top level. */
export function callsOf(text: string): string[][] {
  const calls: string[][] = [];
  const opener = /(?:public\.)?listing_is_public\s*\(/gi;
  for (const match of text.matchAll(opener)) {
    const from = (match.index ?? 0) + match[0].length;
    let depth = 1;
    let quoted = false;
    const args: string[] = [];
    let start = from;
    for (let at = from; at < text.length && depth > 0; at += 1) {
      const ch = text[at];
      if (ch === "'") quoted = !quoted;
      else if (quoted) continue;
      else if (ch === "(") depth += 1;
      else if (ch === ")") {
        depth -= 1;
        if (depth === 0) args.push(text.slice(start, at).trim());
      } else if (ch === "," && depth === 1) {
        args.push(text.slice(start, at).trim());
        start = at + 1;
      }
    }
    calls.push(args);
  }
  return calls;
}

/** The callers (`kind name`) whose call of the rule does not pass the cut-off as its third argument. */
export function callerProblems(callers: Array<{ name: string; text: string }>): string[] {
  const problems: string[] = [];
  for (const { name, text } of callers)
    for (const args of callsOf(text)) {
      const third = args[2];
      if (
        args.length !== 3 ||
        third === undefined ||
        third.replace(/\s+/g, " ") !== CUTOFF_ARGUMENT
      )
        problems.push(`${name} does not pass ${CUTOFF_ARGUMENT} as its third argument`);
    }
  return problems;
}

const KEYWORDS = new Set([
  "and",
  "or",
  "not",
  "in",
  "select",
  "case",
  "when",
  "then",
  "else",
  "is",
]);

/** The functions a body calls (a word before a parenthesis that is no SQL keyword). */
export function bodyCalls(body: string): string[] {
  const code = body.replace(/'(?:[^']|'')*'/g, "''");
  return [
    ...new Set([...code.matchAll(/\b([A-Za-z_]\w*)\s*\(/g)].map((m) => (m[1] ?? "").toLowerCase())),
  ]
    .filter((word) => !KEYWORDS.has(word))
    .sort();
}

export function ruleProblems(
  state: SchemaState,
  bodies: Map<string, string>,
  allowed: ReadonlySet<string>,
): { problems: string[]; found: string[] } {
  const problems: string[] = [];
  const found: string[] = [];
  for (const policy of state.policies)
    if (holdsRule(policy.text)) {
      problems.push(`policy ${policy.table}.${policy.name} writes the visible-ad rule itself`);
    }
  for (const [fn, body] of bodies)
    if (fn !== RULE_FUNCTION && holdsRule(body)) {
      found.push(`function#${fn}`);
      if (!allowed.has(`function#${fn}`)) problems.push(`${fn} writes the visible-ad rule itself`);
    }
  const own = bodies.get(RULE_FUNCTION);
  if (own === undefined) problems.push(`${RULE_FUNCTION} has no declaration`);
  else for (const call of bodyCalls(own)) problems.push(`${RULE_FUNCTION} calls ${call}`);
  const callers = [
    ...state.policies.map((policy) => ({
      name: `policy ${policy.table}.${policy.name}`,
      text: policy.text,
    })),
    ...[...bodies]
      .filter(([fn]) => fn !== RULE_FUNCTION)
      .map(([fn, body]) => ({ name: fn, text: body })),
  ];
  problems.push(...callerProblems(callers));
  return { problems, found };
}

export function keyFindings(root: string, allowlistPath: string): string[] {
  const state = schemaState(root);
  const bodies = new Map<string, string>();
  for (const [fn, declaration] of lastDeclarations(root)) bodies.set(fn, declaration.body);
  const probe = ruleProblems(state, bodies, new Set());
  const allowed = readAllowlist(allowlistPath, probe.found);
  const { problems } = ruleProblems(state, bodies, new Set(allowed.keys()));
  return [
    ...unindexedKeys(state).map((key) => `${key} has no index`),
    ...duplicatePolicies(state).map((line) => `two permissive policies — ${line}`),
    ...problems,
  ];
}

export const ALLOWLIST = (root: string): string =>
  join(root, "scripts", "conformance", "fk-index-allowlist.txt");
