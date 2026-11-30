import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { emptyAddressEntries, restoreAddresses } from "../restore-lock-addresses";
import { readAllowlist, report } from "./kit";

/**
 * DEC-363 (the lockfile turn) — one install everywhere: every tarball address in bun.lock is the
 * public registry's, so every `bun install --frozen-lockfile` (the executor's, CI's, the
 * supervisor's) fetches from the same place and bun's `sha512-` check proves the same bytes. A
 * private cache's address (a platform's own install writes one) is refused outside its sandbox.
 * - CF-LOCK-1: every URL in bun.lock is on registry.npmjs.org; another host joins only by a line in
 *   lockfile-hosts-allowlist.txt, keyed by the host (`host | reason | until`). Empty at birth.
 * - CF-LOCK-2: the self-test — a planted lockfile text with one private-cache URL fails by that
 *   line; a registry URL passes.
 * - CF-LOCK-3 (cursor bundle C4, INC-1410): an entry with no address is a finding of CF-LOCK-1 (Bun
 *   leaves the address out when it rewrites the lock after `bun add`, `bun remove` or `bun patch`);
 *   `bun scripts/restore-lock-addresses.ts` puts them back, and a Bun-written lock fails CF-LOCK-1
 *   before the step and passes after it.
 */

type Finding = { file: string; line: number; what: string; host: string };

const LOCKFILE = "bun.lock";
const ALLOWLIST = "scripts/conformance/lockfile-hosts-allowlist.txt";
const REGISTRY = "registry.npmjs.org";
const URL_HOST = /\b[a-z][a-z0-9+.-]*:\/\/([^/"\s]+)/gi;

/** CF-LOCK-1 — each URL of the lockfile whose host is not the public registry, by line. */
export function hostFindings(text: string, file: string): Finding[] {
  const findings: Finding[] = [];
  text.split("\n").forEach((content, index) => {
    for (const match of content.matchAll(URL_HOST)) {
      const host = match[1].toLowerCase();
      if (host === REGISTRY && match[0].toLowerCase().startsWith("https://")) continue;
      findings.push({
        file,
        line: index + 1,
        host,
        what: `${match[0]} is not ${REGISTRY}`,
      });
    }
  });
  return findings;
}

describe("one install everywhere: the lockfile's addresses are the public registry's (DEC-363)", () => {
  it("CF-LOCK-1 every URL in bun.lock is on registry.npmjs.org or an allowlisted host", () => {
    const text = readFileSync(LOCKFILE, "utf8");
    const findings = hostFindings(text, LOCKFILE);
    const allowances = readAllowlist(
      ALLOWLIST,
      findings.map((f) => f.host),
    );
    const urls = [...text.matchAll(URL_HOST)].length;
    console.log(`[lockfile-hosts] urls: ${urls}, findings: ${findings.length}`);
    expect(urls).toBeGreaterThan(0);
    expect(report(findings.filter((f) => !allowances.has(f.host)))).toBe("");
    // INC-1410: and no entry stands without its address.
    expect(
      report(
        emptyAddressEntries(text).map((entry) => ({
          file: LOCKFILE,
          line: entry.line,
          what: `${entry.spec} has no address (run bun scripts/restore-lock-addresses.ts)`,
        })),
      ),
    ).toBe("");
  });

  it("CF-LOCK-2 a planted private-cache URL fails by its line; a registry URL passes", () => {
    const planted = [
      "{",
      '  "lockfileVersion": 1,',
      '  "packages": {',
      '    "a": ["a@1.0.0", "https://registry.npmjs.org/a/-/a-1.0.0.tgz", {}, "sha512-AA=="],',
      '    "b": ["b@2.0.0", "https://europe-west1-npm.pkg.dev/lovable-core-prod/sandbox-npm-cache/b/-/b-2.0.0.tgz", {}, "sha512-BB=="],',
      '    "c": ["c@3.0.0", "http://registry.npmjs.org/c/-/c-3.0.0.tgz", {}, "sha512-CC=="],',
      "  }",
      "}",
    ].join("\n");
    const findings = hostFindings(planted, "planted.lock");
    expect(findings.map((f) => [f.line, f.host])).toEqual([
      [5, "europe-west1-npm.pkg.dev"],
      [6, "registry.npmjs.org"],
    ]);
    expect(report(findings)).toContain("planted.lock:5 https://europe-west1-npm.pkg.dev");
    expect(hostFindings('"https://registry.npmjs.org/a/-/a-1.0.0.tgz"', "ok.lock")).toEqual([]);
  });

  it("CF-LOCK-3 a lock Bun wrote without addresses fails CF-LOCK-1 by its entries and passes after the restore step; a new version takes the registry's spelling", () => {
    const entry = (key: string, spec: string, address: string) =>
      `    "${key}": ["${spec}", "${address}", {}, "sha512-AA=="],`;
    const lines = (...entries: string[]) =>
      ["{", '  "lockfileVersion": 1,', '  "packages": {', ...entries, "  }", "}"].join("\n");
    // The committed lock: two entries with their addresses (one under a scope).
    const base = lines(
      entry("a", "a@1.0.0", "https://registry.npmjs.org/a/-/a-1.0.0.tgz"),
      entry("@s/b", "@s/b@2.0.0", "https://registry.npmjs.org/@s/b/-/b-2.0.0.tgz"),
    );
    // After `bun add c`: Bun leaves every default-registry address out, the new entry's too.
    const written = lines(
      entry("a", "a@1.0.0", ""),
      entry("@s/b", "@s/b@2.0.0", ""),
      entry("c", "c@3.0.0", ""),
    );
    expect(emptyAddressEntries(written).map((found) => [found.line, found.spec])).toEqual([
      [4, "a@1.0.0"],
      [5, "@s/b@2.0.0"],
      [6, "c@3.0.0"],
    ]);
    expect(emptyAddressEntries(base)).toEqual([]);
    const restored = restoreAddresses(base, written);
    expect(emptyAddressEntries(restored.text)).toEqual([]);
    expect(hostFindings(restored.text, "restored.lock")).toEqual([]);
    expect(restored.text).toBe(
      lines(
        entry("a", "a@1.0.0", "https://registry.npmjs.org/a/-/a-1.0.0.tgz"),
        entry("@s/b", "@s/b@2.0.0", "https://registry.npmjs.org/@s/b/-/b-2.0.0.tgz"),
        entry("c", "c@3.0.0", "https://registry.npmjs.org/c/-/c-3.0.0.tgz"),
      ),
    );
    expect([restored.fromBase, restored.derived, restored.differs]).toEqual([2, 1, 0]);
    // The step is idempotent: a restored lock is left as it is.
    expect(restoreAddresses(base, restored.text).text).toBe(restored.text);
  });
});
