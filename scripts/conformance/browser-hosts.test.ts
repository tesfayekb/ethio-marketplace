import { readFileSync } from "node:fs";

import { describe, expect, it } from "vitest";

import { securityHeaders, TILE_ORIGINS } from "../../src/server/security-headers";

import {
  browserFiles,
  hostFindings,
  literalsOf,
  planFiles,
  policyOf,
  type HostFinding,
} from "./browser-hosts";
import { readAllowlist, TREE_SCAN_MS } from "./kit";

/**
 * Cursor bundle C2a, Part F (INC-1378) — A HOST THE BROWSER MAY LOAD AND THE SECURITY POLICY AGREE
 * (CF-HOSTS-1 → 4). The policy is the one src/server/security-headers.ts builds for a built HTML
 * answer; the code is every browser-side file of src/. Each rule is proven on a planted file or a
 * planted policy through the same function.
 */

const ROOT = process.cwd();
const ALLOWLIST = "scripts/conformance/browser-hosts-allowlist.txt";

const header = (databaseOrigin: string | null) =>
  securityHeaders({ html: true, nonce: "abc123NONCE==", databaseOrigin, dev: false })[
    "Content-Security-Policy"
  ] ?? "";
const POLICY = policyOf(header(null));
const lines = (findings: HostFinding[]) => findings.map((f) => `${f.key} ${f.file}:${f.line}`);

describe("browser hosts and the security policy (INC-1378)", () => {
  it(
    "CF-HOSTS-1 every host a browser-side file names is one the policy lists for loading, or stands on an allowlist line",
    { timeout: TREE_SCAN_MS },
    () => {
      const found = hostFindings(browserFiles(ROOT), planFiles(ROOT), POLICY);
      const allowances = readAllowlist(
        ALLOWLIST,
        found.map((f) => f.key),
        { permanent: true },
      );
      expect(lines(found.filter((f) => !allowances.has(f.key)))).toEqual([]);
    },
  );

  it("CF-HOSTS-2 the three tile hosts of C1 are listed for images and fetches and need no allowlist line; the policy lists nothing else", () => {
    expect(TILE_ORIGINS).toHaveLength(3);
    for (const origin of TILE_ORIGINS) {
      expect(POLICY.get("img-src")).toContain(origin);
      expect(POLICY.get("connect-src")).toContain(origin);
    }
    const keys = readFileSync(ALLOWLIST, "utf8")
      .split("\n")
      .filter((line) => line.trim() !== "" && !line.startsWith("#"))
      .map((line) => line.split("|")[0]?.trim() ?? "");
    for (const origin of TILE_ORIGINS)
      expect(keys.filter((key) => key.endsWith(`#${origin.replace(/^https:\/\//, "")}`))).toEqual(
        [],
      );
    // the browser's own tile source (leaflet.ts) and the plan route's two ArcGIS hosts are all named
    const found = hostFindings(browserFiles(ROOT), planFiles(ROOT), POLICY);
    expect(found.filter((f) => f.key.startsWith("policy#"))).toEqual([]);
  });

  it("CF-HOSTS-3 a new tile host in a browser file is a finding; a policy host nothing names is a finding", () => {
    const leaflet = browserFiles(ROOT).find((f) => f.file.endsWith("posting/map/leaflet.ts"));
    expect(leaflet).toBeDefined();
    const planted = {
      file: "src/features/planted/new-tiles.ts",
      text: 'export const URL = "https://tiles.planted.example/{z}/{x}/{y}.png";\n// https://comment.planted.example is no code\n',
    };
    const files = [...browserFiles(ROOT), planted];
    expect(
      lines(hostFindings(files, planFiles(ROOT), POLICY).filter((f) => f.file === planted.file)),
    ).toEqual([
      "src/features/planted/new-tiles.ts#tiles.planted.example src/features/planted/new-tiles.ts:1",
    ]);
    // the same host added to the policy: allowed for the file, and now it must be listed both ways
    const withHost = policyOf(
      `img-src 'self' https://tiles.planted.example; connect-src 'self' https://tiles.planted.example`,
    );
    expect(hostFindings([planted], [], withHost)).toEqual([]);
    // a policy host nothing names
    const unnamed = policyOf(
      `img-src 'self' https://unnamed.planted.example; connect-src 'self' https://unnamed.planted.example`,
    );
    expect(lines(hostFindings([], [], unnamed))).toEqual([
      "policy#unnamed.planted.example src/server/security-headers.ts:1",
    ]);
    // a host listed for images alone (the failed tile's status is read by a fetch)
    const imagesOnly = policyOf(`img-src 'self' https://half.planted.example; connect-src 'self'`);
    const half = hostFindings(
      [
        {
          file: "src/features/planted/half.ts",
          text: 'const a = "https://half.planted.example/x";',
        },
      ],
      [],
      imagesOnly,
    );
    expect(half.map((f) => f.what)).toEqual([
      "https://half.planted.example is listed for images only",
    ]);
  });

  it("CF-HOSTS-4 comments name no host, and a literal is read by line with its trailing dots dropped", () => {
    const found = literalsOf(
      "src/planted.ts",
      '/** https://doc.planted.example */\n// http://line.planted.example\nconst a = "https://real.planted.example./x";\n',
    );
    expect(found.map((l) => `${l.origin} ${l.line}`)).toEqual(["https://real.planted.example 3"]);
  });
});
