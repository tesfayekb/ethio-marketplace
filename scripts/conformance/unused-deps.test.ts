import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it, vi } from "vitest";

import { codeOf, readAllowlist, report, TREE_SCAN_MS, walkFiles } from "./kit";

// a test here reads the whole tree: it runs under the scan's own limit, not vitest's default (INC-1394)
vi.setConfig({ testTimeout: TREE_SCAN_MS });

/**
 * DEC-532 (cursor bundle C3b, part B) — EVERY DECLARED PACKAGE IS USED. A dependency nothing
 * imports stays installed: attack surface and install time for no reader. The census enumerates
 * `dependencies` and `devDependencies` of package.json; a name is USED when
 *
 *   1. an import of it, or of a subpath, appears in the repository's own code — `from "x"`,
 *      `import "x"`, `import("x")`, `require("x")`, `vi.mock("x")`, `vi.importActual("x")` — in
 *      src/, scripts/, e2e/, the config files at the root and .github/ (comments blanked,
 *      strings kept; a style sheet's `@import` / `@plugin` / `@source` is an import too); or
 *   2. it is a TYPE package (`@types/foo`, `@types/foo__bar`) whose typed package is itself used
 *      (`@types/node`: some file imports a `node:` module).
 *
 * Every other kind — a build plugin the config preset loads, a peer another dependency needs, a
 * command the scripts run, a lint set another package loads — is a line of
 * unused-deps-allowlist.txt (`<package> | <reason> | <until>`), read through kit.ts: a line whose
 * package is used, undeclared or expired fails. A package added and never used fails at once.
 */

const ALLOWLIST = "scripts/conformance/unused-deps-allowlist.txt";
const CODE_EXT = ["ts", "tsx", "mts", "cts", "js", "mjs", "cjs", "yml"];
const IMPORT =
  /\b(?:from|import|require|mock|doMock|importActual|importOriginal)\s*\(?\s*(["'`])([^"'`\n]+)\1/g;
const STYLE_IMPORT = /@(?:import|plugin|source)\s+(?:url\()?\s*(["'])([^"'\n]+)\1/g;
const SCOPED_NAME = /^(@[a-z0-9~-][a-z0-9._~-]*\/[a-z0-9._~-]+)/;
const PLAIN_NAME = /^([a-z0-9~-][a-z0-9._~-]*)/;

type Finding = { file: string; line: number; what: string };
type PackageJson = {
  dependencies?: Record<string, string>;
  devDependencies?: Record<string, string>;
};

/** The package a module specifier names, or undefined for a path, a `node:` module or an alias. */
export function packageOf(specifier: string): string | undefined {
  if (/^(?:[./]|node:|@\/|~\/|data:|https?:)/.test(specifier)) return undefined;
  return (SCOPED_NAME.exec(specifier) ?? PLAIN_NAME.exec(specifier))?.[1];
}

/** True when `specifier` names a `node:` built-in (what `@types/node` types). */
function isNodeBuiltin(specifier: string): boolean {
  return specifier.startsWith("node:");
}

/** The files whose imports count: the code roots, the root's own config files, the workflows. */
function sourceFiles(root: string): string[] {
  const rootFiles = readdirSync(root, { withFileTypes: true })
    .filter((entry) => entry.isFile() && CODE_EXT.includes(entry.name.split(".").pop() ?? ""))
    .map((entry) => join(root, entry.name));
  const roots = ["src", "scripts", "e2e", ".github"]
    .map((dir) => join(root, dir))
    .filter((dir) => existsSync(dir));
  return [
    ...rootFiles,
    ...walkFiles(roots, { ext: [...CODE_EXT, "css"], skip: /scripts[\\/]fixtures/ }),
  ];
}

/** Every package name the repository's own code imports, and whether any `node:` module is. */
export function importedPackages(root: string): { names: Set<string>; node: boolean } {
  const names = new Set<string>();
  let node = false;
  for (const file of sourceFiles(root)) {
    const text = readFileSync(file, "utf8");
    const pattern = file.endsWith(".css") ? STYLE_IMPORT : IMPORT;
    const code = file.endsWith(".css") ? text.replace(/\/\*[\s\S]*?\*\//g, "") : codeOf(text);
    for (const match of code.matchAll(pattern)) {
      const specifier = match[2] ?? "";
      if (isNodeBuiltin(specifier)) node = true;
      const name = packageOf(specifier);
      if (name !== undefined) names.add(name);
    }
  }
  return { names, node };
}

/** The package a `@types/*` package types: `@types/foo__bar` types `@foo/bar`. */
export function typedPackage(name: string): string | undefined {
  if (!name.startsWith("@types/")) return undefined;
  const typed = name.slice("@types/".length);
  return typed.includes("__") ? `@${typed.replace("__", "/")}` : typed;
}

/** The declared packages nothing uses (rule 1 and 2 above), as findings keyed by package name. */
export function unusedDependencies(root: string): Finding[] {
  const text = readFileSync(join(root, "package.json"), "utf8");
  const pkg = JSON.parse(text) as PackageJson;
  const declared = Object.keys({ ...pkg.dependencies, ...pkg.devDependencies }).sort();
  const { names, node } = importedPackages(root);
  const lines = text.split("\n");
  const findings: Finding[] = [];
  for (const name of declared) {
    const typed = typedPackage(name);
    const used =
      names.has(name) || (typed === "node" ? node : typed !== undefined && names.has(typed));
    if (used) continue;
    const line = lines.findIndex((entry) => entry.includes(`"${name}":`)) + 1;
    findings.push({
      file: "package.json",
      line,
      what: `${name} is declared and nothing imports it (DEC-532)`,
    });
  }
  return findings;
}

const nameOf = (finding: Finding): string => finding.what.split(" ")[0] ?? "";

function unexcused(findings: Finding[], root: string, allowlist = ALLOWLIST): Finding[] {
  const allowed = readAllowlist(join(root, allowlist), findings.map(nameOf));
  return findings.filter((finding) => !allowed.has(nameOf(finding)));
}

describe("every declared package is used (DEC-532)", () => {
  it(
    "CF-DEPS-1 every dependency of package.json is imported, typed by an imported package, or an allowlisted line",
    () => {
      const root = process.cwd();
      expect(report(unexcused(unusedDependencies(root), root))).toBe("");
    },
    TREE_SCAN_MS,
  );

  it("CF-DEPS-2 planted: an unused name fails by its line; an import, a subpath, a style import and a type package read as used", () => {
    const root = mkdtempSync(join(tmpdir(), "cf-deps-"));
    const planted: Record<string, string> = {
      "package.json": JSON.stringify(
        {
          dependencies: { "used-one": "1.0.0", "used-two": "1.0.0", "@scope/used": "1.0.0" },
          devDependencies: {
            "unused-one": "1.0.0",
            "@types/used-one": "1.0.0",
            "@types/scope__used": "1.0.0",
            "@types/unused-one": "1.0.0",
            "@types/node": "1.0.0",
            "style-used": "1.0.0",
          },
        },
        null,
        2,
      ),
      "src/a.ts": 'import { x } from "used-one";\nimport("@scope/used/sub");\nimport "node:fs";\n',
      "src/b.ts": '// import "unused-one";\nexport const y = require("used-two/lib");\n',
      "src/styles.css": '@import "style-used";\n',
      [ALLOWLIST]: "# planted\n",
    };
    try {
      for (const [path, text] of Object.entries(planted)) {
        mkdirSync(join(root, path, ".."), { recursive: true });
        writeFileSync(join(root, path), text);
      }
      expect(report(unexcused(unusedDependencies(root), root))).toBe(
        [
          "package.json:11 @types/unused-one is declared and nothing imports it (DEC-532)",
          "package.json:8 unused-one is declared and nothing imports it (DEC-532)",
        ].join("\n"),
      );
      // an allowlist line excuses one, and a line for a used name fails as stale
      writeFileSync(
        join(root, ALLOWLIST),
        "unused-one | planted | DEC-532\n@types/unused-one | planted | DEC-532\n",
      );
      expect(report(unexcused(unusedDependencies(root), root))).toBe("");
      writeFileSync(join(root, ALLOWLIST), "used-one | planted | DEC-532\n");
      expect(() => unexcused(unusedDependencies(root), root)).toThrow("stale allowance");
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  });

  it("CF-DEPS-3 the names a specifier can carry: scoped, subpath, node:, path and alias", () => {
    expect(packageOf("react-dom/client")).toBe("react-dom");
    expect(packageOf("@radix-ui/react-slot")).toBe("@radix-ui/react-slot");
    expect(packageOf("@tanstack/react-router/isServer")).toBe("@tanstack/react-router");
    for (const none of ["./a", "../a", "/abs", "node:fs", "@/lib/x", "~/x"])
      expect(packageOf(none), none).toBeUndefined();
    expect(typedPackage("@types/scope__used")).toBe("@scope/used");
    expect(typedPackage("@types/leaflet")).toBe("leaflet");
    expect(typedPackage("react")).toBeUndefined();
  });
});
