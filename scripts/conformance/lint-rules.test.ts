import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import { ESLint } from "eslint";
import { describe, expect, it } from "vitest";
import { RESTRICTED_SYNTAX } from "../../eslint.config.js";
import { TREE_SCAN_MS, walkFiles } from "./kit";

/**
 * Foundations turn 21 (INC-891) — one list per lint concern. ESLint flat
 * config REPLACES a rule's options for a file, so a later block that sets
 * `no-restricted-syntax` silently drops every selector an earlier block gave
 * the same file. The owed table below says which RESTRICTED_SYNTAX lists each
 * file owes; CF-LINT-1/2 read every file's computed config, CF-LINT-3 lints a
 * planted breach. No allowlist: the two caughtError exemptions are INC-815's
 * own rule.
 */

type ListName = keyof typeof RESTRICTED_SYNTAX;

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..", "..");

/** INC-1121 — the picture primitive, the one file that writes an img (pictures.test.ts). */
const PICTURE_HOME = "src/components/ui/picture.tsx";

/** The owed table: which lists a root-relative path must carry. */
export function owedLists(file: string): ListName[] {
  if (file.startsWith("e2e/")) return ["specLint"];
  if (/\.test\.tsx?$/.test(file) || file === "src/lib/lovable-error-reporting.ts")
    return ["typedClient"];
  if (file === PICTURE_HOME) return ["typedClient", "caughtError", "safeHref"];
  return ["typedClient", "caughtError", "safeHref", "picture"];
}

/** The owed lists any of whose selectors is absent from `selectors`. */
export function missingLists(owed: ListName[], selectors: string[]): ListName[] {
  const present = new Set(selectors);
  return owed.filter((name) =>
    RESTRICTED_SYNTAX[name].some((entry) => !present.has(entry.selector)),
  );
}

function selectorsOf(config: { rules?: Record<string, unknown> } | undefined): string[] {
  const rule = config?.rules?.["no-restricted-syntax"];
  if (!Array.isArray(rule)) return [];
  return rule
    .slice(1)
    .map((entry: unknown) =>
      typeof entry === "string"
        ? entry
        : typeof entry === "object" && entry !== null && "selector" in entry
          ? String((entry as { selector: unknown }).selector)
          : "",
    );
}

/** Every file under the roots that lacks a list it owes, and how many files were read (a census
 * that reads nothing passes nothing — the floor below each test). */
async function breaches(roots: string[]): Promise<{ read: number; found: string[] }> {
  const eslint = new ESLint({ cwd: ROOT });
  const found: string[] = [];
  let read = 0;
  for (const full of walkFiles(
    roots.map((r) => join(ROOT, r)),
    { ext: ["ts", "tsx"] },
  )) {
    const rel = relative(ROOT, full).split("\\").join("/");
    if (await eslint.isPathIgnored(full)) continue;
    read += 1;
    const missing = missingLists(
      owedLists(rel),
      selectorsOf(await eslint.calculateConfigForFile(full)),
    );
    if (missing.length) found.push(`${rel}: ${missing.join(", ")}`);
  }
  return { read, found };
}

/** About half of each tree's files at Foundations turn K3 (src 890, e2e 118): far below any honest
 * count, far above zero — the census fails when its walk reads (almost) nothing. */
const SRC_FLOOR = 400;
const E2E_FLOOR = 50;

const PLANTED = "export function planted(e: unknown): boolean {\n  return e instanceof Error;\n}\n";

async function refusedAt(text: string, path: string, prefix: string): Promise<number> {
  const eslint = new ESLint({ cwd: ROOT });
  const [result] = await eslint.lintText(text, { filePath: join(ROOT, path) });
  return result.messages.filter(
    (m) => m.ruleId === "no-restricted-syntax" && m.message.startsWith(prefix),
  ).length;
}

async function inc815At(path: string): Promise<boolean> {
  return (await refusedAt(PLANTED, path, "INC-815:")) > 0;
}

/** DEC-370 — four links built at their sinks (two attributes, two assignments), then the forms
 * the lists leave to the type census or allow outright. */
const PLANTED_HREFS = [
  'import { safeHref } from "@/lib/safe-href";',
  "export function Planted({ id, a }: { id: string; a: HTMLAnchorElement }) {",
  "  a.href = `/l/${id}`;",
  '  a.href = "https://example.invalid/" + id;',
  '  a.href = safeHref("/terms") ?? "/";',
  "  a.href = `/static`;",
  "  const ok = safeHref(`/l/${id}`);",
  "  return (",
  "    <>",
  "      <a href={`/l/${id}`}>x</a>",
  "      <a href={String(id)}>x</a>",
  "      <a href={safeHref(`/l/${id}`) ?? undefined}>x</a>",
  '      <a href="/terms">x</a>',
  "      <a href={`/terms`}>x</a>",
  "      {ok !== null && <a href={ok}>x</a>}",
  "    </>",
  "  );",
  "}",
  "",
].join("\n");

describe("lint rules reach every file they owe (INC-891)", () => {
  it(
    "CF-LINT-1 every src file carries every list the owed table gives it",
    async () => {
      const { read, found } = await breaches(["src"]);
      // the floor: a list that matches no file must not pass (records owed, roadmap — CF-LINT floor)
      expect(read).toBeGreaterThan(SRC_FLOOR);
      expect(found).toEqual([]);
    },
    TREE_SCAN_MS,
  );

  it(
    "CF-LINT-2 every e2e file carries specLint",
    async () => {
      const { read, found } = await breaches(["e2e"]);
      expect(read).toBeGreaterThan(E2E_FLOOR);
      expect(found).toEqual([]);
    },
    TREE_SCAN_MS,
  );

  it(
    "CF-LINT-4 a census that reads no file stays under its floor (the floor is what fails it)",
    async () => {
      const empty = await breaches(["docs"]);
      expect(empty).toEqual({ read: 0, found: [] });
      expect(empty.read).toBeLessThanOrEqual(E2E_FLOOR);
    },
    TREE_SCAN_MS,
  );

  it(
    "CF-LINT-3 a planted instanceof Error is refused at a screen, a route and a server path",
    async () => {
      expect(await inc815At("src/features/planted-lint.ts")).toBe(true);
      expect(await inc815At("src/routes/planted-lint.tsx")).toBe(true);
      expect(await inc815At("src/server/planted-lint.ts")).toBe(true);
      expect(await inc815At("src/features/planted-lint.test.ts")).toBe(false);
      expect(missingLists(["caughtError"], [])).toEqual(["caughtError"]);
    },
    TREE_SCAN_MS,
  );

  it(
    "CF-LINT-5 a link built at its sink is refused at a screen and a route, and not in a test (DEC-370)",
    async () => {
      expect(await refusedAt(PLANTED_HREFS, "src/features/planted-lint.tsx", "DEC-370:")).toBe(4);
      expect(await refusedAt(PLANTED_HREFS, "src/routes/planted-lint.tsx", "DEC-370:")).toBe(4);
      expect(await refusedAt(PLANTED_HREFS, "src/features/planted-lint.test.tsx", "DEC-370:")).toBe(
        0,
      );
      expect(missingLists(["safeHref"], [])).toEqual(["safeHref"]);
    },
    TREE_SCAN_MS,
  );

  it(
    "CF-LINT-6 a hand-drawn img is refused at a screen and a route, and not in a test or the picture primitive (INC-1121)",
    async () => {
      const planted =
        'export const A = () => <img src="/a.png" alt="" />;\nexport const B = () => <img src="/b.png" alt=""></img>;\n';
      expect(await refusedAt(planted, "src/features/planted-lint.tsx", "INC-1121:")).toBe(2);
      expect(await refusedAt(planted, "src/routes/planted-lint.tsx", "INC-1121:")).toBe(2);
      expect(await refusedAt(planted, "src/features/planted-lint.test.tsx", "INC-1121:")).toBe(0);
      expect(await refusedAt(planted, PICTURE_HOME, "INC-1121:")).toBe(0);
      expect(missingLists(["picture"], [])).toEqual(["picture"]);
    },
    TREE_SCAN_MS,
  );

  it(
    "CF-LINT-7 a remainder of a cryptographic draw is refused under e2e/ and scripts/, however it is reached; randomInt and another remainder are not (INC-1766)",
    async () => {
      const planted = [
        'import { randomBytes, randomInt } from "node:crypto";',
        "const bytes = randomBytes(8);",
        "const filled = new Uint8Array(8);",
        "crypto.getRandomValues(filled);",
        "export const a = Array.from(randomBytes(8), (b) => b % 26);",
        "export const b = [...bytes].map((byte) => byte % 26);",
        "export const c = (bytes[0] ?? 0) % 26;",
        "export const d = randomBytes(4).readUInt32BE(0) % 100;",
        "export const e = (filled[0] ?? 0) % 26;",
        "export const fine = [randomInt(97, 123), [1, 2, 3].map((n) => n % 2), bytes.length];",
        "",
      ].join("\n");
      const eslint = new ESLint({ cwd: ROOT });
      const refused = async (path: string) => {
        const [result] = await eslint.lintText(planted, { filePath: join(ROOT, path) });
        return result?.messages
          .filter((m) => m.ruleId === "local/no-random-remainder")
          .map((m) => m.line);
      };
      expect(await refused("e2e/planted-lint.ts")).toEqual([5, 6, 7, 8, 9]);
      expect(await refused("scripts/planted-lint.ts")).toEqual([5, 6, 7, 8, 9]);
    },
    TREE_SCAN_MS,
  );
});
