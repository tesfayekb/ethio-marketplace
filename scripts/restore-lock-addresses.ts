/**
 * INC-1410 (cursor bundle C4) — THE LOCKFILE'S ADDRESSES, RESTORED. `bun add`, `bun remove` and
 * `bun patch` rewrite bun.lock and leave out the address of every default-registry tarball (Bun
 * elides what it can derive), which CF-LOCK-1 (DEC-363) refuses: one install everywhere means every
 * entry names registry.npmjs.org. A package turn runs this step after any of the three:
 *
 *   bun scripts/restore-lock-addresses.ts            # reads HEAD's bun.lock as the base, rewrites ./bun.lock
 *   bun scripts/restore-lock-addresses.ts <base> <lock>
 *
 * Each entry whose address is empty gets the address the base held for the same key and spec, or,
 * for a version the base did not hold, the registry's own spelling
 * (`https://registry.npmjs.org/<name>/-/<file>-<version>.tgz`). Nothing else in the file changes;
 * the answer's counts are printed, and an entry whose base address differs from the registry's
 * spelling is counted too (it keeps the base's). The parser is the one CF-LOCK-1 reads
 * (`emptyAddressEntries`), so the guard and the step agree on what an elided entry is.
 */
import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";

/** One package entry of bun.lock: `    "<key>": ["<name>@<version>", "<address>", …`. */
const ENTRY = /^( {4}"([^"]+)": \["([^"]+)", )"([^"]*)"(, .*)$/;

/** The registry's own spelling of a spec's tarball address. */
export function registryAddress(spec: string): string {
  const at = spec.lastIndexOf("@");
  const name = spec.slice(0, at);
  const version = spec.slice(at + 1);
  const file = name.split("/").pop();
  return `https://registry.npmjs.org/${name}/-/${file}-${version}.tgz`;
}

/** The lines (1-based) of the entries whose address is empty, with their spec. */
export function emptyAddressEntries(text: string): { line: number; spec: string }[] {
  const found: { line: number; spec: string }[] = [];
  text.split("\n").forEach((content, index) => {
    const match = ENTRY.exec(content);
    if (match !== null && match[4] === "") found.push({ line: index + 1, spec: match[3] ?? "" });
  });
  return found;
}

export type Restored = { text: string; fromBase: number; derived: number; differs: number };

/** The lock with every empty address restored, from the base's entry of the same key and spec or derived. */
export function restoreAddresses(base: string, lock: string): Restored {
  const held = new Map<string, string>();
  for (const content of base.split("\n")) {
    const match = ENTRY.exec(content);
    if (match !== null && match[4] !== "") held.set(`${match[2]}\u0000${match[3]}`, match[4] ?? "");
  }
  let fromBase = 0;
  let derived = 0;
  let differs = 0;
  const text = lock
    .split("\n")
    .map((content) => {
      const match = ENTRY.exec(content);
      if (match === null || match[4] !== "") return content;
      const [, head, key, spec, , tail] = match;
      const rule = registryAddress(spec ?? "");
      const kept = held.get(`${key}\u0000${spec}`);
      if (kept !== undefined) {
        fromBase += 1;
        if (kept !== rule) differs += 1;
        return `${head}"${kept}"${tail}`;
      }
      derived += 1;
      return `${head}"${rule}"${tail}`;
    })
    .join("\n");
  return { text, fromBase, derived, differs };
}

if (import.meta.main) {
  const [basePath, lockPath = "bun.lock"] = process.argv.slice(2);
  const base =
    basePath === undefined
      ? execFileSync("git", ["show", "HEAD:bun.lock"], { encoding: "utf8", maxBuffer: 1 << 28 })
      : readFileSync(basePath, "utf8");
  const done = restoreAddresses(base, readFileSync(lockPath, "utf8"));
  writeFileSync(lockPath, done.text);
  console.log(
    `restore-lock-addresses: from the base ${done.fromBase}, derived ${done.derived}, base differs from the registry's spelling ${done.differs}`,
  );
}
