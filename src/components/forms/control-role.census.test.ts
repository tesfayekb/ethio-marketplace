import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join, relative } from "node:path";
import axe from "axe-core";
import ts from "typescript";
import { describe, expect, it, vi } from "vitest";

import { TREE_SCAN_MS, walkFiles } from "../../../scripts/conformance/kit";

// a test here reads the whole tree: it runs under the scan's own limit, not vitest's default (INC-1394)
vi.setConfig({ testTimeout: TREE_SCAN_MS });

const FIELD_STATES = ["aria-required", "aria-invalid", "aria-describedby"] as const;
// axe-core 4.13.0's allowedAttr table, projected onto the three Field states.
// aria-invalid and aria-describedby are global; aria-required belongs only to answer roles.
const ROLE_STATES = new Map<string, readonly string[]>([
  ...[
    "textbox",
    "combobox",
    "checkbox",
    "radio",
    "radiogroup",
    "switch",
    "spinbutton",
    "searchbox",
    "listbox",
  ].map((role): [string, readonly string[]] => [role, FIELD_STATES]),
  ...["group", "button", "paragraph", "generic"].map((role): [string, readonly string[]] => [
    role,
    ["aria-invalid", "aria-describedby"],
  ]),
]);
const KIND_ROLES = new Map([
  ["Input", "textbox"],
  ["Textarea", "textbox"],
  ["textarea", "textbox"],
  ["PasswordInput", "textbox"],
  ["NativeSelect", "combobox"],
  ["select", "combobox"],
  ["Checkbox", "checkbox"],
  ["Switch", "switch"],
  ["RadioGroupItem", "radio"],
  ["RadioGroup", "radiogroup"],
  ["FieldChoices", "radiogroup"],
  ["SelectList", "combobox"],
  ["Button", "button"],
  ["button", "button"],
  ["p", "paragraph"],
  ["div", "generic"],
]);

function controlSites(file: string, source: string) {
  const tree = ts.createSourceFile(file, source, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  const sites: { file: string; line: number; kind: string; role: string | null }[] = [];
  function visit(node: ts.Node) {
    if (ts.isJsxOpeningElement(node) || ts.isJsxSelfClosingElement(node)) {
      const attrs = node.attributes.properties;
      if (
        attrs.some(
          (attr) => ts.isJsxSpreadAttribute(attr) && attr.expression.getText(tree) === "control",
        )
      ) {
        const kind = node.tagName.getText(tree);
        const value = (name: string) => {
          const attr = attrs.find((a) => ts.isJsxAttribute(a) && a.name.getText(tree) === name);
          if (attr === undefined || !ts.isJsxAttribute(attr) || attr.initializer === undefined)
            return null;
          if (ts.isStringLiteral(attr.initializer)) return attr.initializer.text;
          if (
            ts.isJsxExpression(attr.initializer) &&
            attr.initializer.expression !== undefined &&
            ts.isStringLiteral(attr.initializer.expression)
          )
            return attr.initializer.expression.text;
          return null;
        };
        const explicit = attrs.some((a) => ts.isJsxAttribute(a) && a.name.getText(tree) === "role");
        const type = value("type");
        const role = explicit
          ? value("role")
          : kind === "input"
            ? type === "checkbox" || type === "radio"
              ? type
              : type === "number"
                ? "spinbutton"
                : type === "search"
                  ? "searchbox"
                  : "textbox"
            : (KIND_ROLES.get(kind) ?? null);
        sites.push({
          file,
          kind,
          role,
          line: tree.getLineAndCharacterOfPosition(node.getStart(tree)).line + 1,
        });
      }
    }
    ts.forEachChild(node, visit);
  }
  visit(tree);
  return sites;
}

function refusals(file: string, source: string) {
  return controlSites(file, source).filter(
    (site) =>
      site.role === null ||
      FIELD_STATES.some((state) => !ROLE_STATES.get(site.role ?? "")?.includes(state)),
  );
}

describe("the Field control-role census (L4, axe-core 4.13)", () => {
  it("CRC-1 every control spread has a resolved role allowing all Field states", () => {
    expect(axe.version).toBe("4.13.0");
    for (const [role, states] of ROLE_STATES) {
      // The installed export is censused at runtime; axe's Aria declaration omits it.
      const allowedAttr: unknown = Reflect.get(axe.commons.aria, "allowedAttr");
      if (typeof allowedAttr !== "function") throw new Error("axe allowedAttr export missing");
      const result: unknown = allowedAttr(role);
      if (!Array.isArray(result)) throw new Error("axe allowedAttr table missing");
      const allowed = result.filter((attr): attr is string => typeof attr === "string");
      expect(
        FIELD_STATES.filter((state) => allowed.includes(state)),
        role,
      ).toEqual(states);
    }
    const files = walkFiles(["src"], { ext: ["tsx"], skipTests: true }).map((file) =>
      relative(process.cwd(), file),
    );
    const sites = files.flatMap((file) => controlSites(file, readFileSync(file, "utf8")));
    const failed = files.flatMap((file) => refusals(file, readFileSync(file, "utf8")));
    console.log(
      `[control-role] files read: ${files.length}; controls read: ${sites.length}; refused: ${failed.length}`,
    );
    expect(sites.length).toBeGreaterThan(150);
    expect(failed).toEqual([]);
  });

  it("CRC-2 a runtime-planted plain group is refused; a radio group and native radio are allowed", () => {
    const dir = join("node_modules", ".cache", "CRC");
    const file = join(dir, "control-roles.tsx");
    try {
      mkdirSync(dir, { recursive: true });
      writeFileSync(
        file,
        `const A = () => <div role="group" {...control} />;\nconst B = () => <RadioGroup {...control} />;\nconst C = () => <input type="radio" required {...control} />;\n`,
      );
      const source = readFileSync(file, "utf8");
      expect(controlSites(file, source).map((site) => site.role)).toEqual([
        "group",
        "radiogroup",
        "radio",
      ]);
      expect(refusals(file, source)).toEqual([{ file, line: 1, kind: "div", role: "group" }]);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});
