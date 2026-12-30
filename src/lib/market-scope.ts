/**
 * LWM part 2 — ONE SCOPE, READ AND WRITTEN IN ONE PLACE (DEC-726).
 *
 * Which countries an entry of the catalogue is for: a category, a question, a category's link to a
 * question, one answer. No scope is every country. The staff doors and the files hold it as one
 * text (`catalog_scope_text`: "", `only=AA|BB`, `only=AA|BB&also=CC`, `except=AA|BB`); an answer
 * holds it as an object on its own record. The doors judge a scope (`catalog_scope_fault`); this
 * file knows its shape and no country.
 */
export type MarketScope =
  | { mode: "every" }
  /** `codes`: whose own entry it is. `also`: who lists it below their own entries. */
  | { mode: "only"; codes: string[]; also: string[] }
  | { mode: "except"; codes: string[] };

export type MarketScopeMode = MarketScope["mode"];

export const EVERY_MARKET: MarketScope = { mode: "every" };

const SCOPE_TEXT = /^(only|except)=([A-Z]{2}(?:\|[A-Z]{2})*)(?:&also=([A-Z]{2}(?:\|[A-Z]{2})*))?$/;

/** The text a staff reader answers. Any other text is a failed read, never "every country". */
export function readScope(text: string | null | undefined): MarketScope {
  if (text === null || text === undefined || text === "") return EVERY_MARKET;
  const parts = SCOPE_TEXT.exec(text);
  const codes = parts?.[2]?.split("|") ?? [];
  if (parts?.[1] === "only") return { mode: "only", codes, also: parts[3]?.split("|") ?? [] };
  if (parts?.[1] === "except" && parts[3] === undefined) return { mode: "except", codes };
  throw new Error("a market scope was answered in no known form");
}

/** A choice between countries that names none: it cannot be saved. */
export function scopeIncomplete(scope: MarketScope): boolean {
  return scope.mode !== "every" && scope.codes.length === 0;
}

const sorted = (codes: readonly string[]): string[] => [...new Set(codes)].sort();

/** The one text a door takes: blank clears the scope. */
export function scopeText(scope: MarketScope): string {
  if (scope.mode === "every" || scopeIncomplete(scope)) return "";
  const codes = `${scope.mode}=${sorted(scope.codes).join("|")}`;
  return scope.mode === "only" && scope.also.length > 0
    ? `${codes}&also=${sorted(scope.also).join("|")}`
    : codes;
}

const codeList = (value: unknown): string[] =>
  Array.isArray(value) ? value.filter((code): code is string => typeof code === "string") : [];

/** An answer's own record: `{ only, also }` or `{ except }`; no object is every country. */
export function readScopeObject(value: unknown): MarketScope {
  if (value === null || typeof value !== "object") return EVERY_MARKET;
  const record = value as { only?: unknown; also?: unknown; except?: unknown };
  const only = codeList(record.only);
  if (only.length > 0) return { mode: "only", codes: only, also: codeList(record.also) };
  const except = codeList(record.except);
  return except.length > 0 ? { mode: "except", codes: except } : EVERY_MARKET;
}

/** The answer's object again; null is "every country" (the door clears a stored one on null). */
export function scopeObject(scope: MarketScope): Record<string, string[]> | null {
  if (scope.mode === "every" || scopeIncomplete(scope)) return null;
  if (scope.mode === "except") return { except: sorted(scope.codes) };
  return {
    only: sorted(scope.codes),
    ...(scope.also.length > 0 ? { also: sorted(scope.also) } : {}),
  };
}
