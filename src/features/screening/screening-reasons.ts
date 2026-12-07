import { ReaderError, readFailed } from "@/lib/reader-failure";
import { rpc } from "@/lib/supabase-door";

/** Stage 2 part C — the public reader's code and kind; no evidence and no seller's sentence. */
export interface ScreeningReason {
  code: string;
  kind: string;
}

export const SCREENING_REASONS_KEY = ["screening-reasons"] as const;

/** The reader's answer, or null on any mismatch; the page itself allows only rule and fixable. */
export function parseScreeningReasons(value: unknown): ScreeningReason[] | null {
  if (!Array.isArray(value)) return null;
  const rows: ScreeningReason[] = [];
  for (const row of value) {
    if (row === null || typeof row !== "object" || Array.isArray(row)) return null;
    const code = Reflect.get(row, "code");
    const kind = Reflect.get(row, "kind");
    if (typeof code !== "string" || code === "" || typeof kind !== "string" || kind === "")
      return null;
    rows.push({ code, kind });
  }
  return rows;
}

/** A failed or malformed public read throws a typed ReaderError; an empty answer stays empty. */
export async function readScreeningReasons(): Promise<ScreeningReason[]> {
  const { data, error } = await rpc("screening_reasons");
  if (error) throw readFailed(error);
  const rows = parseScreeningReasons(data);
  if (rows === null)
    throw new ReaderError({ class: "malformed", message: "screening_reasons malformed" });
  return rows;
}
