import { readFileSync } from "node:fs";
import ts from "typescript";
import { describe, expect, it, vi } from "vitest";

import { TREE_SCAN_MS, placeOf, walkFiles } from "../../../scripts/conformance/kit";

// a test here reads the whole tree: it runs under the scan's own limit, not vitest's default (INC-1394)
vi.setConfig({ testTimeout: TREE_SCAN_MS });

/**
 * INC-1265 — A PANEL'S FOOTER HOLDS ONLY ITS ACTIONS. `PanelFooter` (dialog-parts.tsx) is the
 * panel's verb row; a panel's content (a note, a count, a field) lives in its scrolling body, so it
 * never sits pinned under the actions where a phone's keyboard or a short screen hides it. This
 * census reads every `<PanelFooter>`'s children (and, for the two parts that take a footer as a prop,
 * `ToolbarPanel`'s `foot` and `CategoryModal`'s `footer`, each caller's value) and refuses anything
 * but an action: a Button, an alert dialog's Cancel or Action, a Link drawn by `buttonVariants`, a
 * spacer `<span aria-hidden>`, or a choice between those.
 */
const ACTIONS = new Set(["Button", "AlertDialogCancel", "AlertDialogAction", "ClosedPrimary"]);
/** A feature's own action row (DialogActions, CountryDialogActions…): its Cancel and its verb. */
const ACTION_ROW = /^[A-Z]\w*Actions$/;
/** Parts whose children are judged in their place: a close wrapper, an action row's `div`. */
const WRAPPERS = new Set(["DialogClose", "AlertDialogClose", "div"]);
const FOOTER_PROPS: Record<string, string> = { ToolbarPanel: "foot", CategoryModal: "footer" };

/** `<file>#<text> | reason | until`: a footer kept by a decision. The key is placed (placeOf, kit.ts; INC-1293). */
export const FOOTER_ALLOWLIST = `
src/features/posting/preview/photo-gallery.tsx#<PanelFooter className="block p-0"> | the photo viewer's controls: a thumbnail picks a photo and the arrows move the strip (DEC-522) | DEC-522
`;

/** The initializer of a `const <name> =` in the file, if there is one. */
function constInitializer(source: ts.SourceFile, name: string): ts.Expression | undefined {
  let found: ts.Expression | undefined;
  const visit = (node: ts.Node) => {
    if (found) return;
    if (ts.isVariableDeclaration(node) && ts.isIdentifier(node.name) && node.name.text === name)
      found = node.initializer;
    ts.forEachChild(node, visit);
  };
  visit(source);
  return found;
}

function tagOf(node: ts.JsxElement | ts.JsxSelfClosingElement): string {
  return (ts.isJsxElement(node) ? node.openingElement : node).tagName.getText();
}

function attrText(node: ts.JsxElement | ts.JsxSelfClosingElement, name: string): string | null {
  const open = ts.isJsxElement(node) ? node.openingElement : node;
  const found = open.attributes.properties.find(
    (prop) => ts.isJsxAttribute(prop) && prop.name.getText() === name,
  );
  return found && ts.isJsxAttribute(found) ? (found.initializer?.getText() ?? "true") : null;
}

/** What in `node` is not an action; empty when the node is only actions. */
function notActions(node: ts.Node, source?: ts.SourceFile): ts.Node[] {
  const again = (child: ts.Node) => notActions(child, source);
  if (ts.isStringLiteral(node) && node.text.trim() === "") return [];
  if (ts.isIdentifier(node) && source) {
    const init = constInitializer(source, node.text);
    if (init) return again(init);
  }
  if (ts.isJsxText(node)) return node.getText().trim() === "" ? [] : [node];
  if (ts.isJsxFragment(node)) return node.children.flatMap(again);
  if (ts.isJsxExpression(node)) return node.expression ? again(node.expression) : [];
  if (ts.isParenthesizedExpression(node)) return again(node.expression);
  if (ts.isConditionalExpression(node)) return [...again(node.whenTrue), ...again(node.whenFalse)];
  if (
    ts.isBinaryExpression(node) &&
    node.operatorToken.kind === ts.SyntaxKind.AmpersandAmpersandToken
  )
    return again(node.right);
  if (
    node.kind === ts.SyntaxKind.NullKeyword ||
    (ts.isIdentifier(node) && node.text === "undefined")
  )
    return [];
  if (ts.isJsxElement(node) || ts.isJsxSelfClosingElement(node)) {
    const tag = tagOf(node);
    if (ACTIONS.has(tag) || ACTION_ROW.test(tag)) return [];
    if (WRAPPERS.has(tag)) return ts.isJsxElement(node) ? node.children.flatMap(again) : [];
    if (tag === "Link" && (attrText(node, "className") ?? "").includes("buttonVariants")) return [];
    if (tag === "span" && attrText(node, "aria-hidden") !== null) {
      return ts.isJsxElement(node) ? node.children.flatMap(again) : [];
    }
  }
  return [node];
}

/** A footer prop fed by a `renderPanel={(body, footer) => …}` parameter: judged at the call. */
function renderPropFooter(attr: ts.JsxAttribute): boolean {
  const init = attr.initializer;
  if (!init || !ts.isJsxExpression(init) || !init.expression || !ts.isIdentifier(init.expression))
    return false;
  const name = init.expression.text;
  for (let at: ts.Node | undefined = attr.parent; at; at = at.parent) {
    if (ts.isArrowFunction(at) && at.parameters.some((param) => param.name.getText() === name))
      return (
        ts.isJsxExpression(at.parent) &&
        ts.isJsxAttribute(at.parent.parent) &&
        at.parent.parent.name.getText() === "renderPanel"
      );
  }
  return false;
}

/** Each footer's place and the text of what it holds that is not an action. */
export function footerFindings(path: string, text: string): string[] {
  const source = ts.createSourceFile(path, text, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  const found: string[] = [];
  const report = (at: ts.Node, bad: ts.Node[]) => {
    const line = source.getLineAndCharacterOfPosition(at.getStart()).line + 1;
    for (const node of bad)
      found.push(`${path}:${line} ${node.getText().replace(/\s+/g, " ").slice(0, 80)}`);
  };
  const visit = (node: ts.Node) => {
    if (ts.isJsxElement(node) && tagOf(node) === "PanelFooter") {
      const children = node.children;
      // A part that passes its footer prop through is judged at its callers (FOOTER_PROPS).
      const passed =
        children.length === 1 &&
        ts.isJsxExpression(children[0]) &&
        children[0].expression !== undefined &&
        ts.isIdentifier(children[0].expression) &&
        Object.values(FOOTER_PROPS).includes(children[0].expression.text);
      if (!passed)
        report(
          node,
          children.flatMap((child) => notActions(child, source)),
        );
    }
    if (ts.isJsxElement(node) || ts.isJsxSelfClosingElement(node)) {
      const prop = FOOTER_PROPS[tagOf(node)];
      const open = ts.isJsxElement(node) ? node.openingElement : node;
      const value = open.attributes.properties.find(
        (attr) => ts.isJsxAttribute(attr) && attr.name.getText() === prop,
      );
      if (
        prop &&
        value &&
        ts.isJsxAttribute(value) &&
        value.initializer &&
        !renderPropFooter(value)
      )
        report(value, notActions(value.initializer, source));
    }
    // A form that hands its footer to a `renderPanel(body, footer)` prop is judged at that call.
    if (
      ts.isCallExpression(node) &&
      node.expression.getText() === "renderPanel" &&
      node.arguments[1]
    )
      report(node, notActions(node.arguments[1], source));
    ts.forEachChild(node, visit);
  };
  visit(source);
  return found;
}

function allowed(): Set<string> {
  return new Set(
    FOOTER_ALLOWLIST.split("\n")
      .filter((line) => line.trim() !== "")
      .map((line) => {
        const cells = line.split("|").map((cell) => cell.trim());
        if (
          cells.length !== 3 ||
          cells.some((cell) => cell === "") ||
          !/^(?:INC|DEC)-\d+$/.test(cells[2])
        )
          throw new Error(`malformed line: ${line}`);
        const place = placeOf(cells[0]);
        return `${place.file}:${place.line}`;
      }),
  );
}

describe("a panel's footer holds only actions (INC-1265)", () => {
  it("PFC-1 every PanelFooter under src/ holds only actions", () => {
    const keep = allowed();
    const findings = walkFiles(["src"], { ext: ["tsx"], skipTests: true }).flatMap((path) =>
      footerFindings(path, readFileSync(path, "utf8")),
    );
    const places = new Set(findings.map((finding) => finding.split(" ")[0]));
    expect(findings.filter((finding) => !keep.has(finding.split(" ")[0]))).toEqual([]);
    expect([...keep].filter((place) => !places.has(place))).toEqual([]);
  });

  it("PFC-2 a planted footer that holds text is refused", () => {
    const planted = `const x = (<PanelFooter><p>Note</p><Button>Go</Button></PanelFooter>);`;
    expect(footerFindings("planted.tsx", planted)).toEqual(["planted.tsx:1 <p>Note</p>"]);
  });

  it("PFC-3 the actions a footer may hold pass", () => {
    const fine = `const x = (<PanelFooter>{busy ? null : <AlertDialogCancel>No</AlertDialogCancel>}<span aria-hidden="true" className="grow" /><Link className={buttonVariants()} to="/">Go</Link><Button>Go</Button></PanelFooter>);
const y = <ToolbarPanel foot={<Button>Done</Button>} />;
const z = <CategoryModal footer={<p>Note</p>} />;`;
    expect(footerFindings("fine.tsx", fine)).toEqual(["fine.tsx:3 <p>Note</p>"]);
  });
});
