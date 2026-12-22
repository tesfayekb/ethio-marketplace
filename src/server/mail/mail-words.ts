import { overlayBundle, shapeBundle } from "@/i18n/bundle";
import { shippedCatalogues, type ShippedCatalogues } from "@/i18n/compiled-catalog";
import { ownValue } from "@/lib/own-key";
import { readFailed } from "@/lib/reader-failure";
import type { Admin } from "@/server/jobs/job-core";

/**
 * Stage 3 a2 (contract 10) — THE WORDS OF A MAIL, for each language a run meets. The renderer
 * (render.ts) is handed a plain map; this is where the job reads it, once a run for each language:
 * the compiled catalogue's layers for that language (`shippedCatalogues`, the one reader of the
 * shipped text) overlaid with the database bundle (`get_ui_bundle_parts`) by `overlayBundle`, the
 * one merge (CF-I18N-OVERLAY). Only the keys the mail reads (`mail.…`) are kept, unless the
 * caller names its own (a starter's answer, src/server/messages/starter.ts).
 *
 * The base language's words stand under every language's own, key by key — the chain the app's own
 * screens use (the compiled base, then the language's rows) — so a key a language has not been
 * given yet is said in the base language, never dropped. The base language and each language's
 * direction come from `languages` (a keyed read of one row, once a run for each).
 *
 * A read that fails throws (typed, `readFailed`): the run ends failed and logs it, the claimed rows
 * keep their lease and go back to the queue when it passes — nothing is recorded for a mail that
 * was never tried.
 */
const MAIL_KEY = /^mail\./;

export type Direction = "ltr" | "rtl";
type Words = Readonly<Record<string, string>>;
export type MailLanguage = { code: string; dir: Direction; words: Words };

export type WordsReader = {
  /** The words and direction for a language code; a code with no row is said in the base language. */
  language: (code: string) => Promise<MailLanguage>;
};

type LanguageRow = { code: string; rtl: boolean };

function keptWords(words: Words, keep: RegExp): Record<string, string> {
  const out: Record<string, string> = {};
  for (const [key, value] of Object.entries(words)) if (keep.test(key)) out[key] = value;
  return out;
}

/** One promise for a key, held for the life of the reader (a run). */
function once<V>(table: Map<string, Promise<V>>, key: string, read: () => Promise<V>): Promise<V> {
  const asked = table.get(key);
  if (asked !== undefined) return asked;
  const next = read();
  table.set(key, next);
  return next;
}

export function wordsReader(
  admin: Admin,
  shipped: () => Promise<ShippedCatalogues> = shippedCatalogues,
  keep: RegExp = MAIL_KEY,
): WordsReader & { base: () => Promise<MailLanguage> } {
  const bases = new Map<string, Promise<LanguageRow>>();
  const rows = new Map<string, Promise<LanguageRow | null>>();
  const owns = new Map<string, Promise<Words>>();

  async function baseRow(): Promise<LanguageRow> {
    const { data, error, status } = await admin
      .from("languages")
      .select("code, rtl")
      .eq("is_base", true)
      .limit(1);
    if (error) throw readFailed(error, status);
    const row = data?.[0];
    if (row === undefined) throw new Error("languages: no base language");
    return row;
  }

  async function rowOf(code: string): Promise<LanguageRow | null> {
    const { data, error, status } = await admin
      .from("languages")
      .select("code, rtl")
      .eq("code", code)
      .limit(1);
    if (error) throw readFailed(error, status);
    return data?.[0] ?? null;
  }

  /** One language's own words: the compiled layers overlaid with the database bundle. */
  async function ownWords(code: string): Promise<Words> {
    const compiled = ownValue(await shipped(), code) ?? {};
    const { data, error, status } = await admin.rpc("get_ui_bundle_parts", { p_lang: code });
    if (error) throw readFailed(error, status);
    // `{}` (a language that is not public, or no rows) is the fallback case: the compiled words stay.
    const parts = shapeBundle(data).bundle;
    const merged = parts === null ? compiled : overlayBundle({ ...compiled }, parts, compiled);
    return keptWords(merged, keep);
  }

  const language = async (code: string): Promise<MailLanguage> => {
    const base = await once(bases, "base", baseRow);
    const row = code === base.code ? base : ((await once(rows, code, () => rowOf(code))) ?? base);
    const own = await once(owns, row.code, () => ownWords(row.code));
    const underneath =
      row.code === base.code ? {} : await once(owns, base.code, () => ownWords(base.code));
    return { code: row.code, dir: row.rtl ? "rtl" : "ltr", words: { ...underneath, ...own } };
  };

  return {
    language,
    base: async () => await language((await once(bases, "base", baseRow)).code),
  };
}
