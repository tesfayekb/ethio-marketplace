import { createHash, randomBytes } from "node:crypto";

import { describe, expect, it, vi } from "vitest";

const asked = vi.hoisted(() => vi.fn());
vi.mock("@/integrations/supabase/client.server", () => ({
  supabaseAdmin: { rpc: asked },
}));

import { DIALS } from "@/lib/dials";

import {
  CATALOG_FIND_MAX_BYTES,
  CATALOG_FIND_MAX_ROWS,
  catalogSearch,
  withinBudget,
} from "./catalog-find.server";
import { PASS_COOKIE, makePass } from "./visitor-pass";

/** The key of an address: its sha256 in hex, computed here and not by the code under test. */
const hashAddress = (text: string) => createHash("sha256").update(text).digest("hex");

const capturedRebuild = [
  {
    leaf_id: "cars",
    slug: "cars",
    path: ["Vehicles", "Cars"],
    icon: "Car",
    matches: [
      { key: "make", value: "toyota" },
      { key: "transmission", value: "automatic" },
    ],
    score: 6475,
  },
  {
    leaf_id: "fitness",
    slug: "fitness",
    path: ["Sports", "Fitness"],
    icon: "Dumbbell",
    matches: [],
    score: 3150,
  },
];

describe("catalog finder route budgets", () => {
  it("keeps a captured real-rebuild response inside the row and byte budgets", () => {
    expect(capturedRebuild).toHaveLength(2);
    expect(capturedRebuild.length).toBeLessThanOrEqual(CATALOG_FIND_MAX_ROWS);
    expect(
      new TextEncoder().encode(JSON.stringify(capturedRebuild)).byteLength,
    ).toBeLessThanOrEqual(CATALOG_FIND_MAX_BYTES);
  });

  it("trims the lowest-ranked rows until an oversized answer fits the budget", () => {
    const wide = Array.from({ length: 8 }, (_, i) => ({
      ...capturedRebuild[0]!,
      leaf_id: `leaf-${i}`,
      path: ["Vehicles", "Cars", "Passenger cars and light commercial vehicles".repeat(6)],
    }));
    const kept = withinBudget(wide);
    expect(kept.length).toBeGreaterThanOrEqual(1);
    expect(kept.length).toBeLessThan(wide.length);
    expect(new TextEncoder().encode(JSON.stringify(kept)).byteLength).toBeLessThanOrEqual(
      CATALOG_FIND_MAX_BYTES,
    );
  });

  it("counts what is read while a buyer types under a key and a limit of their own (INC-2010)", async () => {
    asked.mockResolvedValue({ data: { allowed: true, rows: [] }, error: null });
    const request = new Request("https://ethio.com/api/catalog/find", {
      headers: { "cf-connecting-ip": "192.0.2.4" },
    });
    const address = hashAddress("192.0.2.4");
    await catalogSearch(request, "car", "en");
    await catalogSearch(request, "car", "en", { typing: true, market: "KE" });
    expect(asked.mock.calls.map(([, args]) => args)).toEqual([
      expect.objectContaining({
        p_rate_key: address,
        p_rate_limit: DIALS.catalogFind.limit.fallback,
      }),
      expect.objectContaining({
        p_rate_key: hashAddress("typing:192.0.2.4"),
        p_rate_limit: DIALS.suggestAddress.limit.fallback,
        p_market: "KE",
      }),
    ]);
    // INC-2016 — the counter takes a hash and nothing else (consume_catalog_find_rate)
    for (const [, args] of asked.mock.calls)
      expect((args as { p_rate_key: string }).p_rate_key).toMatch(/^[a-f0-9]{64}$/);
    expect(asked.mock.calls[0]?.[1]).not.toHaveProperty("p_market");
  });

  it("hands the counter a hash for a visitor with a pass too, one for each read (INC-2061)", async () => {
    const secret = randomBytes(32).toString("hex");
    vi.stubEnv("VISITOR_PASS_SECRET", secret);
    asked.mockClear();
    asked.mockResolvedValue({ data: { allowed: true, rows: [] }, error: null });
    const pass = makePass(Date.now() / 1000, secret);
    const request = new Request("https://ethio.com/api/catalog/find", {
      headers: { "cf-connecting-ip": "192.0.2.4", cookie: `${PASS_COOKIE}=${pass.value}` },
    });
    await catalogSearch(request, "car", "en");
    await catalogSearch(request, "car", "en", { typing: true });
    const given = asked.mock.calls.map(([, args]) => (args as { p_rate_key: string }).p_rate_key);
    expect(given).toEqual([hashAddress(`pass:${pass.id}`), hashAddress(`typing:pass:${pass.id}`)]);
    for (const key of given) expect(key).toMatch(/^[a-f0-9]{64}$/);
    vi.unstubAllEnvs();
  });
});
