/**
 * Cursor bundle C1, fix A — EVERY RESPONSE CARRIES THE SECURITY HEADERS (SHD-1 → SHD-6). The
 * function that builds them is pure (four facts in, a header record out), so most of these tests
 * need no server; the wrapper's own tests read what it does to an answer.
 */
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";

import { afterEach, describe, expect, it, vi } from "vitest";

import { renderErrorPage } from "@/lib/error-page";
import { RAIL_INIT_SCRIPT } from "@/providers/rail-state";
import {
  ERROR_PAGE_HANDLER,
  RAIL_SCRIPT_HASH,
  TILE_ORIGINS,
  securityHeaders,
  withSecurityHeaders,
  type SecurityFacts,
} from "@/server/security-headers";

afterEach(() => vi.unstubAllEnvs());

const BUILT_HTML: SecurityFacts = {
  html: true,
  nonce: "abc123NONCE==",
  databaseOrigin: "https://project.example.test",
  dev: false,
};

const EVERY_ANSWER = [
  "Permissions-Policy",
  "Referrer-Policy",
  "Strict-Transport-Security",
  "X-Content-Type-Options",
];

function directive(policy: string, name: string): string[] {
  const found = policy.split("; ").find((part) => part.startsWith(`${name} `));
  return found === undefined ? [] : found.slice(name.length + 1).split(" ");
}

describe("the headers one answer carries (fix A)", () => {
  it("SHD-1 a built server's HTML answer carries all seven headers with the decided values; any other answer a closed policy", () => {
    const html = securityHeaders(BUILT_HTML);
    expect(Object.keys(html).sort()).toEqual(
      [...EVERY_ANSWER, "Content-Security-Policy", "X-Frame-Options"].sort(),
    );
    expect(html["X-Content-Type-Options"]).toBe("nosniff");
    expect(html["Referrer-Policy"]).toBe("strict-origin-when-cross-origin");
    expect(html["Strict-Transport-Security"]).toBe("max-age=31536000");
    expect(html["Permissions-Policy"]).toBe(
      "geolocation=(self), camera=(), microphone=(), payment=(), usb=()",
    );
    expect(html["X-Frame-Options"]).toBe("DENY");
    const policy = html["Content-Security-Policy"] ?? "";
    expect(directive(policy, "default-src")).toEqual(["'self'"]);
    // R5T (DEC-880): the robot check's frame and script come from its one origin; no other frame.
    expect(directive(policy, "frame-src")).toEqual(["https://challenges.cloudflare.com"]);
    expect(directive(policy, "script-src")).toContain("https://challenges.cloudflare.com");
    expect(directive(policy, "object-src")).toEqual(["'none'"]);
    expect(directive(policy, "frame-ancestors")).toEqual(["'none'"]);
    expect(directive(policy, "base-uri")).toEqual(["'self'"]);
    expect(directive(policy, "form-action")).toEqual(["'self'"]);
    expect(directive(policy, "connect-src")).toEqual([
      "'self'",
      "https://project.example.test",
      "wss://project.example.test",
      ...TILE_ORIGINS,
    ]);
    expect(directive(policy, "img-src")).toEqual([
      "'self'",
      "data:",
      "blob:",
      "https://project.example.test",
      ...TILE_ORIGINS,
    ]);

    const other = securityHeaders({ ...BUILT_HTML, html: false });
    expect(other["Content-Security-Policy"]).toBe("default-src 'none'; frame-ancestors 'none'");
    expect(other["X-Frame-Options"]).toBe("DENY");
    expect(Object.keys(other).sort()).toEqual(Object.keys(html).sort());
  });

  it("SHD-2 a dev server sends no policy and no framing rule; the other four headers stay", () => {
    for (const html of [true, false]) {
      const headers = securityHeaders({ ...BUILT_HTML, html, dev: true });
      expect(Object.keys(headers).sort()).toEqual(EVERY_ANSWER);
    }
  });

  it("SHD-3 the nonce and the rail script's hash stand in script-src, and the hash is the script's own", () => {
    const policy = securityHeaders(BUILT_HTML)["Content-Security-Policy"] ?? "";
    const sources = directive(policy, "script-src");
    expect(sources).toContain("'self'");
    expect(sources).toContain(`'nonce-${BUILT_HTML.nonce}'`);
    const hash = createHash("sha256").update(RAIL_INIT_SCRIPT).digest("base64");
    expect(RAIL_SCRIPT_HASH).toBe(`'sha256-${hash}'`);
    expect(sources).toContain(RAIL_SCRIPT_HASH);
    // another request's nonce is another policy; the hash stays
    const next = securityHeaders({ ...BUILT_HTML, nonce: "otherNONCE==" })[
      "Content-Security-Policy"
    ];
    expect(directive(next ?? "", "script-src")).not.toContain(`'nonce-${BUILT_HTML.nonce}'`);
    expect(directive(next ?? "", "script-src")).toContain(RAIL_SCRIPT_HASH);
    // the root error page's one inline handler is the text its hash was made from
    expect(renderErrorPage()).toContain(`onclick="${ERROR_PAGE_HANDLER}"`);
    expect(sources).toContain("'unsafe-hashes'");
  });

  it("SHD-4 the tile hosts are the three the tile route names", () => {
    const route = readFileSync("src/routes/api/map/tiles.ts", "utf8");
    const named = [...route.matchAll(/"(https:\/\/[a-z0-9.-]+)[/"]/g)].map((m) => m[1]);
    expect([...new Set(named)].sort()).toEqual([...TILE_ORIGINS].sort());
  });

  it("SHD-5 the database's origin comes from the env reader (a port and a local address too); none configured names none", async () => {
    vi.stubEnv("VITE_SUPABASE_URL", "http://127.0.0.1:54321/");
    vi.stubEnv("VITE_SUPABASE_PUBLISHABLE_KEY", "publishable-test-value");
    vi.stubEnv("DEV", false);
    const scope = { id: "request-one", nonce: "nonce-one", after: null };
    const page = () =>
      new Response("<p>x</p>", { headers: { "content-type": "text/html; charset=utf-8" } });
    const local = withSecurityHeaders(page(), scope).headers.get("content-security-policy") ?? "";
    expect(directive(local, "connect-src")).toEqual([
      "'self'",
      "http://127.0.0.1:54321",
      "ws://127.0.0.1:54321",
      ...TILE_ORIGINS,
    ]);
    expect(directive(local, "img-src")).toContain("http://127.0.0.1:54321");

    vi.stubEnv("VITE_SUPABASE_URL", "");
    vi.stubEnv("SUPABASE_URL", "");
    const none = withSecurityHeaders(page(), scope).headers.get("content-security-policy") ?? "";
    expect(directive(none, "connect-src")).toEqual(["'self'", ...TILE_ORIGINS]);
  });

  it("SHD-6 no policy has a wildcard source, 'unsafe-eval' or an 'unsafe-inline' script source; a bodiless answer stays bodiless, a stream is passed on unread, an upgrade untouched", async () => {
    for (const facts of [
      BUILT_HTML,
      { ...BUILT_HTML, html: false },
      { ...BUILT_HTML, databaseOrigin: null },
    ]) {
      const policy = securityHeaders(facts)["Content-Security-Policy"] ?? "";
      expect(policy).not.toMatch(/(^|[\s;])\*(?=[\s;]|$)/);
      expect(policy).not.toContain("'unsafe-eval'");
      // ruling 1 (DEC-521): the script sources never hold 'unsafe-inline' (style-src does, by design)
      expect(directive(policy, "script-src")).not.toContain("'unsafe-inline'");
    }

    vi.stubEnv("DEV", false);
    const scope = { id: "request-one", nonce: "nonce-one", after: null };
    for (const status of [204, 205, 304]) {
      const out = withSecurityHeaders(new Response(null, { status }), scope);
      expect(out.status).toBe(status);
      expect(out.body).toBeNull();
      expect(out.headers.get("x-request-id")).toBe("request-one");
      expect(out.headers.get("x-content-type-options")).toBe("nosniff");
    }

    const pull = vi.fn((controller: ReadableStreamDefaultController<Uint8Array>) => {
      controller.enqueue(new TextEncoder().encode("streamed"));
      controller.close();
    });
    const streamed = withSecurityHeaders(
      new Response(new ReadableStream<Uint8Array>({ pull }, { highWaterMark: 0 }), {
        headers: { "content-type": "text/html; charset=utf-8" },
      }),
      scope,
    );
    expect(pull).not.toHaveBeenCalled();
    expect(await streamed.text()).toBe("streamed");

    const upgrade = new Response(null);
    Object.defineProperty(upgrade, "status", { value: 101 });
    expect(withSecurityHeaders(upgrade, scope)).toBe(upgrade);
  });
});
