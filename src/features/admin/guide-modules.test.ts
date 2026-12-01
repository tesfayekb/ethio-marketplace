import { readFileSync } from "node:fs";
import { join } from "node:path";
import ts from "typescript";
import { describe, expect, it } from "vitest";

import { visitTs } from "../../../scripts/conformance/kit";

/**
 * PL1 (ruling 1 and 2) — THE GUIDE'S MODULES CARRY NO PERMISSION VALUE. The section list, the
 * Guide's next step and the admin shell's context ride wherever a section's card or link draws,
 * so they import nothing but types from the permission seam (src/features/permissions/) and
 * nothing at all from the section gate (src/features/admin/section-gate.ts), which reads the
 * generated door map: a page's answer comes through `useAdminShell().mayOpenSection`.
 *   GMC-1 the three modules import only types from the seam and nothing from the gate;
 *   GMC-2 a planted value import from the seam, and any import from the gate, is found.
 */

const ROOT = join(__dirname, "..", "..", "..");
const MODULES = [
  "src/features/admin/sections.ts",
  "src/features/admin/guide-next.ts",
  "src/features/admin/admin-context.tsx",
] as const;

/** Whether a module specifier from `file` names the seam or the gate. */
function targetOf(file: string, specifier: string): "seam" | "gate" | null {
  const resolved = specifier.startsWith("@/")
    ? `src/${specifier.slice(2)}`
    : specifier.startsWith(".")
      ? join(file, "..", specifier).split("\\").join("/")
      : specifier;
  if (/^src\/features\/admin\/section-gate(?:\.tsx?)?$/.test(resolved)) return "gate";
  if (resolved.startsWith("src/features/permissions/")) return "seam";
  return null;
}

function typeOnly(clause: ts.ImportClause | undefined): boolean {
  if (clause === undefined) return false; // a side-effect import runs the module
  if (clause.isTypeOnly) return true;
  if (clause.name !== undefined) return false;
  const bindings = clause.namedBindings;
  if (bindings === undefined || ts.isNamespaceImport(bindings)) return false;
  return bindings.elements.length > 0 && bindings.elements.every((element) => element.isTypeOnly);
}

/** Every import or re-export of the seam that carries a value, and every one of the gate. */
function findings(file: string, text: string): string[] {
  const out: string[] = [];
  visitTs(
    file,
    (statement, source) => {
      if (statement.parent !== source) return;
      let specifier: ts.Expression | undefined;
      let types = false;
      if (ts.isImportDeclaration(statement)) {
        specifier = statement.moduleSpecifier;
        types = typeOnly(statement.importClause);
      } else if (ts.isExportDeclaration(statement)) {
        specifier = statement.moduleSpecifier;
        types =
          statement.isTypeOnly ||
          (statement.exportClause !== undefined &&
            ts.isNamedExports(statement.exportClause) &&
            statement.exportClause.elements.every((element) => element.isTypeOnly));
      }
      if (specifier === undefined || !ts.isStringLiteral(specifier)) return;
      const target = targetOf(file, specifier.text);
      const line = source.getLineAndCharacterOfPosition(statement.getStart(source)).line + 1;
      if (target === "gate") out.push(`${file}:${line} imports the section gate`);
      else if (target === "seam" && !types)
        out.push(`${file}:${line} imports a value from the seam`);
    },
    text,
  );
  return out;
}

describe("guide modules (PL1)", () => {
  it("GMC-1 the section list, the Guide's next step and the shell context import only types from the permission seam and nothing from the section gate", () => {
    const found = MODULES.flatMap((file) => findings(file, readFileSync(join(ROOT, file), "utf8")));
    expect(found).toEqual([]);
  });

  it("GMC-2 a planted value import from the seam, and any import from the gate, is found", () => {
    const [sections, guide] = MODULES;
    const planted = [
      'import { doorPermission } from "@/features/permissions/use-may-call";',
      'import { doorPermission as named, type PermissionedDoor } from "../permissions/use-may-call";',
      'import type { PermissionedDoor as Door } from "@/features/permissions/use-may-call";',
      'import { type CallTarget } from "@/features/permissions/use-may-call";',
      'export { stepUpOf } from "@/features/permissions/use-may-call";',
      'import type { SectionGate } from "./section-gate";',
      "",
    ].join("\n");
    expect(findings(sections, planted)).toEqual([
      `${sections}:1 imports a value from the seam`,
      `${sections}:2 imports a value from the seam`,
      `${sections}:5 imports a value from the seam`,
      `${sections}:6 imports the section gate`,
    ]);
    expect(
      findings(guide, 'import { sectionGate } from "@/features/admin/section-gate";\n'),
    ).toEqual([`${guide}:1 imports the section gate`]);
  });
});
