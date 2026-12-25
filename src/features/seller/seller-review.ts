import { ReaderError, readFailed } from "@/lib/reader-failure";
import { rpc } from "@/lib/supabase-door";

/** The caller's own line as `my_seller_line()` answers it; a failed or malformed read is typed. */
async function readSellerLine(): Promise<Record<string, unknown>> {
  const { data, error } = await rpc("my_seller_line");
  if (error) throw readFailed(error);
  if (data === null || typeof data !== "object" || Array.isArray(data))
    throw new ReaderError({ class: "malformed", message: "my_seller_line: answer out of shape" });
  return data as Record<string, unknown>;
}

/**
 * N1b-2c (INC-977) — whether the signed-in owner's seller name is held for review,
 * from `my_seller_line()`'s `under_review` (M3a). Through the door (DEC-261), so a
 * public page (the owner's own ad page) carries no client on its first download.
 * A failed or malformed read throws a typed ReaderError: unknown is never "not held".
 */
export async function readSellerReview(): Promise<boolean> {
  const row = await readSellerLine();
  if (typeof row["under_review"] !== "boolean")
    throw new ReaderError({ class: "malformed", message: "my_seller_line: under_review" });
  return row["under_review"];
}

/**
 * lovable-lx2 part 1 (DEC-672) — the signed-in person's own public name, the same door's `alias`:
 * the name a public question is shown under. Null when the person has set none (a blank counts as
 * none). A failed or malformed read throws a typed ReaderError: unknown is never "no name".
 */
export async function readPublicName(): Promise<string | null> {
  const alias = (await readSellerLine())["alias"];
  if (alias === null || alias === undefined) return null;
  if (typeof alias !== "string")
    throw new ReaderError({ class: "malformed", message: "my_seller_line: alias" });
  return alias.trim() === "" ? null : alias;
}
