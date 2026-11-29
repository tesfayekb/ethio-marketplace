import { beforeEach, describe, expect, it, vi } from "vitest";

/**
 * INC-330 — THE PRE-FILL READS ARE THE SELLER'S OWN. RLS shows every ACTIVE
 * listing to any seller (`listings_public_read`), so the "last listing" read must
 * filter by `seller_id` itself; the home read must filter `profiles.user_id`.
 * The mock records every `.eq()` the chain applies.
 */
const calls: Array<{ table: string; eq: Array<[string, unknown]> }> = [];
let sessionUser: string | null = "seller-1";
let sessionFailed = false;
let readError: { message: string; code?: string; status?: number } | null = null;

function chain(table: string, row: unknown) {
  const record = { table, eq: [] as Array<[string, unknown]> };
  calls.push(record);
  const builder: Record<string, unknown> = {};
  for (const name of ["select", "not", "order", "limit"]) builder[name] = () => builder;
  builder["eq"] = (column: string, value: unknown) => {
    record.eq.push([column, value]);
    return builder;
  };
  builder["maybeSingle"] = () =>
    Promise.resolve({ data: readError === null ? row : null, error: readError });
  return builder;
}

// Turn 34c-5 (INC-933) — the seller's id comes from the door's session read.
vi.mock("@/lib/supabase-door", () => ({
  currentSession: () =>
    Promise.resolve(
      sessionFailed
        ? { session: null, failed: true, error: new Error("Failed to fetch") }
        : { session: sessionUser === null ? null : { user: { id: sessionUser } }, failed: false },
    ),
}));

vi.mock("@/integrations/supabase/client", () => ({
  supabase: {
    from: (table: string) =>
      chain(
        table,
        table === "listings"
          ? { price_currency: "usd", created_at: "2026-09-29T00:00:00Z" }
          : table === "profiles"
            ? { home_country_code: "ET" }
            : { currency_code: "ETB" },
      ),
  },
}));

const { readSellerHome } = await import("./pricing-data");
const { ReaderError, readerFailure } = await import("@/lib/reader-failure");

/** INC-1263 — on an identity path a failed read is the typed failure; only "nothing found" is null. */
describe("a failed read on the seller's home is the typed failure (INC-1263)", () => {
  beforeEach(() => {
    calls.length = 0;
    sessionUser = "seller-1";
    sessionFailed = false;
    readError = null;
  });

  it("HSR-1 a failed session read rejects with the typed failure, never the empty home", async () => {
    sessionFailed = true;
    const thrown: unknown = await readSellerHome().then(
      () => null,
      (error: unknown) => error,
    );
    expect(thrown).toBeInstanceOf(ReaderError);
    expect(readerFailure(thrown).class).toBe("network");
    expect(calls).toEqual([]);
  });

  it("HSR-2 a failed profile read rejects with the typed failure carrying the database's code", async () => {
    readError = { message: "permission denied", code: "42501" };
    const thrown: unknown = await readSellerHome().then(
      () => null,
      (error: unknown) => error,
    );
    expect(thrown).toBeInstanceOf(ReaderError);
    expect(thrown).toMatchObject({ message: "permission denied", code: "42501" });
  });

  it("HSR-2b a signed-out seller is still the empty home, not a failure", async () => {
    sessionUser = null;
    await expect(readSellerHome()).resolves.toEqual({ countryCode: null, currencyCode: null });
  });
});
