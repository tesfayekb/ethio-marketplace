import { readFileSync } from "node:fs";
import { join, relative } from "node:path";
import ts from "typescript";

import { MOST_PAGES } from "../../e2e/helpers/parts";
import { walkFiles } from "./kit";

/**
 * INC-1556, INC-1560 — THE WALKS CENSUS. A browser test whose time grows with a list it walks is
 * refused: (a) a test that navigates inside a loop over a registry imported from `src/` (or an
 * array the same file derives from one by `.map`, `.filter` or `.slice`) unless the test is
 * declared inside a loop over `parts(…)` (e2e/helpers/parts.ts) and walks only its own part;
 * (b) a test that navigates inside a loop over a literal list of more than MOST_PAGES routes (a
 * string or template that starts with "/", or a tuple that starts with one). A registry list a test
 * first bounds with `expect(<list>.length).toBeLessThanOrEqual(MOST_PAGES)` passes rule (a). A
 * navigation is `gotoReady(…)`, `<page>.goto(…)` or a call of a same-file function that makes
 * one; a loop in a same-file function the test calls is judged with the argument the test passes.
 */

export interface WalkFault {
  file: string;
  line: number;
  test: string;
  why: string;
}

const DERIVING = new Set(["map", "filter", "slice"]);
const TEST_MODIFIERS = new Set(["only", "skip", "fixme", "fail"]);

type Fn = ts.FunctionLikeDeclaration;

function unwrap(expr: ts.Expression): ts.Expression {
  let e = expr;
  while (
    ts.isAsExpression(e) ||
    ts.isParenthesizedExpression(e) ||
    ts.isSatisfiesExpression(e) ||
    ts.isTypeAssertionExpression(e) ||
    ts.isNonNullExpression(e)
  )
    e = e.expression;
  return e;
}

/** The identifier a chain of calls and property reads starts from (`PATHS.slice(12)` → PATHS). */
function rootName(expr: ts.Expression): string | null {
  let e = unwrap(expr);
  for (;;) {
    if (ts.isIdentifier(e)) return e.text;
    if (ts.isCallExpression(e)) e = unwrap(e.expression);
    else if (ts.isPropertyAccessExpression(e) || ts.isElementAccessExpression(e))
      e = unwrap(e.expression);
    else return null;
  }
}

function bindingNames(name: ts.BindingName, out: Set<string>): void {
  if (ts.isIdentifier(name)) out.add(name.text);
  else
    for (const element of name.elements)
      if (!ts.isOmittedExpression(element)) bindingNames(element.name, out);
}

function isTestCall(node: ts.CallExpression): boolean {
  const callee = node.expression;
  if (ts.isIdentifier(callee)) return callee.text === "test" || callee.text === "it";
  return (
    ts.isPropertyAccessExpression(callee) &&
    ts.isIdentifier(callee.expression) &&
    callee.expression.text === "test" &&
    TEST_MODIFIERS.has(callee.name.text)
  );
}

export function walkFaults(file: string, text: string): WalkFault[] {
  const source = ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true, ts.ScriptKind.TS);
  const lineOf = (node: ts.Node) =>
    source.getLineAndCharacterOfPosition(node.getStart(source)).line + 1;

  // The registries: every name imported from a module under src/, and every const derived from one.
  const registry = new Set<string>();
  const derivedFrom = new Map<string, string>();
  const fns = new Map<string, Fn>();
  const consts: { name: string; init: ts.Expression; node: ts.Node }[] = [];
  const collect = (node: ts.Node) => {
    if (ts.isImportDeclaration(node) && ts.isStringLiteral(node.moduleSpecifier)) {
      const spec = node.moduleSpecifier.text;
      const bindings = node.importClause?.namedBindings;
      if (/(^|\/)src\//.test(spec) && bindings && ts.isNamedImports(bindings))
        for (const el of bindings.elements) registry.add(el.name.text);
    }
    if (ts.isFunctionDeclaration(node) && node.name) fns.set(node.name.text, node);
    if (ts.isVariableDeclaration(node) && ts.isIdentifier(node.name) && node.initializer) {
      const init = unwrap(node.initializer);
      if (ts.isArrowFunction(init) || ts.isFunctionExpression(init)) fns.set(node.name.text, init);
      else consts.push({ name: node.name.text, init: node.initializer, node });
    }
    ts.forEachChild(node, collect);
  };
  collect(source);
  for (let grew = true; grew; ) {
    grew = false;
    for (const c of consts) {
      const init = unwrap(c.init);
      if (registry.has(c.name) || !ts.isCallExpression(init)) continue;
      const callee = init.expression;
      const parent = ts.isPropertyAccessExpression(callee) ? rootName(callee.expression) : null;
      if (
        parent !== null &&
        ts.isPropertyAccessExpression(callee) &&
        DERIVING.has(callee.name.text) &&
        registry.has(parent)
      ) {
        registry.add(c.name);
        derivedFrom.set(c.name, parent);
        grew = true;
      }
    }
  }

  // A literal list, read through a const the nearest scope declares.
  // A route is a string or template that starts with "/"; a row is a route or a tuple that starts with one.
  const isRoute = (el: ts.Expression): boolean => {
    const e = unwrap(el);
    if (ts.isStringLiteral(e) || ts.isNoSubstitutionTemplateLiteral(e))
      return e.text.startsWith("/");
    if (ts.isTemplateExpression(e)) return e.head.text.startsWith("/");
    if (ts.isArrayLiteralExpression(e))
      return e.elements[0] !== undefined && isRoute(e.elements[0]);
    return false;
  };
  const routeCount = (list: ts.ArrayLiteralExpression): number | null =>
    list.elements.length > 0 && list.elements.every((el) => isRoute(el))
      ? list.elements.length
      : null;
  const literalLength = (expr: ts.Expression, scope: ts.Node): number | null => {
    const e = unwrap(expr);
    if (ts.isArrayLiteralExpression(e)) return routeCount(e);
    if (!ts.isIdentifier(e)) return null;
    const within = consts.filter(
      (c) => c.name === e.text && c.node.pos >= scope.pos && c.node.end <= scope.end,
    );
    const found = within[0] ?? consts.find((c) => c.name === e.text);
    if (!found) return null;
    const init = unwrap(found.init);
    return ts.isArrayLiteralExpression(init) ? routeCount(init) : null;
  };

  const navMemo = new Map<Fn, boolean>();
  const navigates = (node: ts.Node, seen: Set<Fn>): boolean => {
    let found = false;
    const visit = (n: ts.Node) => {
      if (found) return;
      if (ts.isCallExpression(n)) {
        const callee = n.expression;
        if (ts.isIdentifier(callee) && callee.text === "gotoReady") found = true;
        else if (ts.isPropertyAccessExpression(callee) && callee.name.text === "goto") found = true;
        else if (ts.isIdentifier(callee)) {
          const fn = fns.get(callee.text);
          if (fn !== undefined && !seen.has(fn)) {
            if (!navMemo.has(fn)) navMemo.set(fn, navigates(fn, new Set([...seen, fn])));
            if (navMemo.get(fn)) found = true;
          }
        }
      }
      ts.forEachChild(n, visit);
    };
    visit(node);
    return found;
  };

  // A test bounds a registry list by asserting first that it holds at most MOST_PAGES entries:
  // `expect(<list>.length, …).toBeLessThanOrEqual(MOST_PAGES)`.
  const boundIn = (scope: ts.Node, name: string): boolean => {
    let found = false;
    const visit = (n: ts.Node) => {
      if (found) return;
      if (
        ts.isCallExpression(n) &&
        ts.isPropertyAccessExpression(n.expression) &&
        n.expression.name.text === "toBeLessThanOrEqual" &&
        n.arguments[0] !== undefined &&
        ts.isIdentifier(n.arguments[0]) &&
        n.arguments[0].text === "MOST_PAGES"
      ) {
        const expectCall = unwrap(n.expression.expression);
        const subject = ts.isCallExpression(expectCall) ? expectCall.arguments[0] : undefined;
        if (
          subject !== undefined &&
          ts.isPropertyAccessExpression(subject) &&
          subject.name.text === "length" &&
          rootName(subject.expression) === name
        )
          found = true;
      }
      ts.forEachChild(n, visit);
    };
    visit(scope);
    return found;
  };

  const faults: WalkFault[] = [];
  const judgeLoop = (
    loop: ts.ForOfStatement,
    iterable: ts.Expression,
    scope: ts.Node,
    partNames: Set<string>,
    title: string,
    at: ts.Node,
  ) => {
    if (!navigates(loop.statement, new Set())) return;
    const root = rootName(iterable);
    const chain: string[] = [];
    for (let name = root; name !== null && name !== undefined; name = derivedFrom.get(name) ?? null)
      chain.push(name);
    const bounded = chain.some((name) => boundIn(scope, name));
    if (root !== null && registry.has(root) && !partNames.has(root) && !bounded) {
      faults.push({
        file,
        line: lineOf(at),
        test: title,
        why: `walks ${root} in one test, outside parts()`,
      });
      return;
    }
    const length = literalLength(iterable, scope);
    if (length !== null && length > MOST_PAGES)
      faults.push({
        file,
        line: lineOf(at),
        test: title,
        why: `walks ${length} literal routes in one test (at most ${MOST_PAGES})`,
      });
  };

  const visitTests = (node: ts.Node, partNames: Set<string>) => {
    if (ts.isForOfStatement(node)) {
      const expr = unwrap(node.expression);
      let isParts = false;
      const seek = (n: ts.Node) => {
        if (
          ts.isCallExpression(n) &&
          ts.isIdentifier(n.expression) &&
          n.expression.text === "parts"
        )
          isParts = true;
        ts.forEachChild(n, seek);
      };
      seek(expr);
      if (isParts && ts.isVariableDeclarationList(node.initializer)) {
        const names = new Set(partNames);
        for (const decl of node.initializer.declarations) bindingNames(decl.name, names);
        ts.forEachChild(node, (child) => visitTests(child, names));
        return;
      }
    }
    if (ts.isCallExpression(node) && isTestCall(node)) {
      const callback = node.arguments[node.arguments.length - 1];
      const titleArg = node.arguments[0];
      const title = titleArg ? titleArg.getText(source).slice(0, 80) : "(untitled)";
      if (callback && (ts.isArrowFunction(callback) || ts.isFunctionExpression(callback))) {
        const inner = (n: ts.Node) => {
          if (ts.isForOfStatement(n)) judgeLoop(n, n.expression, callback, partNames, title, n);
          const fn =
            ts.isCallExpression(n) && ts.isIdentifier(n.expression)
              ? fns.get(n.expression.text)
              : undefined;
          if (fn !== undefined && ts.isCallExpression(n)) {
            const params = fn.parameters.map((p) => (ts.isIdentifier(p.name) ? p.name.text : ""));
            const ownLoops = (m: ts.Node) => {
              if (ts.isForOfStatement(m)) {
                const root = rootName(m.expression);
                const index = root === null ? -1 : params.indexOf(root);
                const arg = index >= 0 ? n.arguments[index] : undefined;
                if (arg) judgeLoop(m, arg, callback, partNames, title, n);
                else if (index < 0) judgeLoop(m, m.expression, fn, partNames, title, n);
              }
              ts.forEachChild(m, ownLoops);
            };
            if (fn.body) ownLoops(fn.body);
          }
          ts.forEachChild(n, inner);
        };
        if (callback.body) inner(callback.body);
      }
      return;
    }
    ts.forEachChild(node, (child) => visitTests(child, partNames));
  };
  visitTests(source, new Set());
  return faults;
}

/** Every fault of every browser spec under `e2e/` of the tree at `root`. */
export function treeWalkFaults(root: string): WalkFault[] {
  return walkFiles([join(root, "e2e")], { ext: ["ts"] })
    .filter((file) => file.endsWith(".spec.ts"))
    .flatMap((file) =>
      walkFaults(relative(root, file).split("\\").join("/"), readFileSync(file, "utf8")),
    );
}
