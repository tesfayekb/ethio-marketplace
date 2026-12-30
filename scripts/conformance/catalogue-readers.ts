import { readFileSync } from "node:fs";
import ts from "typescript";
import { parseManifest } from "../doors/manifest";
import { flaggedPattern, pattern } from "../lib/pattern";
import { codeOf, visitTs, walkFiles } from "./kit";

/**
 * THE CATALOGUE BY MARKET'S CENSUS (cursor wider-market core; DEC-726): what
 * the catalogue offers a person who is choosing is the list of the market that
 * person chooses for, read one way everywhere.
 *
 * CF-SCOPE-1 every function whose newest body names a catalogue table has a
 * class in `catalogue-readers.txt`; a function of class `market` reads the
 * resolver or another function of class `market`.
 * CF-SCOPE-2 the scope's cells (`market_scope`, an option's `markets`) are read
 * only through the resolver or its shape check, and no file under `src/` names
 * them.
 * CF-SCOPE-3 no function the manifest classes `public-reader` reaches one that
 * answers for one category at a time, the held answer's builders aside: a
 * reader every visitor calls must not walk the catalogue on each call.
 */

/** The catalogue's six tables. */
export const CATALOGUE_TABLES =
  /categories|category_tree_pointers|category_attribute_links|attributes|country_root_order/;

export const CLASSES = ["market", "ad", "staff", "internal"] as const;
export type ReaderClass = (typeof CLASSES)[number];

const RESOLVER = "catalog_scope_rank";
/** The functions whose own read of a scope cell is part of the rule. */
const OWN_READERS = ["category_scope", "catalog_scope_write"];
/** The doors that put a link's scope back (contract E1): a write, no read. */
const UNDO_DOORS = ["admin_undo_attribute_import", "admin_undo_category_import"];
/**
 * The functions that write a scope (cursor wider-market files): a closed list.
 * In them the column may be assigned, named in an insert's column list and held
 * whole in a revision; a comparison of it still fails.
 */
const WRITERS = [
  "admin_set_category_scope_core",
  "admin_commit_attribute_import",
  "admin_undo_attribute_import",
  "admin_upsert_attribute",
  "admin_update_attribute_link",
];
/** The client types are generated from the database: they name every column. */
export const GENERATED_TYPES = "src/integrations/supabase/types.ts";

// A table is named with its schema, or after the word that takes one: an ad's
// own `attributes` column is no table.
const TAKES_A_TABLE = /\bpublic\.|\b(?:FROM|JOIN|UPDATE|INTO)\s+(?:ONLY\s+)?/;
const NAMES_A_TABLE = flaggedPattern("i")`${TAKES_A_TABLE}${CATALOGUE_TABLES}\\b`;

/** The functions whose newest text names a catalogue table. */
export function catalogueReaders(texts: ReadonlyMap<string, string>): string[] {
  return [...texts]
    .filter(([, text]) => NAMES_A_TABLE.test(text))
    .map(([fn]) => fn)
    .sort();
}

/** The classes file's lines, `function | class | reason`. */
export function classLines(text: string, path: string): Map<string, ReaderClass> {
  const classes = new Map<string, ReaderClass>();
  text.split(/\r?\n/).forEach((raw, index) => {
    if (!raw.trim() || raw.trim().startsWith("#")) return;
    const cells = raw.split("|").map((cell) => cell.trim());
    const fail = (message: string): never => {
      throw new Error(`${path}:${index + 1} ${message}: ${raw}`);
    };
    if (cells.length !== 3 || cells.some((cell) => !cell)) fail("expected three non-empty cells");
    const [fn, cls] = cells;
    const known = CLASSES.find((c) => c === cls);
    if (known === undefined) return fail("unknown class");
    if (classes.has(fn)) fail("duplicate function");
    classes.set(fn, known);
  });
  return classes;
}

const callOf = (fn: string) => pattern`\\b${fn}\\s*\\(`;

export type ClassFindings = {
  unclassed: string[];
  stale: string[];
  unscoped: string[];
};

/** CF-SCOPE-1's three findings. */
export function classFindings(
  texts: ReadonlyMap<string, string>,
  classes: ReadonlyMap<string, ReaderClass>,
): ClassFindings {
  const found = catalogueReaders(texts);
  const market = [...classes].filter(([, cls]) => cls === "market").map(([fn]) => fn);
  const reads = (fn: string): boolean => {
    const text = texts.get(fn) ?? "";
    return [RESOLVER, ...market.filter((other) => other !== fn)].some((name) =>
      callOf(name).test(text),
    );
  };
  return {
    unclassed: found.filter((fn) => !classes.has(fn)),
    stale: [...classes.keys()].filter((fn) => !found.includes(fn)).sort(),
    unscoped: found.filter((fn) => classes.get(fn) === "market" && !reads(fn)),
  };
}

/** The functions that answer for one category at a time. */
export const ONE_CATEGORY = [
  "category_in_market",
  "category_example_question",
  "effective_category_links",
  "effective_category_links_for",
];
/**
 * The two builders of the held answer (contract S6): each walks the catalogue
 * once for every visitor of a market until the catalogue changes.
 */
export const HELD_BUILDERS = ["category_market_view_build", "category_examples_view_build"];
const CALLED = /\b([a-z_][a-z0-9_]*)\s*\(/g;

/** The names of the functions a manifest text classes `public-reader`. */
export function publicReaders(manifest: string): string[] {
  return [...parseManifest(manifest).lines.values()]
    .filter((line) => line.class === "public-reader")
    .map((line) => line.key.slice(0, line.key.indexOf("(")))
    .sort();
}

/**
 * CF-SCOPE-3: the public readers that reach a one-category function, by their
 * own newest body or by the functions that body calls; `reader: function`.
 */
export function categoryWalks(
  texts: ReadonlyMap<string, string>,
  readers: readonly string[],
): string[] {
  const found = new Set<string>();
  for (const reader of readers) {
    const seen = new Set([reader]);
    const queue = [reader];
    for (const fn of queue) {
      for (const [, name] of (texts.get(fn) ?? "").matchAll(CALLED)) {
        if (name === undefined || name === fn || HELD_BUILDERS.includes(name)) continue;
        if (ONE_CATEGORY.includes(name)) found.add(`${reader}: ${name}`);
        else if (texts.has(name) && !seen.has(name)) {
          seen.add(name);
          queue.push(name);
        }
      }
    }
  }
  return [...found].sort();
}

// A cell handed whole to the resolver, its shape check, its text form or the
// judge. A computed body writes its quotes twice, inside a literal.
const HANDED_OVER =
  /\bcatalog_scope_(?:rank|ok|text|fault)\s*\(\s*(?:(?:[\w.]+\.)?market_scope|[\w.]+\s*->\s*'{1,2}markets'{1,2})\s*(?=[,)])/g;
// The column's name, unless it is a key written as a literal.
const COLUMN = /(?<!')\bmarket_scope\b|\bmarket_scope\b(?!')/;
// The column read out of a row or a revision held as json.
const COLUMN_KEY = /(?:->>?|#>>?)\s*'{1,2}\{?market_scope\b/;
const CELL = /(?:->>?|\?[|&]?|#>>?)\s*'{1,2}(?:markets'{1,2}|\{[^'}]*\bmarkets\b)/;
// The four forms in which an undo door writes the column.
const UNDO_WRITES = [
  /\bEXCLUDED\.market_scope\b/g,
  /\bcategory_attribute_links\.market_scope(?=\s+END\b)/g,
  /\bmarket_scope(?=\s*=\s*CASE\b)/g,
  /\bmarket_scope(?=\s*,\s*example_use\s*\))/g,
];

// The forms in which a writer names the column: an insert's column list, an
// assignment in a SET list and the whole value held in a revision.
const WRITER_WRITES = [
  /\bINSERT INTO public\.(?:categories|attributes|category_attribute_links)\b[^()]*\([^()]*\)/g,
  /(?<=\bSET\s+|,\s*)market_scope(?=\s*=)/g,
  /'{1,2}market_scope'{1,2},\s*(?:[\w.]+\.)?market_scope\b/g,
  /\bELSE\s+(?:[\w.]+\.)?market_scope(?=\s+END\b)/g,
];

// A computed insertion carries its text as one-line literals joined by chr(10).
const CARRIED = /'\s*\|\|\s*chr\(10\)\s*\|\|\s*'/g;

/**
 * CF-SCOPE-2 over the functions: `fn: cell` for each read that goes round the
 * resolver. An option's `markets` cell is judged in the functions that name the
 * options (an answer of a staff door may hold a key of the same name).
 */
export function bareScopeReads(texts: ReadonlyMap<string, string>): string[] {
  const found: string[] = [];
  for (const [fn, text] of texts) {
    if (OWN_READERS.includes(fn)) continue;
    const undo = UNDO_DOORS.includes(fn);
    let rest = text.replace(CARRIED, "\n").replace(HANDED_OVER, " ");
    if (undo) for (const write of UNDO_WRITES) rest = rest.replace(write, " ");
    if (WRITERS.includes(fn)) for (const write of WRITER_WRITES) rest = rest.replace(write, " ");
    if (COLUMN.test(rest) || (!undo && COLUMN_KEY.test(rest))) found.push(`${fn}: market_scope`);
    if (/\boptions\b/.test(rest) && CELL.test(rest)) found.push(`${fn}: markets`);
  }
  return found.sort();
}

const IN_SOURCE = [
  /\bmarket_scope\b/,
  /->>?\s*'?markets\b/,
  /\b\w*(?:[Oo]ption|opt)\w*\??(?:\.markets\b|\[["']markets["']\])/,
];

/** An option's own shape: a type or a literal with `label_en` and `markets`. */
function declaresOptionCell(file: string, text: string): boolean {
  let found = false;
  visitTs(
    file,
    (node) => {
      const members =
        ts.isTypeLiteralNode(node) || ts.isInterfaceDeclaration(node)
          ? node.members
          : ts.isObjectLiteralExpression(node)
            ? node.properties
            : undefined;
      if (members === undefined) return;
      const names = members.map((member) =>
        member.name && ts.isIdentifier(member.name) ? member.name.text : "",
      );
      if (names.includes("label_en") && names.includes("markets")) found = true;
    },
    text,
  );
  return found;
}

/** True when a source file names a scope cell (comments are not names). */
export function namesScope(file: string, text: string): boolean {
  const code = codeOf(text);
  return (
    IN_SOURCE.some((pattern) => pattern.test(code)) ||
    (code.includes("label_en") && declaresOptionCell(file, text))
  );
}

/**
 * Where a scope is entered, not resolved (LWM part 2): the staff consoles and their one reader and
 * writer of its text. A visitor's screen or a route that names the cell would judge it itself.
 */
export function entersScope(rel: string): boolean {
  return /^src\/(?:lib\/market-scope(?:\.test)?\.ts$|features\/admin(?:-[a-z]+)?\/)/.test(rel);
}

/** CF-SCOPE-2 over `src/`: the files that name a scope cell and do not enter it. */
export function sourceNames(root: string): string[] {
  return walkFiles([`${root}/src`], { ext: ["ts", "tsx"] })
    .map((file) => ({ file, rel: file.slice(root.length + 1) }))
    .filter(({ rel }) => rel !== GENERATED_TYPES && !entersScope(rel))
    .filter(({ file }) => namesScope(file, readFileSync(file, "utf8")))
    .map(({ rel }) => rel)
    .sort();
}
