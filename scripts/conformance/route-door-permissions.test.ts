import { describe, expect, it } from "vitest";

import { readFileSync } from "node:fs";
import { join } from "node:path";

import { TREE_SCAN_MS, walkFiles } from "./kit";

/**
 * INC-1561 (DEC-610) — A ROUTE CALLS ONLY DOORS ITS OWN PERMISSION COVERS. A route that answers a press
 * reads its answer from doors its own gate already allows, so a holder of the route's permission never
 * meets a refusal the route made for itself (the translate route's flag read-back asked
 * `translations:view` behind a `translations:machine` gate). For every file that defines a route
 * (`defineRoute(`), each `.rpc("<door>"` whose door the manifest gives a permission must name one of the
 * permissions the file's own `auth` blocks name; a door with no permission cell (`-`) and a function the
 * manifest does not list (service-only, called on the service client) are not judged here.
 */

const MANIFEST = "scripts/doors/manifest.txt";

/** door name → its permission cell (`resource:action`, or `-`), from the manifest's fourth column. */
export function manifestPermissions(text: string): Map<string, string> {
  const cells = new Map<string, string>();
  for (const line of text.split("\n")) {
    if (line.startsWith("#") || !line.includes("|")) continue;
    const columns = line.split("|").map((cell) => cell.trim());
    const name = columns[0]?.split("(")[0] ?? "";
    if (name !== "" && columns[3] !== undefined) cells.set(name, columns[3]);
  }
  return cells;
}

/** Each door call of a route file whose permission the file's own `auth` blocks do not name. */
export function routeFindings(
  files: Map<string, string>,
  permissions: Map<string, string>,
): string[] {
  const findings: string[] = [];
  for (const [file, text] of files) {
    if (!text.includes("defineRoute(")) continue;
    const own = new Set(
      [...text.matchAll(/resource:\s*"([a-z_]+)",\s*action:\s*"([a-z_]+)"/g)].map(
        (match) => `${match[1] ?? ""}:${match[2] ?? ""}`,
      ),
    );
    for (const match of text.matchAll(/\.rpc\(\s*"([a-z_0-9]+)"/g)) {
      const door = match[1] ?? "";
      const cell = permissions.get(door);
      if (cell === undefined || cell === "-" || own.has(cell)) continue;
      const line = text.slice(0, match.index).split("\n").length;
      findings.push(`${file}:${String(line)} ${door} asks ${cell}`);
    }
  }
  return findings.sort();
}

function routeFiles(root: string): Map<string, string> {
  const files = new Map<string, string>();
  for (const file of walkFiles([join(root, "src")], {
    ext: ["ts", "tsx"],
    skipTests: true,
    skip: /integrations/,
  }))
    files.set(
      file
        .slice(root.length + 1)
        .split("\\")
        .join("/"),
      readFileSync(file, "utf8"),
    );
  return files;
}

const PERMISSIONS = new Map([
  ["admin_list_translations", "translations:view"],
  ["admin_machine_translation", "translations:machine"],
  ["submit_report", "-"],
]);

describe("a route calls only doors its own permission covers (INC-1561)", () => {
  it("CF-RDP-1 a planted read-back of a door outside the route's permission is refused", () => {
    const planted = new Map([
      [
        "src/routes/api/planted.ts",
        'defineRoute({ auth: { staff: { resource: "translations", action: "machine" } } });\n' +
          'await supabase.rpc("admin_machine_translation", {});\n' +
          'await supabase.rpc("admin_list_translations", {});\n',
      ],
    ]);
    expect(routeFindings(planted, PERMISSIONS)).toEqual([
      "src/routes/api/planted.ts:3 admin_list_translations asks translations:view",
    ]);
  });

  it("CF-RDP-2 a door the route's permission covers, a door with no permission and a file with no route pass", () => {
    const planted = new Map([
      [
        "src/routes/api/ok.ts",
        'defineRoute({ auth: { staff: { resource: "translations", action: "machine" } } });\n' +
          'await supabase.rpc("admin_machine_translation", {});\nawait supabase.rpc("submit_report", {});\n',
      ],
      ["src/lib/not-a-route.ts", 'await supabase.rpc("admin_list_translations", {});\n'],
    ]);
    expect(routeFindings(planted, PERMISSIONS)).toEqual([]);
  });

  it(
    "CF-RDP-3 the tree: every route's door calls ask its own permission",
    () => {
      const root = process.cwd();
      const permissions = manifestPermissions(readFileSync(join(root, MANIFEST), "utf8"));
      expect(permissions.size).toBeGreaterThan(0);
      expect(routeFindings(routeFiles(root), permissions)).toEqual([]);
    },
    TREE_SCAN_MS,
  );
});
