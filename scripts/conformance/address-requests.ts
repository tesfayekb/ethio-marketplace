import { readFileSync } from "node:fs";
import ts from "typescript";

import { visitTs } from "./kit";

/**
 * INC-1768 (cursor-stage3-x4, contract 11) — a browser test's direct request to a route whose dial
 * counts by address brings an address of its own, so two runs from one runner never spend one
 * count. The routes and their methods are read from `defineRoute`'s `rate`; an own address is
 * `x-forwarded-for`, or `x-e2e-catalog-find-key`, which the E2E build's `clientAddress` reads first.
 */

export const OWN_ADDRESS = ["x-forwarded-for", "x-e2e-catalog-find-key"];
const VERBS = ["get", "post", "put", "patch", "delete", "head", "fetch"];

type Declared = ReadonlyMap<string, ts.Expression>;

/** Every `const`/`let` of a file by name; a name declared twice is left out. */
function declarations(source: ts.SourceFile): Declared {
  const found = new Map<string, ts.Expression>();
  const twice = new Set<string>();
  const walk = (node: ts.Node) => {
    if (
      ts.isVariableDeclaration(node) &&
      ts.isIdentifier(node.name) &&
      node.initializer !== undefined
    ) {
      if (found.has(node.name.text)) twice.add(node.name.text);
      found.set(node.name.text, node.initializer);
    }
    ts.forEachChild(node, walk);
  };
  walk(source);
  for (const name of twice) found.delete(name);
  return found;
}

function property(object: ts.Expression | undefined, name: string): ts.Expression | undefined {
  if (object === undefined || !ts.isObjectLiteralExpression(object)) return undefined;
  for (const entry of object.properties) {
    if (entry.name === undefined) continue;
    const key = ts.isStringLiteral(entry.name) ? entry.name.text : entry.name.getText();
    if (key !== name) continue;
    if (ts.isPropertyAssignment(entry)) return entry.initializer;
    if (ts.isShorthandPropertyAssignment(entry)) return entry.name;
  }
  return undefined;
}

function resolved(node: ts.Expression | undefined, declared: Declared): ts.Expression | undefined {
  if (node !== undefined && ts.isIdentifier(node)) return declared.get(node.text) ?? node;
  return node;
}

/** `METHOD /path` for every handler whose `rate` holds the key `address`. */
export function addressRoutes(files: ReadonlyMap<string, string>): Set<string> {
  const found = new Set<string>();
  for (const [file, text] of files) {
    const source = ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true);
    const declared = declarations(source);
    visitTs(
      file,
      (node) => {
        if (!ts.isCallExpression(node) || !ts.isCallExpression(node.expression)) return;
        if (node.expression.expression.getText() !== "createFileRoute") return;
        const path = node.expression.arguments[0];
        const handlers = property(property(node.arguments[0], "server"), "handlers");
        if (path === undefined || !ts.isStringLiteral(path)) return;
        if (handlers === undefined || !ts.isObjectLiteralExpression(handlers)) return;
        for (const entry of handlers.properties) {
          const method = entry.name?.getText() ?? "";
          const value = resolved(property(handlers, method), declared);
          if (value === undefined || !ts.isCallExpression(value)) continue;
          const spec = resolved(value.arguments[0], declared);
          const rate = resolved(property(spec, "rate"), declared);
          if (rate !== undefined && /key:\s*"(?:address|visitor)"/.test(rate.getText()))
            found.add(`${method} ${path.text}`);
        }
      },
      text,
    );
  }
  return found;
}

/** The literal union a parameter is typed with, `"/a" | "/b"`. */
function parameterValues(name: ts.Identifier): string[] {
  for (let at: ts.Node | undefined = name; at !== undefined; at = at.parent) {
    if (!ts.isFunctionLike(at)) continue;
    const parameter = at.parameters.find((p) => p.name.getText() === name.text);
    const type = parameter?.type;
    if (type === undefined) continue;
    const types = ts.isUnionTypeNode(type) ? [...type.types] : [type];
    return types.flatMap((t) =>
      ts.isLiteralTypeNode(t) && ts.isStringLiteral(t.literal) ? [t.literal.text] : [],
    );
  }
  return [];
}

/** The texts an expression can begin with; `whole` is false once a part is unknown. */
function texts(node: ts.Expression, declared: Declared): { value: string; whole: boolean }[] {
  if (ts.isStringLiteralLike(node)) return [{ value: node.text, whole: true }];
  if (ts.isIdentifier(node)) {
    const values = parameterValues(node);
    if (values.length > 0) return values.map((value) => ({ value, whole: true }));
    const value = declared.get(node.text);
    return value === undefined ? [{ value: "", whole: false }] : texts(value, declared);
  }
  const parts: (string | ts.Expression)[] = [];
  if (ts.isTemplateExpression(node)) {
    parts.push(node.head.text);
    for (const span of node.templateSpans) parts.push(span.expression, span.literal.text);
  } else if (ts.isBinaryExpression(node) && node.operatorToken.kind === ts.SyntaxKind.PlusToken) {
    parts.push(node.left, node.right);
  } else return [{ value: "", whole: false }];
  let built = [{ value: "", whole: true }];
  for (const part of parts) {
    const next = typeof part === "string" ? [{ value: part, whole: true }] : texts(part, declared);
    built = built.flatMap((before) =>
      before.whole
        ? next.map((after) => ({ value: before.value + after.value, whole: after.whole }))
        : [before],
    );
  }
  return built;
}

function headerNames(node: ts.Expression | undefined, declared: Declared): string[] {
  const object = resolved(node, declared);
  if (object === undefined || !ts.isObjectLiteralExpression(object)) return [];
  return object.properties.flatMap((entry) => {
    if (ts.isSpreadAssignment(entry)) return headerNames(entry.expression, declared);
    const name = entry.name;
    if (name === undefined) return [];
    return [(ts.isStringLiteral(name) ? name.text : name.getText()).toLowerCase()];
  });
}

/** Each direct request of a browser test to an address-dialled route with no address of its own. */
export function addressFindings(
  files: ReadonlyMap<string, string>,
  routes: ReadonlySet<string>,
): string[] {
  const found: string[] = [];
  for (const [file, text] of files) {
    const source = ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true);
    const declared = declarations(source);
    const walk = (node: ts.Node) => {
      ts.forEachChild(node, walk);
      if (!ts.isCallExpression(node)) return;
      const callee = node.expression;
      let verb: string;
      if (ts.isPropertyAccessExpression(callee)) {
        const on = callee.expression.getText(source);
        if (!/(?:^|\.)(?:request|api)$/.test(on) || !VERBS.includes(callee.name.text)) return;
        verb = callee.name.text;
      } else if (ts.isIdentifier(callee) && callee.text === "fetch") verb = "fetch";
      else return;
      const [url, options] = node.arguments;
      if (url === undefined) return;
      const settings = resolved(options, declared);
      const declaredMethod = property(settings, "method");
      const method =
        verb !== "fetch"
          ? verb.toUpperCase()
          : declaredMethod !== undefined && ts.isStringLiteralLike(declaredMethod)
            ? declaredMethod.text.toUpperCase()
            : "GET";
      const own = headerNames(property(settings, "headers"), declared).some((name) =>
        OWN_ADDRESS.includes(name),
      );
      if (own) return;
      for (const { value } of texts(url, declared)) {
        const route = `${method} ${value.split("?")[0] ?? ""}`;
        if (!routes.has(route)) continue;
        const line = source.getLineAndCharacterOfPosition(node.getStart(source)).line + 1;
        found.push(`${file}:${line} ${route}`);
      }
    };
    walk(source);
  }
  return found.sort();
}

export function readFiles(files: string[], root: string): Map<string, string> {
  return new Map(
    files.map((file) => [file.slice(root.length + 1), readFileSync(file, "utf8")] as const),
  );
}
