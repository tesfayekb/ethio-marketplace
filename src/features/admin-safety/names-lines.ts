import type { MessageKey } from "@/i18n";

import { NAMES_MAX, type SafetyPolicyEntry, type ScreeningNames } from "./safety-service";

/**
 * INC-1959 (c) — A MARKET'S NAMES AS ONE TEXT: one line for each rule, its code, a colon and the names
 * people use for what it refuses. One box holds the whole market, so a prepared list is pasted once; the
 * door takes one rule a call, so only the rules whose line changed are written.
 */

/** The rules that may have names in a market: active, with a meaning, and for that market or every one. */
export function namedRules(
  entries: readonly SafetyPolicyEntry[],
  country: string | null,
): readonly SafetyPolicyEntry[] {
  return entries.filter(
    (entry) =>
      entry.active &&
      entry.refuses !== "" &&
      (country === null || entry.country === null || entry.country === country),
  );
}

function namesOf(entry: SafetyPolicyEntry, country: string | null): string {
  return entry.names.find((kept) => kept.country === country)?.names ?? "";
}

/** The market's names as the box shows them; a rule with none has no line. */
export function namesText(entries: readonly SafetyPolicyEntry[], country: string | null): string {
  return namedRules(entries, country)
    .map((entry) => ({ code: entry.code, names: namesOf(entry, country) }))
    .filter(({ names }) => names !== "")
    .map(({ code, names }) => `${code}: ${names}`)
    .join("\n");
}

/** The words of a line that cannot be read, and its number. */
export type LineProblem = Readonly<{ key: MessageKey; line: number }>;

/**
 * The rules the text changes, in the list's order, or the first line that cannot be read. A rule that had
 * names and has no line now is written with none.
 */
export function namesChanges(
  text: string,
  entries: readonly SafetyPolicyEntry[],
  country: string | null,
): { ok: true; changes: readonly ScreeningNames[] } | { ok: false; problem: LineProblem } {
  const rules = namedRules(entries, country);
  const written = new Map<string, string>();
  for (const [at, raw] of text.split(/\r\n|\r|\n/).entries()) {
    const line = raw.replace(/\s+/g, " ").trim();
    if (line === "") continue;
    const colon = line.indexOf(":");
    const code = line.slice(0, Math.max(0, colon)).trim();
    const names = line.slice(colon + 1).trim();
    const problem = (key: MessageKey) => ({ ok: false as const, problem: { key, line: at + 1 } });
    if (names === "" || !rules.some((rule) => rule.code === code))
      return problem("admin.safety.names.error.line");
    if (written.has(code)) return problem("admin.safety.names.error.twice");
    if ([...names].length > NAMES_MAX) return problem("admin.safety.names.error.long");
    written.set(code, names);
  }
  return {
    ok: true,
    changes: rules
      .map((rule) => ({ rule, names: written.get(rule.code) ?? "" }))
      .filter(({ rule, names }) => names !== namesOf(rule, country))
      .map(({ rule, names }) => ({ code: rule.code, names })),
  };
}
