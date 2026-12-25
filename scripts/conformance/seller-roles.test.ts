import { readFileSync } from "node:fs";
import ts from "typescript";
import { describe, expect, it } from "vitest";
import { report, TREE_SCAN_MS, visitTs, walkFiles } from "./kit";
import { functionTextsOf, type MigrationText } from "./migration-reader";

/**
 * cursor-stage2-scr — A SELLER'S USUAL ROLE HAS TWO WRITERS AND A ROLE QUESTION ONE DEFINITION.
 * No allowlist.
 *
 * - CF-SUR-1: every function whose newest body writes `seller_usual_roles` is the first-publication
 *   trigger's `seller_usual_role_keep` or the seller's door `set_usual_role`.
 * - CF-SUR-2: which attribute keys are role questions is said by `seller_role_key` alone. No other
 *   function's newest body and no file under src/ names `listed_by` or `provider_type` in a pattern
 *   or a comparison, so a third role question is one edit of one helper.
 */

type Finding = { file: string; line: number; what: string };

const WRITERS = ["seller_usual_role_keep", "set_usual_role"];
const DEFINITION = "seller_role_key";
const WRITE = /\b(?:INSERT\s+INTO|UPDATE|DELETE\s+FROM)\s+(?:public\.)?seller_usual_roles\b/i;
const NAMES = /(?<![a-z_])(?:listed_by|provider_type)(?![a-z_])/;

const NAMED = /'[^']*(?<![a-z_])(?:listed_by|provider_type)(?![a-z_])[^']*'/;
const COMPARE = /(?:=|<>|!=|!?~~?\*?|\bLIKE\b|\bSIMILAR\s+TO\b|\bDISTINCT\s+FROM\b|\bWHEN\b)/;
/** The ways SQL compares with, or matches against, a literal that names a role question. */
const SQL_FORMS = [
  new RegExp(`${COMPARE.source}\\s*\\(?\\s*E?${NAMED.source}`, "i"),
  new RegExp(
    `${NAMED.source}\\s*(?:::text\\s*)?(?:=|<>|!=|~|\\bLIKE\\b|\\bIS\\s+(?:NOT\\s+)?DISTINCT\\b)`,
    "i",
  ),
  new RegExp(`\\b(?:IN|ARRAY)\\s*[(\\[][^)\\]]*${NAMED.source}`, "i"),
  new RegExp(`\\b(?:regexp_\\w+|starts_with|strpos|position)\\s*\\([^;]*?${NAMED.source}`, "i"),
];
const STRING_TESTS = new Set([
  "includes",
  "startsWith",
  "endsWith",
  "match",
  "matchAll",
  "test",
  "search",
  "indexOf",
  "RegExp",
]);
const COMPARISONS = new Set([
  ts.SyntaxKind.EqualsEqualsToken,
  ts.SyntaxKind.EqualsEqualsEqualsToken,
  ts.SyntaxKind.ExclamationEqualsToken,
  ts.SyntaxKind.ExclamationEqualsEqualsToken,
]);

/** `bodies` are `functionTextsOf`'s newest bodies, read once by the caller: a tree pass is slow. */
export function writerFindings(bodies: ReadonlyMap<string, string>): Finding[] {
  return [...bodies]
    .filter(([fn, body]) => WRITE.test(body) && !WRITERS.includes(fn))
    .map(([fn]) => ({
      file: "supabase/migrations",
      line: 1,
      what: `${fn} writes seller_usual_roles`,
    }));
}

export function sqlPatternFindings(bodies: ReadonlyMap<string, string>): Finding[] {
  return [...bodies]
    .filter(([fn, body]) => fn !== DEFINITION && SQL_FORMS.some((form) => form.test(body)))
    .map(([fn]) => ({
      file: "supabase/migrations",
      line: 1,
      what: `${fn} tells a role question by its own pattern (use ${DEFINITION})`,
    }));
}

/** Whether a literal sits where it is compared with or matched against something. */
function isCompared(node: ts.Node): boolean {
  if (ts.isRegularExpressionLiteral(node)) return true;
  const parent = node.parent;
  if (ts.isBinaryExpression(parent)) return COMPARISONS.has(parent.operatorToken.kind);
  if (ts.isCaseClause(parent)) return true;
  const called = (call: ts.Node) => {
    if (!ts.isCallExpression(call) && !ts.isNewExpression(call)) return "";
    const callee = call.expression;
    return ts.isPropertyAccessExpression(callee) ? callee.name.text : callee.getText();
  };
  if (STRING_TESTS.has(called(parent))) return true;
  // `key.startsWith(…)` on the literal itself, or `["a", "b"].includes(key)`
  const list = ts.isArrayLiteralExpression(parent) ? parent : node;
  return ts.isPropertyAccessExpression(list.parent) && STRING_TESTS.has(list.parent.name.text);
}

export function sourcePatternFindings(file: string, text?: string): Finding[] {
  const findings: Finding[] = [];
  visitTs(
    file,
    (node, source) => {
      const literal = ts.isStringLiteralLike(node) || ts.isRegularExpressionLiteral(node);
      if (!literal || !NAMES.test(node.text) || !isCompared(node)) return;
      findings.push({
        file,
        line: source.getLineAndCharacterOfPosition(node.getStart(source)).line + 1,
        what: "tells a role question by its key (the database's seller_role_key says which)",
      });
    },
    text,
  );
  return findings;
}

const migrations = (): MigrationText[] =>
  walkFiles(["supabase/migrations"], { ext: ["sql"] }).map((file) => ({
    file,
    sql: readFileSync(file, "utf8"),
  }));

/** A planted function's body as the reader answers it, read from its own file alone. */
const planted = (name: string, body: string): Map<string, string> =>
  functionTextsOf([
    {
      file: "supabase/migrations/29990101000000_planted.sql",
      sql: `CREATE FUNCTION public.${name}() RETURNS void LANGUAGE plpgsql AS $$\nBEGIN\n${body}\nEND $$;\n`,
    },
  ]);

describe("a seller's usual role and the role questions (cursor-stage2-scr)", () => {
  it(
    "CF-SUR-1 only the trigger and the seller's door write a usual role; a planted third writer fails",
    () => {
      const bodies = functionTextsOf(migrations());
      expect(report(writerFindings(bodies))).toBe("");
      for (const fn of WRITERS) expect(bodies.get(fn) ?? "").toMatch(WRITE);
      const third = planted(
        "planted_writer",
        "  INSERT INTO public.seller_usual_roles (user_id) VALUES (NULL);",
      );
      expect(writerFindings(third).map((f) => f.what)).toEqual([
        "planted_writer writes seller_usual_roles",
      ]);
    },
    TREE_SCAN_MS,
  );

  it(
    "CF-SUR-2 one helper says which keys are role questions; a planted second pattern fails",
    () => {
      const bodies = functionTextsOf(migrations());
      expect(report(sqlPatternFindings(bodies))).toBe("");
      expect(bodies.get(DEFINITION) ?? "").toMatch(NAMES);
      expect(
        report(walkFiles(["src"], { ext: ["ts", "tsx"] }).flatMap((f) => sourcePatternFindings(f))),
      ).toBe("");

      for (const body of [
        "  PERFORM 1 WHERE 'x' ~ '^(listed_by|provider_type)(-|$)';",
        "  PERFORM 1 FROM public.attributes a WHERE a.attr_key = 'listed_by';",
        "  PERFORM 1 FROM public.attributes a WHERE a.attr_key IN ('unit', 'provider_type');",
        "  PERFORM 1 FROM public.attributes a WHERE a.attr_key LIKE 'listed_by%';",
      ])
        expect(sqlPatternFindings(planted("planted_pattern", body))).toHaveLength(1);
      for (const code of [
        'const yes = key === "listed_by";',
        "const yes = /^provider_type(-|$)/.test(key);",
        'const yes = key.startsWith("listed_by");',
        'const yes = ["listed_by", "unit"].includes(key);',
        'switch (key) { case "provider_type": break; }',
      ])
        expect(sourcePatternFindings("planted.tsx", code), code).toHaveLength(1);
      // a name carried as data is neither a pattern nor a comparison
      expect(sourcePatternFindings("planted.ts", 'const row = { attr_key: "listed_by" };')).toEqual(
        [],
      );
    },
    TREE_SCAN_MS,
  );
});
