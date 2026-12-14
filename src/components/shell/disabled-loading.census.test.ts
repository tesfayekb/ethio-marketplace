import { readFileSync } from "node:fs";

import ts from "typescript";
import { describe, expect, it } from "vitest";

import { TREE_SCAN_MS, visitTs, walkFiles } from "../../../scripts/conformance/kit";
import { literal } from "../../../scripts/lib/pattern";

/**
 * INC-1610 — DQL-1, THE PENDING-READ CONTROLS' CENSUS. A control whose enabled state a read
 * decides is not drawn enabled while that read is pending: a JSX `disabled={…}` that reads a
 * query's `.data` also looks at that query's loading state (`isLoading`, `isPending`,
 * `isFetching`, `isFetched`, `isSuccess` or `status`).
 *
 * It reads every `.tsx` under src (tests aside). A query is a name bound from a hook call
 * (`const q = useX(…)`). From each `disabled` expression it follows, by name, within the file:
 * the initialisers of `const`/`let` names, the parts of a destructured hook answer
 * (`const { data } = useX()` reads as `useX().data`), and, for a component's destructured
 * parameter, every JSX attribute of that name in the file (a prop handed down in the file). A hit reads `q.data` in that closure with no
 * loading look at `q`. `data === undefined` is not a loading look: it is also true after a
 * failed read.
 *
 * It MISSES: a read handed across files (a prop from another module, a context, a store); a
 * query answered through a renamed alias of the hook's answer object; a loading look made
 * elsewhere that the expression does not reach by name. It may over-follow a common name (two
 * `row`s in one file), which only adds text. The residue is FILED below (K2), never grown.
 */

/**
 * The residue on lovable/next b13500e1f after INC-1610 (LS2F ruling 1: named under K2, filed by
 * the supervisor, not moved in this lane), as `file | query | reason | until` (G55's form). A hit
 * matches a line's first two fields; a line without four fields fails. A new hit fails; a listed hit that
 * no longer appears fails until its line is removed, so the list only falls.
 */
const FILED = [
  "src/features/admin-attributes/attribute-dialogs.tsx | holders | drawn before its read answers | INC-1620",
  "src/features/admin-attributes/category-attributes-dialog.tsx | links | drawn before its read answers | INC-1620",
  "src/features/admin/legal/legal-page.tsx | version | drawn before its read answers | INC-1620",
  "src/features/admin/roles/role-detail.tsx | __hook | drawn before its read answers | INC-1620",
  "src/features/admin/translations/ai-bulk-bar.tsx | filteredCount | false positive: countKnown holds the count | INC-1620",
  // The roster's rows exist only once the languages read answers; the stats read now looks.
  "src/features/admin/translations/languages-page.tsx | languages | false positive: the rows exist only once the read answers | INC-1620",
  "src/features/legal/legal-accept-screen.tsx | status | drawn before its read answers | INC-1620",
];

const LOADING = "isLoading|isPending|isFetching|isFetched|isSuccess|status";
const IDENT = /[A-Za-z_$][\w$]*/g;

type Hit = { line: number; text: string; queries: string[] };

export function pendingReadControls(file: string, text: string): Hit[] {
  const names = new Map<string, string[]>();
  const props = new Map<string, string[]>();
  const params = new Set<string>();
  const queries = new Set<string>();
  const disabled: { node: ts.Expression; source: ts.SourceFile }[] = [];
  const add = (name: string, value: string) => names.set(name, [...(names.get(name) ?? []), value]);
  const isHookCall = (node: ts.Expression | undefined): node is ts.CallExpression =>
    node !== undefined &&
    ts.isCallExpression(node) &&
    /^use[A-Z]/.test(node.expression.getText().split(".").pop() ?? "");
  visitTs(
    file,
    (node, source) => {
      if (ts.isParameter(node) && ts.isObjectBindingPattern(node.name)) {
        for (const element of node.name.elements)
          if (ts.isIdentifier(element.name)) params.add(element.name.text);
      }
      if (ts.isVariableDeclaration(node) && node.initializer !== undefined) {
        const init = node.initializer;
        if (ts.isIdentifier(node.name)) {
          // A hook's answer is a source, not a derivation: its arguments are not followed.
          if (isHookCall(init)) queries.add(node.name.text);
          else add(node.name.text, init.getText(source));
        } else if (ts.isObjectBindingPattern(node.name)) {
          for (const element of node.name.elements) {
            if (!ts.isIdentifier(element.name)) continue;
            const property = element.propertyName?.getText(source) ?? element.name.text;
            const holder = isHookCall(init) ? "__hook" : init.getText(source);
            if (isHookCall(init)) queries.add("__hook");
            add(element.name.text, `${holder}.${property}`);
          }
        }
      }
      if (
        ts.isJsxAttribute(node) &&
        node.initializer !== undefined &&
        ts.isJsxExpression(node.initializer) &&
        node.initializer.expression !== undefined
      ) {
        const name = node.name.getText(source);
        if (name === "disabled") disabled.push({ node: node.initializer.expression, source });
        else
          props.set(name, [
            ...(props.get(name) ?? []),
            node.initializer.expression.getText(source),
          ]);
      }
    },
    text,
  );
  for (const name of params) for (const value of props.get(name) ?? []) add(name, value);
  const closure = (start: string) => {
    const seen = new Set<string>();
    const parts = [start];
    for (let at = 0; at < parts.length; at++) {
      for (const name of (parts[at] ?? "").match(IDENT) ?? []) {
        if (seen.has(name)) continue;
        seen.add(name);
        parts.push(...(names.get(name) ?? []));
      }
    }
    return parts.join("\n");
  };
  const hits: Hit[] = [];
  for (const { node, source } of disabled) {
    const reached = closure(node.getText(source));
    const unguarded = [...queries].filter(
      (query) =>
        new RegExp(String.raw`(?<![\w$.])${literal(query)}\.data\b`).test(reached) &&
        !new RegExp(String.raw`(?<![\w$.])${literal(query)}\.(?:${LOADING})\b`).test(reached),
    );
    if (unguarded.length > 0) {
      hits.push({
        line: source.getLineAndCharacterOfPosition(node.getStart(source)).line + 1,
        text: `${node.getText(source).slice(0, 80)} (reads ${unguarded.join(", ")}.data)`,
        queries: unguarded,
      });
    }
  }
  return hits;
}

describe("DQL-1 a control a read decides is not enabled while the read is pending", () => {
  it(
    "DQL-1 no disabled state reads a query's data without its loading state",
    () => {
      const found = walkFiles(["src"], { ext: ["tsx"], skipTests: true });
      expect(found.some((path) => path.endsWith("translations/languages-page.tsx"))).toBe(true);
      const hits = found.flatMap((file) =>
        pendingReadControls(file, readFileSync(file, "utf8")).flatMap((hit) =>
          hit.queries.map((query) => ({ key: `${file} | ${query}`, at: `${file}:${hit.line}` })),
        ),
      );
      const keys = [...new Set(hits.map((hit) => hit.key))].sort();
      expect(FILED.filter((line) => line.split(" | ").length !== 4)).toEqual([]);
      const filedKeys = FILED.map((line) => line.split(" | ").slice(0, 2).join(" | "));
      expect(
        hits.filter((hit) => !filedKeys.includes(hit.key)).map((hit) => `${hit.at} ${hit.key}`),
      ).toEqual([]);
      expect(filedKeys.filter((key) => !keys.includes(key))).toEqual([]);
    },
    TREE_SCAN_MS,
  );

  it("DQL-2 a planted switch that reads a count's data is a hit; its twin that looks at loading is not", () => {
    const fault = `
      function Page() {
        const stats = useStats();
        const counts = stats.data === undefined ? undefined : stats.data;
        return <Table counts={counts} />;
      }
      function Table({ counts }) {
        const blocked = counts !== undefined && counts.remaining > 0;
        return <Switch disabled={blocked} />;
      }`;
    expect(pendingReadControls("planted.tsx", fault)).toHaveLength(1);
    const twin = fault
      .replace("<Table counts={counts} />", "<Table counts={counts} pending={stats.isLoading} />")
      .replace("function Table({ counts })", "function Table({ counts, pending })")
      .replace("const blocked = ", "const blocked = pending || ");
    expect(pendingReadControls("planted.tsx", twin)).toEqual([]);
    expect(
      pendingReadControls(
        "planted.tsx",
        "function A() { const { data } = useX(); return <B disabled={data === undefined} />; }",
      ),
    ).toHaveLength(1);
  });
});
