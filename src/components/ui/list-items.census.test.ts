import { readFileSync } from "node:fs";

import { describe, expect, it } from "vitest";

import { walkFiles } from "../../../scripts/conformance/kit";

/**
 * INC-1665 — LIR-1, A LIST'S ITEM KEEPS NO ROLE. The notice settings drew each kind as an
 * `<li role="group">`: a role on a list's item takes it out of its list, so the list held no item
 * and the failure crawl's accessibility check refused the page ("list", serious). This census reads
 * every source file under src/ and holds that no `<li` carries a role other than "presentation":
 * the form a listbox's or a hidden separator's item takes (select-list-body.tsx, breadcrumb.tsx,
 * phone-number-field.tsx). A group, a status or any other role sits on the item's child.
 *
 * It reads an `<li` opening tag to its `>` whatever lines it spans, and a role written as a
 * string or as an expression (`role={…}`, which it cannot judge and so refuses).
 * It MISSES: a role spread onto the item (`{...props}`), a role written after an arrow function in
 * the same tag (the tag is read to its first `>`), and an item drawn through another
 * component. No allowance lines.
 */
const ITEM = /<li\b[^>]*>/g;
const ROLE = /\brole=(?:"([^"]*)"|\{)/;

/** Every `<li` of a file whose role is not "presentation", as `path: its opening tag`. */
function residue(files: readonly { path: string; text: string }[]): string[] {
  return files.flatMap((file) =>
    (file.text.match(ITEM) ?? [])
      .filter((tag) => {
        const role = ROLE.exec(tag);
        return role !== null && role[1] !== "presentation";
      })
      .map((tag) => `${file.path}: ${tag.replace(/\s+/g, " ")}`),
  );
}

const FILES = walkFiles(["src"], { ext: ["tsx"], skipTests: true }).map((path) => ({
  path,
  text: readFileSync(path, "utf8"),
}));

describe("a list's item keeps no role (INC-1665)", () => {
  it("LIR-1 no <li> under src/ carries a role other than presentation", () => {
    expect(residue(FILES)).toEqual([]);
    // The census reads real items: the tree holds list items, and the presentation ones it admits.
    const items = FILES.flatMap((file) => file.text.match(ITEM) ?? []);
    expect(items.length).toBeGreaterThan(20);
    expect(items.filter((tag) => ROLE.exec(tag)?.[1] === "presentation").length).toBeGreaterThan(0);
  });

  it("LIR-2 a planted item with a role is named: on one line, over several lines, and as an expression; a presentation item and a role on the item's child are not", () => {
    expect(
      residue([
        { path: "a.tsx", text: '<ul><li role="group" aria-label="x">a</li></ul>' },
        {
          path: "b.tsx",
          text: '<li\n  className="text-sm"\n  data-testid="searching"\n  role="status"\n>\n  b\n</li>',
        },
        { path: "c.tsx", text: "<li key={id} role={kind}>c</li>" },
        { path: "d.tsx", text: '<li role="presentation">d</li>' },
        { path: "e.tsx", text: '<li key={id}>\n  <div role="group" aria-label="x">e</div>\n</li>' },
        { path: "f.tsx", text: '<link role="group" />' },
      ]),
    ).toEqual([
      'a.tsx: <li role="group" aria-label="x">',
      'b.tsx: <li className="text-sm" data-testid="searching" role="status" >',
      "c.tsx: <li key={id} role={kind}>",
    ]);
  });
});
