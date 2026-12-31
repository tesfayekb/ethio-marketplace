import { existsSync, mkdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import ts from "typescript";
import { afterAll, describe, expect, it } from "vitest";
import { readAllowlist, report, TREE_SCAN_MS, visitTs, walkFiles } from "./kit";

/**
 * INC-940 (Foundations turn 34f) — A PART FETCHED AFTER THE FIRST PAINT HOLDS ITS BOX FROM THE
 * FIRST PAINT. A piece of the page whose code or data arrives late (a `resilientLazy` or `lazy`
 * component, anything behind `<Suspense>`) draws, while it waits and when it cannot download, a
 * place the size of what it will show, so nothing around it moves when it arrives (WCAG 2.2's
 * predictable layout; Core Web Vitals' cumulative layout shift). The mechanism is the reserving
 * frame — MapFrame (src/features/posting/map/map-frame.tsx), which draws the still map's box and
 * caption from the same module the map draws them from (src/features/posting/map/still-map.ts), and
 * FeedFallback (src/components/marketplace/feed-fallback.tsx), which draws the feed's first row
 * from the card's own size classes (INC-945). RESERVERS names each reserver with its module.
 *
 * The census reads every browser file (tests excepted) for each `resilientLazy(…)` / `lazy(…)`
 * binding and each `<Suspense fallback={…}>`. A consumer is keyed `<file>#<name>`: the lazy
 * binding's name, or the tag of the Suspense's first child element. Each of its places — the
 * resilientLazy fallback and every Suspense fallback around it — holds its box: it renders a
 * RESERVER, directly or through a function of the same file that does. Otherwise the consumer
 * carries an allowance (`<file>#<name> | reason | until`) in holds-its-box-allowlist.txt. What the
 * census does not judge: whether a reserver's size equals what it reserves for — MFR-2 proves that
 * for MapFrame, FHB-2 for FeedFallback, and ALS-1 on the built page.
 *
 * INC-1200 — A TOP-LAYER OVERLAY HAS NO BOX TO HOLD. A late part is an overlay when its loader
 * (`import("…").then((m) => m.Name)`) names an exported component whose every return is null or an
 * element of one of OVERLAY_ROOTS, imported from that root's module. An overlay's place that draws
 * nothing (a fallback component that only returns null; `<Suspense fallback={null}>`) passes by
 * kind; a place that draws anything for it is still a finding, since it would draw in the page's
 * flow. The kind follows the binding across files (`export const LazyX = resilientLazy(…)` in one
 * file, `<LazyX>` in another). A loader, a component or an import the census cannot resolve
 * statically — a default import, a re-export, a computed specifier — is not an overlay. Whether a
 * root truly draws on the top layer is its primitive's contract (HB-3 reads its portal), not this
 * census's proof.
 *
 * LSEC3 (DEC-757) — A LATE PART THAT IS A GATE AROUND NOTHING DRAWS NOTHING OF ITS OWN. A gate
 * (OVERLAY_GATES) draws its children and, beside them, only a top-layer overlay of its own
 * (HB-11 reads that in its module). The component a loader names may return, in place of a root,
 * an element of a gate imported from the gate's own module whose one child is a render function
 * that returns only null or an element of a same-file function returning only null: the shop's
 * second step is the step-up gate around a part that runs the step once
 * (src/features/shops/shop-step-up.tsx). A gate whose child draws anything, a gate of another
 * module, and a part that draws beside its gate are findings as before.
 *
 * LX1 part 2 — A LATE PART INSIDE A TOP-LAYER SURFACE HAS NO BOX OF THE PAGE'S TO HOLD. A place whose
 * JSX stands inside one of OVERLAY_CONTENTS (the ad page's message sheet and the Guide sheet draw
 * their own surface and fetch its body) is out of the page's flow, whatever it draws. A Suspense
 * passes when it stands there; a lazy binding passes when it is its file's own (never exported) and
 * every place that draws it stands there. A binding drawn anywhere else is a finding as before.
 */

type Finding = { file: string; line: number; what: string };

/** The components whose rendering holds a late part's box, each with the module that exports it. */
export const RESERVERS = [
  { name: "MapFrame", module: "src/features/posting/map/map-frame.tsx" },
  { name: "FeedFallback", module: "src/components/marketplace/feed-fallback.tsx" },
] as const;

/** The top-layer primitives: each draws through a portal and takes no box in the page's flow. */
export const OVERLAY_ROOTS = [
  { name: "Dialog", module: "src/components/ui/dialog.tsx" },
  { name: "Sheet", module: "src/components/ui/sheet.tsx" },
] as const;

/** The surfaces those roots draw: what stands inside one is on the top layer, not in the page's flow. */
export const OVERLAY_CONTENTS = [
  { name: "DialogContent", module: "src/components/ui/dialog.tsx" },
  { name: "SheetContent", module: "src/components/ui/sheet.tsx" },
] as const;

/** The gates: each draws its children and, beside them, only a top-layer overlay of its own. */
export const OVERLAY_GATES = [
  { name: "StepUpGate", module: "src/features/auth/mfa/step-up-gate.tsx" },
] as const;

const LAZY_CALLS = new Set(["resilientLazy", "lazy"]);

function rendersReserver(text: string): boolean {
  return RESERVERS.some(({ name }) => new RegExp(`<${name}[\\s/>]`).test(text));
}

/** The text of the function `name` declares in `source` (a declaration or a const arrow), if any. */
function functionText(source: ts.SourceFile, name: string): string | undefined {
  let found: string | undefined;
  const walk = (node: ts.Node) => {
    if (found !== undefined) return;
    if (ts.isFunctionDeclaration(node) && node.name?.text === name) found = node.getText(source);
    else if (
      ts.isVariableDeclaration(node) &&
      ts.isIdentifier(node.name) &&
      node.name.text === name &&
      node.initializer !== undefined &&
      (ts.isArrowFunction(node.initializer) || ts.isFunctionExpression(node.initializer))
    )
      found = node.initializer.getText(source);
    ts.forEachChild(node, walk);
  };
  walk(source);
  return found;
}

/** Whether a fallback expression holds its box: a reserver, or a same-file function that renders one. */
function holds(expression: ts.Expression | undefined, source: ts.SourceFile): boolean {
  if (expression === undefined) return false;
  if (ts.isIdentifier(expression)) {
    const body = functionText(source, expression.text);
    return body !== undefined && rendersReserver(body);
  }
  const text = expression.getText(source);
  if (rendersReserver(text)) return true;
  if (ts.isJsxSelfClosingElement(expression) || ts.isJsxElement(expression)) {
    const tag = (
      ts.isJsxSelfClosingElement(expression) ? expression : expression.openingElement
    ).tagName.getText(source);
    const body = functionText(source, tag);
    return body !== undefined && rendersReserver(body);
  }
  return false;
}

function firstChildTag(element: ts.JsxElement, source: ts.SourceFile): string {
  for (const child of element.children) {
    if (ts.isJsxSelfClosingElement(child)) return child.tagName.getText(source);
    if (ts.isJsxElement(child)) return child.openingElement.tagName.getText(source);
  }
  return "(no element child)";
}

const parsed = new Map<string, ts.SourceFile>();

function sourceOf(file: string): ts.SourceFile {
  const known = parsed.get(file);
  if (known !== undefined) return known;
  const source = ts.createSourceFile(
    file,
    readFileSync(file, "utf8"),
    ts.ScriptTarget.Latest,
    true,
    file.endsWith(".tsx") ? ts.ScriptKind.TSX : ts.ScriptKind.TS,
  );
  parsed.set(file, source);
  return source;
}

/** The file a module specifier names from `from` (`@/…` under src/, `./…` beside it), if one exists. */
function resolveModule(from: string, specifier: string): string | undefined {
  const base = specifier.startsWith("@/")
    ? join("src", specifier.slice(2))
    : specifier.startsWith(".")
      ? join(dirname(from), specifier)
      : undefined;
  if (base === undefined) return undefined;
  return [`${base}.tsx`, `${base}.ts`, base, join(base, "index.tsx"), join(base, "index.ts")].find(
    (candidate) => existsSync(candidate) && statSync(candidate).isFile(),
  );
}

/** The module a named import of `local` comes from in `source`, with the name it is exported as. */
function importOf(
  source: ts.SourceFile,
  local: string,
): { module: string; name: string } | undefined {
  for (const statement of source.statements) {
    if (!ts.isImportDeclaration(statement) || !ts.isStringLiteral(statement.moduleSpecifier))
      continue;
    const bindings = statement.importClause?.namedBindings;
    if (bindings === undefined || !ts.isNamedImports(bindings)) continue;
    for (const element of bindings.elements) {
      if (element.name.text !== local) continue;
      const module = resolveModule(source.fileName, statement.moduleSpecifier.text);
      return module === undefined
        ? undefined
        : { module, name: (element.propertyName ?? element.name).text };
    }
  }
  return undefined;
}

function hasExport(node: ts.Node): boolean {
  return (
    ts.canHaveModifiers(node) &&
    (ts.getModifiers(node) ?? []).some((m) => m.kind === ts.SyntaxKind.ExportKeyword)
  );
}

/** Whether `source` exports `name` itself (a modifier, or a local `export { name }`; never a re-export). */
function exportsOwn(source: ts.SourceFile, name: string): boolean {
  return source.statements.some(
    (statement) =>
      ts.isExportDeclaration(statement) &&
      statement.moduleSpecifier === undefined &&
      statement.exportClause !== undefined &&
      ts.isNamedExports(statement.exportClause) &&
      statement.exportClause.elements.some(
        (element) => element.name.text === name && element.propertyName === undefined,
      ),
  );
}

type FunctionNode = ts.FunctionDeclaration | ts.ArrowFunction | ts.FunctionExpression;

/** The top-level function `name` of `source` (a declaration, or a const arrow or function). */
function topFunction(
  source: ts.SourceFile,
  name: string,
): { node: FunctionNode; exported: boolean } | undefined {
  for (const statement of source.statements) {
    if (ts.isFunctionDeclaration(statement) && statement.name?.text === name)
      return { node: statement, exported: hasExport(statement) || exportsOwn(source, name) };
    if (!ts.isVariableStatement(statement)) continue;
    for (const declaration of statement.declarationList.declarations) {
      const init = declaration.initializer;
      if (
        ts.isIdentifier(declaration.name) &&
        declaration.name.text === name &&
        init !== undefined &&
        (ts.isArrowFunction(init) || ts.isFunctionExpression(init))
      )
        return { node: init, exported: hasExport(statement) || exportsOwn(source, name) };
    }
  }
  return undefined;
}

/** What a function returns: its concise body, or every return of its own body (nested functions excepted). */
function returnsOf(fn: FunctionNode): (ts.Expression | undefined)[] {
  if (fn.body === undefined) return [];
  if (!ts.isBlock(fn.body)) return [fn.body];
  const found: (ts.Expression | undefined)[] = [];
  const walk = (node: ts.Node) => {
    if (ts.isFunctionLike(node) || ts.isClassLike(node)) return;
    if (ts.isReturnStatement(node)) found.push(node.expression);
    ts.forEachChild(node, walk);
  };
  ts.forEachChild(fn.body, walk);
  return found;
}

function unwrap(expression: ts.Expression | undefined): ts.Expression | undefined {
  let current = expression;
  while (current !== undefined && ts.isParenthesizedExpression(current))
    current = current.expression;
  return current;
}

const isNull = (expression: ts.Expression | undefined) =>
  unwrap(expression)?.kind === ts.SyntaxKind.NullKeyword;

/** Whether a function draws nothing: it returns, and every return is null. */
function returnsOnlyNull(fn: FunctionNode): boolean {
  const values = returnsOf(fn);
  return values.length > 0 && values.every(isNull);
}

/** Whether a resilientLazy fallback draws nothing: an inline function, or a same-file one, returning only null. */
function drawsNothing(expression: ts.Expression | undefined, source: ts.SourceFile): boolean {
  const value = unwrap(expression);
  if (value === undefined) return false;
  if (ts.isArrowFunction(value) || ts.isFunctionExpression(value)) return returnsOnlyNull(value);
  if (!ts.isIdentifier(value)) return false;
  const local = topFunction(source, value.text);
  return local !== undefined && returnsOnlyNull(local.node);
}

/** Whether an element's tag is an overlay root imported from that root's own module. */
function isOverlayRoot(expression: ts.Expression | undefined, source: ts.SourceFile): boolean {
  const value = unwrap(expression);
  if (value === undefined || !(ts.isJsxElement(value) || ts.isJsxSelfClosingElement(value)))
    return false;
  const tag = (ts.isJsxElement(value) ? value.openingElement : value).tagName;
  if (!ts.isIdentifier(tag)) return false;
  const origin = importOf(source, tag.text);
  return OVERLAY_ROOTS.some(
    (root) => origin !== undefined && origin.name === root.name && origin.module === root.module,
  );
}

/** The module and export a lazy call's loader names: `() => import("m").then((x) => x.Name)`. */
function loaderTarget(call: ts.CallExpression): { specifier: string; name: string } | undefined {
  const loader = call.arguments[0];
  if (loader === undefined || !ts.isArrowFunction(loader) || !ts.isCallExpression(loader.body))
    return undefined;
  const then = loader.body;
  if (!ts.isPropertyAccessExpression(then.expression) || then.expression.name.text !== "then")
    return undefined;
  const load = then.expression.expression;
  if (!ts.isCallExpression(load) || load.expression.kind !== ts.SyntaxKind.ImportKeyword)
    return undefined;
  const specifier = load.arguments[0];
  const pick = then.arguments[0];
  if (
    specifier === undefined ||
    !ts.isStringLiteral(specifier) ||
    pick === undefined ||
    !ts.isArrowFunction(pick) ||
    pick.parameters.length !== 1
  )
    return undefined;
  const param = pick.parameters[0].name;
  const body = pick.body;
  if (
    !ts.isIdentifier(param) ||
    !ts.isPropertyAccessExpression(body) ||
    !ts.isIdentifier(body.expression) ||
    body.expression.text !== param.text
  )
    return undefined;
  return { specifier: specifier.text, name: body.name.text };
}

/** Whether an element is of a same-file function that draws nothing (its every return null). */
function isNothingDrawn(expression: ts.Expression | undefined, source: ts.SourceFile): boolean {
  const value = unwrap(expression);
  if (value === undefined || !ts.isJsxSelfClosingElement(value)) return false;
  if (!ts.isIdentifier(value.tagName)) return false;
  const local = topFunction(source, value.tagName.text);
  return local !== undefined && returnsOnlyNull(local.node);
}

/**
 * Whether an element is a gate, imported from the gate's own module, around nothing: its one child
 * a render function whose every return is null or an element that draws nothing (LSEC3).
 */
function isEmptyGate(expression: ts.Expression | undefined, source: ts.SourceFile): boolean {
  const value = unwrap(expression);
  if (value === undefined || !ts.isJsxElement(value)) return false;
  const tag = value.openingElement.tagName;
  if (!ts.isIdentifier(tag)) return false;
  const origin = importOf(source, tag.text);
  if (
    !OVERLAY_GATES.some(
      (gate) => origin !== undefined && origin.name === gate.name && origin.module === gate.module,
    )
  )
    return false;
  const children = value.children.filter(
    (child) => !(ts.isJsxText(child) && child.containsOnlyTriviaWhiteSpaces),
  );
  const only = children.length === 1 ? children[0] : undefined;
  const render =
    only !== undefined && ts.isJsxExpression(only) ? unwrap(only.expression) : undefined;
  if (render === undefined || !(ts.isArrowFunction(render) || ts.isFunctionExpression(render)))
    return false;
  const drawn = returnsOf(render);
  return drawn.length > 0 && drawn.every((one) => isNull(one) || isNothingDrawn(one, source));
}

/** Whether a lazy call fetches an overlay: its loader's component returns an overlay root, a gate around nothing, or null. */
function fetchesOverlay(call: ts.CallExpression, file: string): boolean {
  const target = loaderTarget(call);
  const module = target === undefined ? undefined : resolveModule(file, target.specifier);
  if (target === undefined || module === undefined) return false;
  const source = sourceOf(module);
  const component = topFunction(source, target.name);
  if (component === undefined || !component.exported) return false;
  const values = returnsOf(component.node);
  const top = (value: ts.Expression | undefined) =>
    isOverlayRoot(value, source) || isEmptyGate(value, source);
  return values.some(top) && values.every((value) => isNull(value) || top(value));
}

/** The lazy call `name` is bound to at the top of `source` (`[export] const name = resilientLazy(…)`). */
function lazyBinding(
  source: ts.SourceFile,
  name: string,
): { call: ts.CallExpression; exported: boolean } | undefined {
  for (const statement of source.statements) {
    if (!ts.isVariableStatement(statement)) continue;
    for (const declaration of statement.declarationList.declarations) {
      const init = declaration.initializer;
      if (
        ts.isIdentifier(declaration.name) &&
        declaration.name.text === name &&
        init !== undefined &&
        ts.isCallExpression(init) &&
        ts.isIdentifier(init.expression) &&
        LAZY_CALLS.has(init.expression.text)
      )
        return { call: init, exported: hasExport(statement) || exportsOwn(source, name) };
    }
  }
  return undefined;
}

/** Whether a Suspense's first child is an overlay: a lazy binding of its file, or one imported from another. */
function childIsOverlay(tag: string, source: ts.SourceFile): boolean {
  const local = lazyBinding(source, tag);
  if (local !== undefined) return fetchesOverlay(local.call, source.fileName);
  const origin = importOf(source, tag);
  if (origin === undefined) return false;
  const remote = lazyBinding(sourceOf(origin.module), origin.name);
  return remote !== undefined && remote.exported && fetchesOverlay(remote.call, origin.module);
}

/** Whether an element stands inside a top-layer surface imported from that surface's own module. */
function insideTopLayer(node: ts.Node, source: ts.SourceFile): boolean {
  for (let at: ts.Node | undefined = node.parent; at !== undefined; at = at.parent) {
    if (!ts.isJsxElement(at) || !ts.isIdentifier(at.openingElement.tagName)) continue;
    const origin = importOf(source, at.openingElement.tagName.text);
    if (
      OVERLAY_CONTENTS.some(
        (surface) =>
          origin !== undefined && origin.name === surface.name && origin.module === surface.module,
      )
    )
      return true;
  }
  return false;
}

/** Whether a file's own lazy binding is drawn, and only ever inside a top-layer surface. */
function drawnOnTopLayerOnly(name: string, source: ts.SourceFile): boolean {
  if (lazyBinding(source, name)?.exported !== false) return false;
  const places: ts.Node[] = [];
  const walk = (node: ts.Node) => {
    if (
      (ts.isJsxOpeningElement(node) || ts.isJsxSelfClosingElement(node)) &&
      node.tagName.getText(source) === name
    )
      places.push(ts.isJsxOpeningElement(node) ? node.parent : node);
    ts.forEachChild(node, walk);
  };
  walk(source);
  return places.length > 0 && places.every((place) => insideTopLayer(place, source));
}

export function holdsItsBoxCensus(files: string[]): {
  consumers: string[];
  findings: Finding[];
  overlays: string[];
} {
  const consumers = new Set<string>();
  const findings: Finding[] = [];
  const overlays = new Set<string>();
  for (const file of files) {
    visitTs(file, (node, source) => {
      const line = () => source.getLineAndCharacterOfPosition(node.getStart(source)).line + 1;
      if (
        ts.isCallExpression(node) &&
        ts.isIdentifier(node.expression) &&
        LAZY_CALLS.has(node.expression.text) &&
        ts.isVariableDeclaration(node.parent) &&
        ts.isIdentifier(node.parent.name)
      ) {
        const key = `${file}#${node.parent.name.text}`;
        consumers.add(key);
        if (node.expression.text !== "resilientLazy" || holds(node.arguments[2], source)) return;
        if (
          (drawsNothing(node.arguments[2], source) && fetchesOverlay(node, file)) ||
          drawnOnTopLayerOnly(node.parent.name.text, source)
        )
          overlays.add(key);
        else
          findings.push({
            file: key,
            line: line(),
            what: "its place when it cannot download does not hold its box",
          });
        return;
      }
      if (ts.isJsxElement(node) && node.openingElement.tagName.getText(source) === "Suspense") {
        const tag = firstChildTag(node, source);
        const key = `${file}#${tag}`;
        consumers.add(key);
        const fallback = node.openingElement.attributes.properties.find(
          (property): property is ts.JsxAttribute =>
            ts.isJsxAttribute(property) && property.name.getText(source) === "fallback",
        );
        const value =
          fallback?.initializer !== undefined && ts.isJsxExpression(fallback.initializer)
            ? fallback.initializer.expression
            : undefined;
        if (holds(value, source)) return;
        if ((isNull(value) && childIsOverlay(tag, source)) || insideTopLayer(node, source))
          overlays.add(key);
        else
          findings.push({
            file: key,
            line: line(),
            what: "its place while it loads does not hold its box",
          });
      }
    });
  }
  const found = new Set(findings.map((hit) => hit.file));
  return {
    consumers: [...consumers].sort(),
    findings,
    overlays: [...overlays].filter((key) => !found.has(key)).sort(),
  };
}

const ALLOWLIST = "scripts/conformance/holds-its-box-allowlist.txt";
const BROWSER = walkFiles(["src"], { ext: ["ts", "tsx"], skipTests: true }).filter(
  (file) => !/(?:^|\/)(?:test|server)\//.test(file) && !file.endsWith(".d.ts"),
);
const { consumers, findings, overlays } = holdsItsBoxCensus(BROWSER);
const allowances = readAllowlist(
  ALLOWLIST,
  findings.map((hit) => hit.file),
);

describe("a part fetched after the first paint holds its box (INC-940)", () => {
  it(
    "HB-1 every lazy part's places hold its box through a reserver, or the part has a live allowance",
    () => {
      console.log(
        `[HB-1] late parts: ${consumers.length}; overlays passed by kind: ${overlays.length}; outside the mechanism: ${new Set(findings.map((hit) => hit.file)).size}; allowlist: ${allowances.size}`,
      );
      expect(consumers.length).toBeGreaterThanOrEqual(13);
      expect(report(findings.filter((hit) => !allowances.has(hit.file)))).toBe("");
      // The mechanism's own consumers stay on it: they are never allowlisted.
      for (const key of [
        "src/features/posting/preview/listing-detail.tsx#MapPreview",
        "src/features/posting/step-where.tsx#MapPreview",
      ]) {
        expect(consumers).toContain(key);
        expect(allowances.has(key)).toBe(false);
      }
    },
    TREE_SCAN_MS,
  );

  it("HB-2 the census sees a planted text place, an empty place and a silent download, and passes a reserver", () => {
    const dir = "node_modules/.cache/holds-its-box";
    mkdirSync(dir, { recursive: true });
    const text = `${dir}/hb-text.tsx`;
    const empty = `${dir}/hb-empty.tsx`;
    const silent = `${dir}/hb-silent.tsx`;
    const good = `${dir}/hb-good.tsx`;
    try {
      writeFileSync(
        text,
        'import { Suspense, lazy } from "react";\nconst Map = lazy(() => import("./map"));\nexport const A = () => (\n  <Suspense fallback={<p>Map pin</p>}>\n    <Map />\n  </Suspense>\n);\n',
      );
      writeFileSync(
        empty,
        'import { Suspense } from "react";\nimport { Feed } from "./feed";\nexport const B = () => (\n  <Suspense fallback={null}>\n    <Feed />\n  </Suspense>\n);\n',
      );
      writeFileSync(
        silent,
        'import { resilientLazy } from "@/lib/resilient-lazy";\nfunction Nothing() {\n  return null;\n}\nexport const Map = resilientLazy(() => import("./map"), "the map", Nothing);\n',
      );
      writeFileSync(
        good,
        'import { Suspense } from "react";\nimport { resilientLazy } from "@/lib/resilient-lazy";\nimport { MapFrame } from "./map-frame";\nfunction Word() {\n  return <MapFrame precision={null}>x</MapFrame>;\n}\nconst Map = resilientLazy(() => import("./map"), "the map", Word);\nexport const C = () => (\n  <Suspense fallback={<Word />}>\n    <Map />\n  </Suspense>\n);\nexport const D = () => (\n  <Suspense fallback={<MapFrame precision="exact" />}>\n    <Map />\n  </Suspense>\n);\n',
      );
      const result = holdsItsBoxCensus([text, empty, silent, good]);
      expect(result.consumers).toEqual(
        [`${empty}#Feed`, `${good}#Map`, `${silent}#Map`, `${text}#Map`].sort(),
      );
      expect(report(result.findings)).toBe(
        [
          `${empty}#Feed:4 its place while it loads does not hold its box`,
          `${silent}#Map:5 its place when it cannot download does not hold its box`,
          `${text}#Map:4 its place while it loads does not hold its box`,
        ].join("\n"),
      );
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it("HB-3 every reserver exists, every overlay root is its module's portal-drawing root, and the allowlist's lines are live, reasoned and dated", () => {
    for (const reserver of RESERVERS) {
      const text = readFileSync(reserver.module, "utf8");
      expect(text).toMatch(new RegExp(`export function ${reserver.name}\\(`));
    }
    for (const root of OVERLAY_ROOTS) {
      const text = readFileSync(root.module, "utf8");
      expect(text).toMatch(new RegExp(`^const ${root.name} = \\w+\\.Root;$`, "m"));
      expect(text).toMatch(new RegExp(`^export \\{[^}]*\\b${root.name},`, "m"));
      expect(text).toMatch(/<\w+Portal>/);
    }
    for (const surface of OVERLAY_CONTENTS) {
      const text = readFileSync(surface.module, "utf8");
      expect(text).toMatch(new RegExp(`^export \\{[^}]*\\b${surface.name},`, "m"));
      expect(OVERLAY_ROOTS.some((root) => root.module === surface.module)).toBe(true);
    }
    for (const allowance of allowances.values()) {
      expect(allowance.reason.length).toBeGreaterThan(20);
      expect(allowance.until).toMatch(/^(?:\d{4}-\d{2}-\d{2}|INC-\d+|DEC-\d+)$/);
    }
  });
});

describe("a top-layer overlay with empty places has no box to hold (INC-1200)", () => {
  const ROOT = "node_modules/.cache/holds-its-box-kind";
  afterAll(() => rmSync(ROOT, { recursive: true, force: true }));

  /** Plants `files` (name → text) in a fresh folder; answers the folder. */
  function plant(name: string, files: Record<string, string[]>): string {
    const dir = `${ROOT}/${name}`;
    rmSync(dir, { recursive: true, force: true });
    mkdirSync(dir, { recursive: true });
    for (const [file, lines] of Object.entries(files))
      writeFileSync(`${dir}/${file}`, lines.join("\n"));
    return dir;
  }

  const X_DIALOG = [
    'import { Dialog, DialogContent } from "@/components/ui/dialog";',
    "export function XDialog({ open }: { open: boolean }) {",
    "  return (",
    "    <Dialog open={open}>",
    "      <DialogContent>x</DialogContent>",
    "    </Dialog>",
    "  );",
    "}",
  ];
  const Y_SHEET = [
    'import { Sheet as Drawer, SheetContent } from "@/components/ui/sheet";',
    "export const YSheet = ({ open }: { open: boolean }) => {",
    "  const later = () => <p>never the root</p>;",
    "  if (!open) return null;",
    "  return <Drawer open>{later()}<SheetContent /></Drawer>;",
    "};",
  ];
  const X_PANEL = [
    "export function XPanel({ open }: { open: boolean }) {",
    "  return <div>{open}</div>;",
    "}",
  ];

  it("HB-4 an overlay (its component's root a Dialog or Sheet) with empty places passes; the same overlay with a text place is a finding", () => {
    const dir = plant("hb4", {
      "x-dialog.tsx": X_DIALOG,
      "y-sheet.tsx": Y_SHEET,
      "gate.tsx": [
        'import { Suspense, useEffect } from "react";',
        'import { resilientLazy } from "@/lib/resilient-lazy";',
        "function Unreachable({ gone }: { gone: () => void }) {",
        "  useEffect(() => {",
        "    gone();",
        "  }, [gone]);",
        "  return null;",
        "}",
        'const XDialog = resilientLazy(() => import("./x-dialog").then((m) => m.XDialog), "x", Unreachable);',
        'const YSheet = resilientLazy(() => import("./y-sheet").then((module) => module.YSheet), "y", () => null);',
        "export const A = () => (",
        "  <>",
        "    <Suspense fallback={null}>",
        "      <XDialog open />",
        "    </Suspense>",
        "    <Suspense fallback={null}>",
        "      <YSheet open />",
        "    </Suspense>",
        "  </>",
        ");",
      ],
      "text.tsx": [
        'import { Suspense } from "react";',
        'import { resilientLazy } from "@/lib/resilient-lazy";',
        'const XDialog = resilientLazy(() => import("./x-dialog").then((m) => m.XDialog), "x", () => <p>Report</p>);',
        "export const B = () => (",
        "  <Suspense fallback={<p>Loading</p>}>",
        "    <XDialog open />",
        "  </Suspense>",
        ");",
      ],
    });
    try {
      const result = holdsItsBoxCensus([`${dir}/gate.tsx`, `${dir}/text.tsx`]);
      expect(result.overlays).toEqual([`${dir}/gate.tsx#XDialog`, `${dir}/gate.tsx#YSheet`]);
      expect(report(result.findings)).toBe(
        [
          `${dir}/text.tsx#XDialog:3 its place when it cannot download does not hold its box`,
          `${dir}/text.tsx#XDialog:5 its place while it loads does not hold its box`,
        ].join("\n"),
      );
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it("HB-5 a part that is not an overlay is still a finding with an empty place, a root in one branch only included", () => {
    const dir = plant("hb5", {
      "x-panel.tsx": X_PANEL,
      "z-mixed.tsx": [
        'import { Dialog } from "@/components/ui/dialog";',
        "export function ZMixed({ open }: { open: boolean }) {",
        "  if (open) return <Dialog open />;",
        "  return <div>closed</div>;",
        "}",
      ],
      "page.tsx": [
        'import { Suspense } from "react";',
        'import { resilientLazy } from "@/lib/resilient-lazy";',
        'const XPanel = resilientLazy(() => import("./x-panel").then((m) => m.XPanel), "x", () => null);',
        'const ZMixed = resilientLazy(() => import("./z-mixed").then((m) => m.ZMixed), "z", () => null);',
        "export const C = () => (",
        "  <Suspense fallback={null}>",
        "    <XPanel open />",
        "    <ZMixed open />",
        "  </Suspense>",
        ");",
      ],
    });
    try {
      const result = holdsItsBoxCensus([`${dir}/page.tsx`]);
      expect(result.overlays).toEqual([]);
      expect(report(result.findings)).toBe(
        [
          `${dir}/page.tsx#XPanel:3 its place when it cannot download does not hold its box`,
          `${dir}/page.tsx#XPanel:6 its place while it loads does not hold its box`,
          `${dir}/page.tsx#ZMixed:4 its place when it cannot download does not hold its box`,
        ].join("\n"),
      );
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it("HB-6 an overlay consumed from another file through its exported binding passes; a part consumed the same way is judged by its own kind", () => {
    const dir = plant("hb6", {
      "x-dialog.tsx": X_DIALOG,
      "x-panel.tsx": X_PANEL,
      "lazy.ts": [
        'import { resilientLazy } from "@/lib/resilient-lazy";',
        'export const LazyXDialog = resilientLazy(() => import("./x-dialog").then((m) => m.XDialog), "x", () => null);',
        'const LazyXPanel = resilientLazy(() => import("./x-panel").then((m) => m.XPanel), "p", () => null);',
        "export { LazyXPanel };",
      ],
      "page.tsx": [
        'import { Suspense } from "react";',
        'import { LazyXDialog, LazyXPanel } from "./lazy";',
        "export const D = () => (",
        "  <>",
        "    <Suspense fallback={null}>",
        "      <LazyXDialog open />",
        "    </Suspense>",
        "    <Suspense fallback={null}>",
        "      <LazyXPanel open />",
        "    </Suspense>",
        "  </>",
        ");",
      ],
      "alias.tsx": [
        'import { Suspense } from "react";',
        'import { LazyXDialog as Later } from "./lazy";',
        "export const E = () => (",
        "  <Suspense fallback={null}>",
        "    <Later open />",
        "  </Suspense>",
        ");",
      ],
    });
    try {
      const result = holdsItsBoxCensus([`${dir}/lazy.ts`, `${dir}/page.tsx`, `${dir}/alias.tsx`]);
      expect(result.overlays).toEqual([
        `${dir}/alias.tsx#Later`,
        `${dir}/lazy.ts#LazyXDialog`,
        `${dir}/page.tsx#LazyXDialog`,
      ]);
      expect(report(result.findings)).toBe(
        [
          `${dir}/lazy.ts#LazyXPanel:3 its place when it cannot download does not hold its box`,
          `${dir}/page.tsx#LazyXPanel:8 its place while it loads does not hold its box`,
        ].join("\n"),
      );
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it("HB-10 a late part that is a gate around nothing passes; a gate whose child draws, another module's gate, a part that draws beside its gate are findings (LSEC3)", () => {
    const part = (name: string, from: string, body: string[]) => [
      `import { StepUpGate } from "${from}";`,
      "function Run({ guard }: { guard: unknown }) {",
      "  void guard;",
      "  return null;",
      "}",
      "function Words({ guard }: { guard: unknown }) {",
      "  return <p>{String(guard !== undefined)}</p>;",
      "}",
      `export function ${name}() {`,
      ...body,
      "}",
      "export const unused = [Run, Words];",
    ];
    const lazy = (name: string, from: string) =>
      `const ${name} = resilientLazy(() => import("./${from}").then((m) => m.${name}), "${from}", () => null);`;
    const place = (name: string) => [
      "    <Suspense fallback={null}>",
      `      <${name} />`,
      "    </Suspense>",
    ];
    const GATE = "@/features/auth/mfa/step-up-gate";
    const dir = plant("hb10", {
      "other-gate.tsx": [
        "export function StepUpGate({ children }: { children: (guard: unknown) => unknown }) {",
        "  return <div>{String(children(null))}</div>;",
        "}",
      ],
      "empty.tsx": part("Empty", GATE, [
        "  return <StepUpGate>{(guard) => <Run guard={guard} />}</StepUpGate>;",
      ]),
      "draws.tsx": part("Draws", GATE, [
        "  return <StepUpGate>{(guard) => <Words guard={guard} />}</StepUpGate>;",
      ]),
      "other.tsx": part("Other", "./other-gate", [
        "  return <StepUpGate>{(guard) => <Run guard={guard} />}</StepUpGate>;",
      ]),
      "beside.tsx": part("Beside", GATE, [
        "  return (",
        "    <>",
        "      <StepUpGate>{(guard) => <Run guard={guard} />}</StepUpGate>",
        "      <p>beside</p>",
        "    </>",
        "  );",
      ]),
      "page.tsx": [
        'import { Suspense } from "react";',
        'import { resilientLazy } from "@/lib/resilient-lazy";',
        lazy("Empty", "empty"),
        lazy("Draws", "draws"),
        lazy("Other", "other"),
        lazy("Beside", "beside"),
        "export const F = () => (",
        "  <>",
        ...place("Empty"),
        ...place("Draws"),
        ...place("Other"),
        ...place("Beside"),
        "  </>",
        ");",
      ],
    });
    try {
      const result = holdsItsBoxCensus([`${dir}/page.tsx`]);
      expect(result.overlays).toEqual([`${dir}/page.tsx#Empty`]);
      expect(report(result.findings)).toBe(
        [
          `${dir}/page.tsx#Beside:18 its place while it loads does not hold its box`,
          `${dir}/page.tsx#Beside:6 its place when it cannot download does not hold its box`,
          `${dir}/page.tsx#Draws:12 its place while it loads does not hold its box`,
          `${dir}/page.tsx#Draws:4 its place when it cannot download does not hold its box`,
          `${dir}/page.tsx#Other:15 its place while it loads does not hold its box`,
          `${dir}/page.tsx#Other:5 its place when it cannot download does not hold its box`,
        ].join("\n"),
      );
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it("HB-11 every gate exists, its own late part is an overlay of this census, and it draws no element of its own", () => {
    for (const gate of OVERLAY_GATES) {
      expect(existsSync(gate.module), gate.module).toBe(true);
      const own = holdsItsBoxCensus([gate.module]);
      expect(report(own.findings), gate.module).toBe("");
      expect(own.overlays.length, gate.module).toBeGreaterThan(0);
      const text = functionText(sourceOf(gate.module), gate.name);
      expect(text, gate.name).toBeDefined();
      // what a gate draws: its children, and its overlay behind a Suspense that draws nothing
      expect(/<[a-z]/.test(text ?? "<p"), gate.name).toBe(false);
      expect(text).toContain("{children(guard)}");
      expect(text).toContain("<Suspense fallback={null}>");
    }
  });

  it("HB-7 what the census cannot resolve is not an overlay: a default import, a computed import, a re-export, another module's Dialog, a missing file", () => {
    const dir = plant("hb7", {
      "x-dialog.tsx": X_DIALOG,
      "again.ts": ['export { XDialog } from "./x-dialog";'],
      "dialog.tsx": ["export const Dialog = (props: object) => <div {...props} />;"],
      "own-dialog.tsx": [
        'import { Dialog } from "./dialog";',
        "export function OwnDialog() {",
        "  return <Dialog />;",
        "}",
      ],
      "page.tsx": [
        'import { Suspense, lazy } from "react";',
        'import { resilientLazy } from "@/lib/resilient-lazy";',
        'import { Gone } from "./gone";',
        'const ByDefault = lazy(() => import("./x-dialog"));',
        'const where = "./x-dialog";',
        'const Computed = resilientLazy(() => import(where).then((m) => m.XDialog), "c", () => null);',
        'const Again = resilientLazy(() => import("./again").then((m) => m.XDialog), "a", () => null);',
        'const Own = resilientLazy(() => import("./own-dialog").then((m) => m.OwnDialog), "o", () => null);',
        "export const F = () => (",
        "  <>",
        "    <Suspense fallback={null}>",
        "      <ByDefault />",
        "    </Suspense>",
        "    <Suspense fallback={null}>",
        "      <Gone />",
        "    </Suspense>",
        "  </>",
        ");",
      ],
    });
    try {
      const result = holdsItsBoxCensus([`${dir}/page.tsx`]);
      expect(result.overlays).toEqual([]);
      expect(report(result.findings)).toBe(
        [
          `${dir}/page.tsx#Again:7 its place when it cannot download does not hold its box`,
          `${dir}/page.tsx#ByDefault:11 its place while it loads does not hold its box`,
          `${dir}/page.tsx#Computed:6 its place when it cannot download does not hold its box`,
          `${dir}/page.tsx#Gone:14 its place while it loads does not hold its box`,
          `${dir}/page.tsx#Own:8 its place when it cannot download does not hold its box`,
        ].join("\n"),
      );
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it("HB-8 L12's two shapes (lovable/report-on-demand): the lazy binding in one file, its Suspense in another, the dialog's root a Dialog — no finding", () => {
    const dir = plant("hb8", {
      "report-ad-dialog.tsx": [
        'import { Button } from "@/components/ui/button";',
        "import {",
        "  Dialog,",
        "  DialogContent,",
        "  DialogHeader,",
        "  DialogTitle,",
        '} from "@/components/ui/dialog";',
        "export function ReportAdDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {",
        "  return (",
        "    <Dialog open={open} onOpenChange={onOpenChange}>",
        "      <DialogContent>",
        "        <DialogHeader>",
        "          <DialogTitle>x</DialogTitle>",
        "        </DialogHeader>",
        "        <Button />",
        "      </DialogContent>",
        "    </Dialog>",
        "  );",
        "}",
      ],
      "report-ad-dialog-lazy.ts": [
        'import { resilientLazy } from "@/lib/resilient-lazy";',
        "",
        "export const LazyReportAdDialog = resilientLazy(",
        '  () => import("./report-ad-dialog").then((module) => module.ReportAdDialog),',
        '  "the report dialog",',
        "  () => null,",
        ");",
      ],
      "report-ad.tsx": [
        'import { Suspense, useState } from "react";',
        'import { LazyReportAdDialog } from "./report-ad-dialog-lazy";',
        "export function ReportAd() {",
        "  const [open, setOpen] = useState(false);",
        "  return (",
        "    <>",
        "      {open ? (",
        "        <Suspense fallback={null}>",
        "          <LazyReportAdDialog open={open} onOpenChange={setOpen} />",
        "        </Suspense>",
        "      ) : null}",
        "    </>",
        "  );",
        "}",
      ],
    });
    try {
      const result = holdsItsBoxCensus([`${dir}/report-ad-dialog-lazy.ts`, `${dir}/report-ad.tsx`]);
      expect(result.findings).toEqual([]);
      expect(result.overlays).toEqual([
        `${dir}/report-ad-dialog-lazy.ts#LazyReportAdDialog`,
        `${dir}/report-ad.tsx#LazyReportAdDialog`,
      ]);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it("HB-9 a late part a surface draws inside itself passes whatever its places draw; the same part drawn beside the surface, or exported, is a finding (LX1 part 2)", () => {
    const body = (exported: boolean) => [
      'import { Suspense } from "react";',
      'import { Dialog, DialogContent } from "@/components/ui/dialog";',
      'import { resilientLazy } from "@/lib/resilient-lazy";',
      "const Failed = () => <p>could not be loaded</p>;",
      `${exported ? "export " : ""}const Body = resilientLazy(() => import("./body").then((m) => m.Body), "x", Failed);`,
    ];
    const inside = [
      "export const Box = () => (",
      "  <Dialog open>",
      "    <DialogContent>",
      "      <Suspense fallback={<p>loading</p>}>",
      "        <Body />",
      "      </Suspense>",
      "    </DialogContent>",
      "  </Dialog>",
      ");",
    ];
    const beside = [
      "export const Page = () => (",
      "  <Suspense fallback={<p>loading</p>}>",
      "    <Body />",
      "  </Suspense>",
      ");",
    ];
    const dir = plant("hb9", {
      "good.tsx": [...body(false), ...inside],
      "both.tsx": [...body(false), ...inside, ...beside],
      "exported.tsx": [...body(true), ...inside],
    });
    try {
      const good = holdsItsBoxCensus([`${dir}/good.tsx`]);
      expect(good.findings).toEqual([]);
      expect(good.overlays).toEqual([`${dir}/good.tsx#Body`]);
      expect(report(holdsItsBoxCensus([`${dir}/both.tsx`]).findings)).toBe(
        [
          `${dir}/both.tsx#Body:16 its place while it loads does not hold its box`,
          `${dir}/both.tsx#Body:5 its place when it cannot download does not hold its box`,
        ].join("\n"),
      );
      expect(report(holdsItsBoxCensus([`${dir}/exported.tsx`]).findings)).toBe(
        `${dir}/exported.tsx#Body:5 its place when it cannot download does not hold its box`,
      );
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});
