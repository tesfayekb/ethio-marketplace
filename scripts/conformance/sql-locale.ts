import { readAllowlist } from "./kit";
import { lastDeclarations } from "./migration-reader";

/**
 * Cursor bundle C2b, Part D (INC-954, its database half) — THE COUNTRY CODE'S SHAPE AND THE
 * LANGUAGE CODES IN DATABASE FUNCTIONS (K4). SQL writes a country code's shape once
 * (`is_country_code`, `^[A-Z]{2}$`) and a language code once (`language_code('base' | 'pair')`);
 * a function body names a role or calls the one function, never a literal. This reads the
 * migrations' last declarations: no body outside those two holds `[A-Z]{2}` or a quoted language,
 * country or currency code, except the lines of `sql-locale-allowlist.txt` (`function#<literal> |
 * reason | until`): a JSON key or a column suffix bound to the schema's `_en` / `_am` columns, a
 * plate's last letters. The codes are the ones the product names (the interface languages, the
 * first markets and their currencies); a code of another place is the next line's to add.
 */

/** The two functions that define the shapes. */
export const DEFINERS: readonly string[] = ["is_country_code", "language_code"];

const CODE = /(?<!')'{1,2}(am|en|om|ti|ET|ER|US|ETB|ERN|USD)'{1,2}(?!')/g;
const SHAPE = "[A-Z]{2}";

/** The offending literals of one body, each once: the shape, and every quoted code as `'xx'`. */
export function literalsOf(body: string): string[] {
  const found = new Set<string>();
  if (body.includes(SHAPE)) found.add(SHAPE);
  for (const match of body.matchAll(CODE)) found.add(`'${match[1] ?? ""}'`);
  return [...found].sort();
}

/** `function#<literal>` for every body (a map of name → text) that holds one outside the definers. */
export function localeFindings(bodies: Map<string, string>): string[] {
  const found: string[] = [];
  for (const [fn, body] of bodies)
    if (!DEFINERS.includes(fn))
      for (const literal of literalsOf(body)) found.push(`${fn}#${literal}`);
  return found.sort();
}

export function bodiesOf(root: string): Map<string, string> {
  const bodies = new Map<string, string>();
  for (const [fn, declaration] of lastDeclarations(root)) bodies.set(fn, declaration.body);
  return bodies;
}

/** The findings of `root` that no allowlist line names. */
export function localeProblems(root: string, allowlistPath: string): string[] {
  const found = localeFindings(bodiesOf(root));
  const allowed = readAllowlist(allowlistPath, found, { permanent: true });
  return found.filter((key) => !allowed.has(key));
}
