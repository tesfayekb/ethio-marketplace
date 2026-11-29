import { readFileSync } from "node:fs";
import { join, relative } from "node:path";

import { codeOf, walkFiles } from "./kit";

/**
 * Cursor bundle C2a, Part F (INC-1378) — A HOST THE BROWSER MAY LOAD AND THE SECURITY POLICY AGREE.
 *
 * The policy (src/server/security-headers.ts, C1) lists the outside hosts a page may load; the
 * code names the hosts it loads from. Typed apart they drifted (the map's stand-in tiles and its
 * failed-tile check were blocked). This census reads both sides:
 *
 * - every `http(s)://<host>` literal of a browser-side file (src/ outside src/server/,
 *   src/routes/api/ and tests; comments blanked) is an origin the policy lists in a fetch
 *   directive, or stands on an allowlist line `<file>#<host> | reason | until`;
 * - every http(s) origin the policy lists is named by a browser-side file or by a plan file (the
 *   one route that hands the browser the tile addresses it draws), so a host leaves the policy
 *   when the code stops naming it;
 * - a host the policy lists for images is listed for fetches too, and the other way (the failed
 *   tile's status is read by a fetch, the tile is drawn as an image).
 */

/** The directives that let a page load from an origin. */
export const LOADING = [
  "default-src",
  "script-src",
  "style-src",
  "img-src",
  "font-src",
  "connect-src",
  "media-src",
  "worker-src",
  "manifest-src",
  "frame-src",
] as const;

/** The files outside the browser's tree that still name a host the browser loads from. */
export const PLAN_FILES: readonly string[] = ["src/routes/api/map/tiles.ts"];

export type Policy = ReadonlyMap<string, readonly string[]>;

/** A policy header's directives: `name source source; name source`. */
export function policyOf(header: string): Policy {
  const policy = new Map<string, readonly string[]>();
  for (const directive of header.split(";")) {
    const [name, ...sources] = directive.trim().split(/\s+/);
    if (name !== undefined && name !== "") policy.set(name, sources);
  }
  return policy;
}

export type Literal = { file: string; line: number; origin: string; host: string };

const ORIGIN = /https?:\/\/([A-Za-z0-9.-]+)/g;

/** The `http(s)` origins a text names in code (comments blanked), by line. */
export function literalsOf(file: string, text: string): Literal[] {
  const found: Literal[] = [];
  codeOf(text)
    .split("\n")
    .forEach((line, index) => {
      for (const match of line.matchAll(ORIGIN))
        found.push({
          file,
          line: index + 1,
          origin: match[0].replace(/\.+$/, ""),
          host: (match[1] ?? "").replace(/\.+$/, ""),
        });
    });
  return found;
}

export type HostFinding = { file: string; line: number; what: string; key: string };

/** The origins the policy lists in a loading directive. */
function listed(policy: Policy, directive: string): string[] {
  return (policy.get(directive) ?? []).filter((source) => /^https?:\/\//.test(source));
}

/**
 * The findings of browser files against a policy. `files` are the browser-side files, `plan` the
 * files that name a host for the policy-side check only; a finding's `key` is its allowlist key
 * (`<file>#<host>`, or `policy#<host>`).
 */
export function hostFindings(
  files: ReadonlyArray<{ file: string; text: string }>,
  plan: ReadonlyArray<{ file: string; text: string }>,
  policy: Policy,
): HostFinding[] {
  const allowed = new Set(LOADING.flatMap((directive) => listed(policy, directive)));
  const findings: HostFinding[] = [];
  const named = new Set<string>();
  const seen = new Set<string>();
  for (const { file, text } of files)
    for (const literal of literalsOf(file, text)) {
      named.add(literal.origin);
      const key = `${file}#${literal.host}`;
      if (allowed.has(literal.origin) || seen.has(`${key}|${literal.origin}`)) continue;
      seen.add(`${key}|${literal.origin}`);
      findings.push({
        file,
        line: literal.line,
        key,
        what: `${literal.origin} is in no loading directive of the policy (src/server/security-headers.ts)`,
      });
    }
  for (const { file, text } of plan)
    for (const literal of literalsOf(file, text)) named.add(literal.origin);
  for (const origin of [...allowed].sort())
    if (!named.has(origin))
      findings.push({
        file: "src/server/security-headers.ts",
        line: 1,
        key: `policy#${origin.replace(/^https?:\/\//, "")}`,
        what: `the policy lists ${origin}, which no browser-side file names`,
      });
  const images = new Set(listed(policy, "img-src"));
  const fetches = new Set(listed(policy, "connect-src"));
  for (const origin of [...images, ...fetches].sort())
    if (images.has(origin) !== fetches.has(origin))
      findings.push({
        file: "src/server/security-headers.ts",
        line: 1,
        key: `policy#${origin.replace(/^https?:\/\//, "")}`,
        what: `${origin} is listed for ${images.has(origin) ? "images" : "fetches"} only`,
      });
  return findings;
}

/** The browser-side files of the tree at `root`, as `{ file, text }`. */
export function browserFiles(root: string): Array<{ file: string; text: string }> {
  return walkFiles([join(root, "src")], {
    ext: ["ts", "tsx"],
    skipTests: true,
    skip: /[\\/]src[\\/](?:server|routes[\\/]api)(?:[\\/]|$)/,
  }).map((full) => ({ file: relative(root, full), text: readFileSync(full, "utf8") }));
}

/** The plan files' text. */
export function planFiles(root: string): Array<{ file: string; text: string }> {
  return PLAN_FILES.map((file) => ({ file, text: readFileSync(join(root, file), "utf8") }));
}
