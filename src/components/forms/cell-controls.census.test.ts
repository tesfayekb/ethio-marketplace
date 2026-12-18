import { readFileSync } from "node:fs";

import { describe, expect, it } from "vitest";

import { walkFiles } from "../../../scripts/conformance/kit";

/**
 * INC-1660 — CSW-1, A HIDDEN LABEL IS THE FIELD'S OWN. A `Field` drawn inline whose label was a
 * hidden span (`label={<span className="sr-only">…</span>}`) had nothing to spread its row from,
 * so its control was thrown to the far end, away from the heading or the row it belongs to (the
 * Channels table's switch). The Field now takes the hidden label as a prop of its own
 * (`labelHidden`): it draws the label for screen readers only and lays the control at the start.
 *
 * The census reads every source file and fails on a `label` handed an element that hides itself
 * (any element whose opening tag carries `sr-only`), on one line or broken over several. No site
 * is left and there is no allowance.
 *
 * It MISSES: a label hidden by a class built elsewhere (a constant, a helper) and a hidden element
 * handed through a variable.
 */
const HIDDEN_LABEL = /\blabel=\{\s*<[A-Za-z][^>]*\bsr-only\b/;
const FIELD = "src/components/forms/field.tsx";

type Source = Readonly<{ path: string; text: string }>;

/** The files that hand a label that hides itself. */
function residue(files: readonly Source[]): string[] {
  return files.filter((file) => HIDDEN_LABEL.test(file.text)).map((file) => file.path);
}

const FILES: readonly Source[] = walkFiles(["src"], { ext: ["tsx"], skipTests: true }).map(
  (path) => ({ path, text: readFileSync(path, "utf8") }),
);

describe("a hidden label is the Field's own prop (INC-1660)", () => {
  it("CSW-1 no source file hands a label that is a hidden element; the Field draws a hidden label itself and some site uses it", () => {
    expect(residue(FILES)).toEqual([]);
    const field = FILES.find((file) => file.path === FIELD)?.text ?? "";
    expect(field).toContain("labelHidden?: boolean;");
    expect(field).toMatch(/labelHidden \? "sr-only" :/);
    expect(field).toMatch(/labelHidden \? "justify-start" : "justify-between"/);
    const users = FILES.filter(
      (file) => file.path !== FIELD && /\slabelHidden\s/.test(file.text),
    ).map((file) => file.path);
    expect(users.length).toBeGreaterThanOrEqual(12);
    expect(users).toContain("src/features/admin-notices/notice-control-cells.tsx");
  });

  it("CSW-2 a planted hidden span is named, on one line, over several lines and on another element; the Field's own prop is not", () => {
    expect(
      residue([
        {
          path: "src/features/planted/one-line.tsx",
          text: '<Field id="a" label={<span className="sr-only">{name}</span>} layout="inline">',
        },
        {
          path: "src/features/planted/several-lines.tsx",
          text: '<Field\n  label={\n    <span className="sr-only">{t("admin.attributes.options.aliasPlaceholder")}</span>\n  }\n>',
        },
        {
          path: "src/features/planted/other-element.tsx",
          text: '<Field label={<em className={cn("sr-only", extra)}>{name}</em>} />',
        },
        {
          path: "src/features/planted/own-prop.tsx",
          text: '<Field id="a" label={name} labelHidden layout="inline">\n<span className="sr-only">x</span>',
        },
      ]),
    ).toEqual([
      "src/features/planted/one-line.tsx",
      "src/features/planted/several-lines.tsx",
      "src/features/planted/other-element.tsx",
    ]);
  });
});
