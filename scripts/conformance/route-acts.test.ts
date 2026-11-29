import { mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import ts from "typescript";
import { describe, expect, it } from "vitest";

import { readAllowlist, report, visitTs } from "./kit";

/**
 * Cursor bundle C1, fix C (INC-1363), CF-RAC-1…2 — A STAFF EDIT PAGE NAMES THE ACTS IT PERFORMS.
 * The /admin layout turns a viewer away from a page none of whose declared acts they may call
 * (`staticData: { acts: [...] }`, src/features/permissions/route-acts.ts); a page that declares
 * none is open to every staff member the layout admits, and a page that EDITS is the one place
 * where that is a mistake. The census reads every `src/routes/admin.*.edit.tsx` and fails when
 * one declares no acts (a non-empty `acts` array in its `staticData`). Allowlist
 * `route-acts-allowlist.txt`: `<file> | reason | until`; stale or expired lines fail.
 */

const ALLOWLIST = "scripts/conformance/route-acts-allowlist.txt";
const EDIT_PAGE = /^admin\..+\.edit\.tsx$/;
const EDITOR = "src/routes/admin.listings_.$listingId_.edit.tsx";

/** Whether the file's text puts a non-empty `acts` array into a `staticData` object. */
export function declaresActs(file: string, text: string): boolean {
  let declared = false;
  visitTs(
    file,
    (node) => {
      if (
        !ts.isPropertyAssignment(node) ||
        node.name.getText() !== "staticData" ||
        !ts.isObjectLiteralExpression(node.initializer)
      )
        return;
      for (const member of node.initializer.properties) {
        if (
          ts.isPropertyAssignment(member) &&
          member.name.getText() === "acts" &&
          ts.isArrayLiteralExpression(member.initializer) &&
          member.initializer.elements.length > 0
        )
          declared = true;
      }
    },
    text,
  );
  return declared;
}

type Finding = { file: string; line: number; what: string };

/** Every edit page of `root` that declares no acts. */
export function actsFindings(root: string): Finding[] {
  const routes = join(root, "src/routes");
  return readdirSync(routes)
    .filter((name) => EDIT_PAGE.test(name))
    .sort()
    .flatMap((name) => {
      const file = `src/routes/${name}`;
      return declaresActs(file, readFileSync(join(routes, name), "utf8"))
        ? []
        : [
            {
              file,
              line: 1,
              what: "an edit page declares no acts (staticData.acts, src/features/permissions/route-acts.ts, INC-1363)",
            },
          ];
    });
}

function unexcused(findings: Finding[], allowlist: string): Finding[] {
  const allowed = readAllowlist(
    allowlist,
    findings.map(({ file }) => file),
  );
  return findings.filter(({ file }) => !allowed.has(file));
}

describe("a staff edit page names its acts (INC-1363)", () => {
  it("CF-RAC-1 every admin edit page declares acts, or its file carries an allowlist line", () => {
    const findings = actsFindings(process.cwd());
    // the one page left open is the legal editor (INC-1370); the listing editor declares its act
    expect(findings.map(({ file }) => file)).toEqual(["src/routes/admin.legal_.edit.tsx"]);
    expect(report(unexcused(findings, ALLOWLIST))).toBe("");
  });

  it("CF-RAC-2 planted: the editor route's text without its declaration fails; an empty or misplaced one fails; a declared one passes", () => {
    const editor = readFileSync(EDITOR, "utf8");
    expect(declaresActs(EDITOR, editor)).toBe(true);
    const bare = editor.replace(/^\s*staticData: \{ acts: .*\},?\n/m, "");
    expect(bare).not.toBe(editor);
    expect(declaresActs(EDITOR, bare)).toBe(false);
    expect(declaresActs(EDITOR, editor.replace(/acts: \[[^\]]*\]/, "acts: []"))).toBe(false);
    expect(declaresActs(EDITOR, editor.replace("staticData: { acts", "meta: { acts"))).toBe(false);

    const root = mkdtempSync(join(tmpdir(), "cf-rac-"));
    try {
      mkdirSync(join(root, "src/routes"), { recursive: true });
      writeFileSync(join(root, "src/routes/admin.x_.edit.tsx"), bare);
      writeFileSync(join(root, "src/routes/admin.y_.edit.tsx"), editor);
      writeFileSync(join(root, "src/routes/admin.z.tsx"), bare);
      const allowlist = join(root, "allowlist.txt");
      writeFileSync(allowlist, "# planted\n");
      expect(report(unexcused(actsFindings(root), allowlist))).toBe(
        "src/routes/admin.x_.edit.tsx:1 an edit page declares no acts (staticData.acts, src/features/permissions/route-acts.ts, INC-1363)",
      );
      writeFileSync(allowlist, "src/routes/admin.x_.edit.tsx | planted | INC-1363\n");
      expect(report(unexcused(actsFindings(root), allowlist))).toBe("");
      // a line whose page now declares its acts fails as stale
      writeFileSync(join(root, "src/routes/admin.x_.edit.tsx"), editor);
      expect(() => unexcused(actsFindings(root), allowlist)).toThrow("stale allowance");
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  });
});
