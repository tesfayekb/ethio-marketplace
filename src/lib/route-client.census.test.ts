import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { relative } from "node:path";
import ts from "typescript";
import { afterEach, describe, expect, it, vi } from "vitest";

import { TREE_SCAN_MS, visitTs, walkFiles } from "../../scripts/conformance/kit";
import { readStaticJson } from "./static-json";

// a test here reads the whole tree: it runs under the scan's own limit, not vitest's default (INC-1394)
vi.setConfig({ testTimeout: TREE_SCAN_MS });

/**
 * INC-1142 — THE BROWSER REACHES OUR OWN ORIGIN ONLY THROUGH src/lib/route-client.ts (register
 * row 36): its deadline, its failure shape, a payload narrowed by a guard. RCG
 * (scripts/conformance/route-client.test.ts) judges a bare `fetch(`; this census judges what RCG
 * does not see:
 *   - the address of every `fetchWithDeadline(` call: a same-origin literal ("/…" or a template
 *     starting "/") is refused outright, and any other address is a line below;
 *   - a same-origin literal given to `fetch(` (a non-literal `fetch(` stays RCG's alone).
 * It reads every non-test .ts/.tsx under src/ except route-client.ts and call-deadline.ts (the
 * mechanism's own files), src/server/ and src/routes/api/ (server code, not the browser) and
 * src/integrations/supabase/ (platform files). Each line is `file#<address text> | reason | until`.
 */
export const SAME_ORIGIN_ALLOWLIST = `
src/i18n/provider.tsx#\`\${url}/rest/v1/languages?\${query}\` | the gate list's plain keyed fetch (the runtime-stability law: a plain keyed anon fetch, cache: "no-store") | 2027-04-24
src/features/posting/photo-editor.tsx#sourceUrl | a storage photo, an outside host | 2027-04-24
src/features/auth/mfa/session-level.ts#\`\${env.url}/auth/v1/user\` | one GET of the auth server's user record, not a route call (as its RCG line) | 2027-04-24
src/lib/supabase-door.ts#\`\${env.url}/rest/v1/rpc/\${name}\` | the door's database call, not a route call (as its RCG line) | 2027-04-24
`;

const SKIP =
  /(?:^|\/)src\/(?:server\/|routes\/api\/|integrations\/supabase\/|lib\/route-client\.ts$|lib\/call-deadline\.ts$)/;

type Address = { file: string; key: string; refused: boolean };

function sameOrigin(node: ts.Expression): boolean {
  if (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node))
    return node.text.startsWith("/") && !node.text.startsWith("//");
  if (ts.isTemplateExpression(node))
    return node.head.text.startsWith("/") && !node.head.text.startsWith("//");
  return false;
}

/** Every judged address of the given files, keyed `file#<address text>`. */
export function addresses(files: string[], root = process.cwd()): Address[] {
  const found: Address[] = [];
  for (const path of files) {
    const file = relative(root, path).split("\\").join("/");
    visitTs(path, (node, source) => {
      if (!ts.isCallExpression(node) || !ts.isIdentifier(node.expression)) return;
      const name = node.expression.text;
      const address =
        name === "fetchWithDeadline"
          ? node.arguments[1]
          : name === "fetch"
            ? node.arguments[0]
            : undefined;
      if (address === undefined) return;
      const refused = sameOrigin(address);
      if (name === "fetch" && !refused) return;
      found.push({ file, key: `${file}#${address.getText(source)}`, refused });
    });
  }
  return found;
}

function allowed(): Map<string, string> {
  const lines = new Map<string, string>();
  for (const text of SAME_ORIGIN_ALLOWLIST.split("\n")) {
    if (!text.trim()) continue;
    const cells = text.split(" | ");
    expect(cells, text).toHaveLength(3);
    const [key = "", , until = ""] = cells;
    expect(until, text).toMatch(/^(?:INC-\d+|\d{4}-\d{2}-\d{2})$/);
    if (/^\d/.test(until)) expect(until <= "2027-04-24", text).toBe(true);
    expect(lines.has(key), `duplicate ${key}`).toBe(false);
    lines.set(key, until);
  }
  return lines;
}

function sources(): string[] {
  return walkFiles(["src"], { ext: ["ts", "tsx"], skipTests: true }).filter(
    (path) => !SKIP.test(path.split("\\").join("/")),
  );
}

describe("the browser reaches our own origin only through the route client (INC-1142)", () => {
  it("SJR-1 no same-origin address outside route-client.ts, every other fetchWithDeadline address is a line, and no line is stale", () => {
    const found = addresses(sources());
    const lines = allowed();
    console.log(
      `[same-origin] files read: ${sources().length}; addresses: ${found.length}; lines: ${lines.size}`,
    );
    expect(found.filter(({ refused }) => refused).map(({ key }) => key)).toEqual([]);
    expect(found.filter(({ key }) => !lines.has(key)).map(({ key }) => key)).toEqual([]);
    const keys = new Set(found.map(({ key }) => key));
    expect([...lines.keys()].filter((key) => !keys.has(key))).toEqual([]);
  });

  it("SJR-2 the census refuses a planted same-origin read of each form and names an unlisted address", () => {
    const dir = "node_modules/.cache/sjr-2";
    const file = `${dir}/sjr-planted.ts`;
    try {
      mkdirSync(dir, { recursive: true });
      writeFileSync(
        file,
        [
          'import { fetchWithDeadline } from "../src/lib/call-deadline";',
          'export const a = () => fetch("/x.json");',
          "export const b = (n: string) => fetchWithDeadline(fetch, `/api/${n}`);",
          "export const c = (u: string) => fetchWithDeadline(fetch, u);",
          "export const d = (u: string) => fetch(u);",
          'export const e = () => fetch("https://example.org/x.json");',
          "",
        ].join("\n"),
      );
      expect(readFileSync(file, "utf8")).toContain("/x.json");
      expect(addresses([file])).toEqual([
        { file, key: `${file}#"/x.json"`, refused: true },
        { file, key: `${file}#\`/api/\${n}\``, refused: true },
        { file, key: `${file}#u`, refused: false },
      ]);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});

describe("readStaticJson — the one read of a same-origin static JSON file (INC-1142)", () => {
  afterEach(() => vi.unstubAllGlobals());
  const isList = (value: unknown): value is { keys: string[] } =>
    typeof value === "object" && value !== null && "keys" in value && Array.isArray(value.keys);

  it("SJR-3 an answer is narrowed by the guard; a refused body is an answer with no payload; a failed fetch is unreachable", async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    fetchMock.mockResolvedValueOnce(new Response('{"keys":["a"]}', { status: 200 }));
    await expect(readStaticJson("/x.json", isList)).resolves.toEqual({
      kind: "answered",
      status: 200,
      ok: true,
      payload: { keys: ["a"] },
    });
    fetchMock.mockResolvedValueOnce(new Response('{"keys":"no"}', { status: 200 }));
    await expect(readStaticJson("/x.json", isList)).resolves.toMatchObject({
      ok: true,
      payload: null,
    });
    fetchMock.mockResolvedValueOnce(new Response("gone", { status: 404 }));
    await expect(readStaticJson("/x.json", isList)).resolves.toEqual({
      kind: "answered",
      status: 404,
      ok: false,
      payload: null,
    });
    fetchMock.mockRejectedValueOnce(new TypeError("Failed to fetch"));
    await expect(readStaticJson("/x.json", isList)).resolves.toEqual({
      kind: "unreachable",
      reason: "network",
    });
    expect(fetchMock.mock.calls[0]?.[0]).toBe("/x.json");
  });
});
