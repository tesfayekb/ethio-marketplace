import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

import type { SupabaseClient } from "@supabase/supabase-js";

import type { Database } from "@/integrations/supabase/types";
import {
  columnsOutsideGrant,
  OWNER_READABLE_COLUMNS,
  ownListing,
} from "@/server/listings/own-listing";

/**
 * Foundations turn 3 (DEC-237) — ONE OWNERSHIP READ (OL-1, OL-2).
 * C2b ruling 3 (INC-1405) — the read names only the columns `authenticated` may select (OL-4…OL-6).
 */

function fakeClient(answer: { data: unknown; error: unknown }) {
  const chain: string[] = [];
  const builder = {
    select(columns: string) {
      chain.push(`select ${columns}`);
      return builder;
    },
    eq(column: string, value: string) {
      chain.push(`eq ${column}=${value}`);
      return builder;
    },
    async maybeSingle() {
      chain.push("maybeSingle");
      return answer;
    },
  };
  const client = {
    from(table: string) {
      chain.push(`from ${table}`);
      return builder;
    },
  } as unknown as SupabaseClient<Database>;
  return { client, chain };
}

describe("ownListing — the caller's listing", () => {
  it("OL-1 the read carries the id AND the seller condition", async () => {
    const { client, chain } = fakeClient({ data: { id: "l-1", status: "draft" }, error: null });
    const outcome = await ownListing(client, "seller-1", "l-1", "id, status");
    expect(outcome).toEqual({ row: { id: "l-1", status: "draft" } });
    expect(chain).toEqual([
      "from listings",
      "select id, status",
      "eq id=l-1",
      "eq seller_id=seller-1",
      "maybeSingle",
    ]);
  });

  it("OL-2 a read error and a missing row are distinct outcomes", async () => {
    const failed = await ownListing(
      fakeClient({ data: null, error: { message: "down" } }).client,
      "seller-1",
      "l-1",
      "id",
    );
    expect(failed).toEqual({ error: { message: "down" } });
    const missing = await ownListing(
      fakeClient({ data: null, error: null }).client,
      "seller-1",
      "l-1",
      "id",
    );
    expect(missing).toEqual({ row: null });
  });

  it("OL-4 a column outside the owner's grant throws, naming it, and no read is made", async () => {
    const { client, chain } = fakeClient({ data: { id: "l-1" }, error: null });
    await expect(
      ownListing(client, "seller-1", "l-1", "id, status, home_country_code"),
    ).rejects.toThrow('"home_country_code"');
    expect(chain).toEqual([]);
  });

  it("OL-5 a star, an alias, an embed and an empty list are outside the set as well", () => {
    expect(columnsOutsideGrant("*")).toEqual(["*"]);
    expect(columnsOutsideGrant("id, home:home_country_code")).toEqual(["home:home_country_code"]);
    expect(columnsOutsideGrant("id, listing_photos(id)")).toEqual(["listing_photos(id)"]);
    expect(columnsOutsideGrant("")).toEqual([""]);
    expect(columnsOutsideGrant("contact_pref, pin_lat, pin_lng, id")).toEqual([
      "contact_pref",
      "pin_lat",
      "pin_lng",
    ]);
    expect(OWNER_READABLE_COLUMNS.size).toBe(36);
  });

  it("OL-6 the column list of every caller of the reader is inside the set", () => {
    const callers = [
      "src/routes/api/listings/assist.ts",
      "src/routes/api/listings/background.ts",
      "src/routes/api/listings/photos.$id.ts",
      "src/routes/api/upload/photo.ts",
    ];
    for (const file of callers) {
      const text = readFileSync(file, "utf8");
      const lists = [...text.matchAll(/ownListing\([^;]*?,\s*"([^"]+)"\s*,?\s*\)/g)].map(
        (found) => found[1] ?? "",
      );
      expect(lists, `${file}: one ownListing call with a literal column list`).toHaveLength(1);
      expect(columnsOutsideGrant(lists[0] ?? ""), file).toEqual([]);
    }
  });
});
