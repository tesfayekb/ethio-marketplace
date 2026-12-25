import { errorText } from "@/lib/error-text";
import { FALLBACK_LANGUAGE } from "@/lib/locale";
import { readAllPages } from "@/lib/read-all-pages";
import type { PipelineItem } from "@/server/translation-pipeline";

/**
 * Lane CTA (DEC-978, DEC-979) — THE ONE HAND THAT READS WHAT STANDS BEFORE A "TRANSLATE AGAIN" PRESS.
 *
 * A press that translates again must know, per text, what stands now, its status, whether a person wrote
 * it and the English it belongs to, and, for the language, whether its AI approval is on and under which
 * stamps. No door answers that for a list of keys, and the two tables are closed to the browser's roles,
 * so this module reads them with the server's key, loaded as `translation-verdict.ts` loads it. The
 * translate route is its only importer (GWC-17), after the route has answered the caller's permission and
 * language scope. It reads and never writes; a failure is a typed answer for the caller's log.
 */

/** What stands for one item of the press. */
export type Standing = {
  /** The database's own English for the item; null when it knows none. */
  source: string | null;
  /** The text that stands, null when there is none. */
  value: string | null;
  status: string;
  /** Whether a person wrote the text that stands (a text a sync shipped, untouched, is not one). */
  person: boolean;
  /** The row's own change mark: another value means another write. */
  updatedAt: string | null;
};

export type ApprovalStamp = { task: string; version: number; model: string };

export type StandingAnswer = {
  /** The stamps the language's AI approval was opened under; null when it is off. */
  approval: ApprovalStamp[] | null;
  /** Whether the language is the catalogue's own second language, whose names its files write. */
  catalogueLanguage: boolean;
  /** One for each item, in the items' order. */
  items: Standing[];
};

export type StandingResult = { ok: true; value: StandingAnswer } | { ok: false; message: string };

/** Items read by one query: 25 names by 25 fields stay under the reader's 1,000 rows. */
const READ_BATCH = 25;

async function admin() {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  return supabaseAdmin;
}
type Admin = Awaited<ReturnType<typeof admin>>;

/** The stamps of a stored list, or null when it is not a list of stamps (an unreadable list opens nothing). */
function stampsOf(value: unknown): ApprovalStamp[] | null {
  if (!Array.isArray(value) || value.length === 0) return null;
  const stamps: ApprovalStamp[] = [];
  for (const raw of value) {
    if (typeof raw !== "object" || raw === null) return null;
    const { task, version, model } = raw as Record<string, unknown>;
    if (typeof task !== "string" || typeof version !== "number" || typeof model !== "string") {
      return null;
    }
    stamps.push({ task, version, model });
  }
  return stamps;
}

const NOTHING: Standing = {
  source: null,
  value: null,
  status: "untranslated",
  person: false,
  updatedAt: null,
};

/** The interface texts of one batch: the language's rows, the English rows, and who saved which. */
async function readTexts(
  client: Admin,
  lang: string,
  items: readonly PipelineItem[],
): Promise<Standing[]> {
  const keys = items.map((item) => item.key);
  const [rows, saves] = await Promise.all([
    client
      .from("ui_translations")
      .select("key, lang_code, value, status, machine, updated_at, origin")
      .in("lang_code", [lang, FALLBACK_LANGUAGE])
      .in("key", keys),
    // The history only grows, so it is read by keyset to its end.
    readAllPages<{ id: string; key: string }>(
      (after, limit) => {
        const page = client
          .from("ui_translation_revisions")
          .select("id, key")
          .eq("lang_code", lang)
          .eq("action", "save")
          .in("key", keys)
          .order("id")
          .limit(limit);
        return after === null ? page : page.gt("id", after);
      },
      (row) => row.id,
    ),
  ]);
  if (rows.error) throw new Error(rows.error.message);
  const saved = new Set(saves.map((row) => row.key));
  const english = new Map<string, string | null>();
  const own = new Map<string, (typeof rows.data)[number]>();
  for (const row of rows.data) {
    if (row.lang_code === FALLBACK_LANGUAGE) english.set(row.key, row.value);
    else own.set(row.key, row);
  }
  return keys.map((key) => {
    const row = own.get(key);
    const source = english.get(key) ?? null;
    if (row === undefined) return { ...NOTHING, source };
    return {
      source,
      value: row.value,
      status: row.status,
      // Three marks, because none is whole. A save leaves the status `edited` until an approval. The
      // first save of a key with no row writes no revision, and leaves the origin `manual` until a
      // sync. Any later save is in the history. A first save that was then approved and synced, and
      // never saved again, leaves none of the three: only a revision written with the row would.
      person:
        row.value !== null &&
        !row.machine &&
        (row.status === "edited" || row.origin === "manual" || saved.has(key)),
      updatedAt: row.updated_at,
    };
  });
}

/** The catalogue's names of one batch: the language's rows, and each name's English by the one function. */
async function readNames(
  client: Admin,
  lang: string,
  items: readonly PipelineItem[],
): Promise<Standing[]> {
  const addresses = items.map((item) => {
    if (item.entity === null) throw new Error("a name with no address");
    return item.entity;
  });
  const [rows, sources] = await Promise.all([
    client
      .from("entity_translations")
      .select("entity_type, entity_id, field, value, status, machine, updated_at")
      .eq("lang_code", lang)
      .in("entity_id", [...new Set(addresses.map((address) => address.id))])
      .in("field", [...new Set(addresses.map((address) => address.field))]),
    Promise.all(
      addresses.map((address) =>
        client.rpc("entity_source_value", {
          p_type: address.type,
          p_id: address.id,
          p_field: address.field,
        }),
      ),
    ),
  ]);
  if (rows.error) throw new Error(rows.error.message);
  const nameOf = (type: string, id: string, field: string) => `${type} ${id} ${field}`;
  const own = new Map(
    rows.data.map((row) => [nameOf(row.entity_type, row.entity_id, row.field), row]),
  );
  return addresses.map((address, index) => {
    const read = sources[index];
    if (read === undefined || read.error) {
      throw new Error(read?.error?.message ?? "a name's English was not read");
    }
    const source = typeof read.data === "string" ? read.data : null;
    const row = own.get(nameOf(address.type, address.id, address.field));
    if (row === undefined) return { ...NOTHING, source };
    return {
      source,
      value: row.value,
      status: row.status,
      person: row.value !== null && !row.machine,
      updatedAt: row.updated_at,
    };
  });
}

/** What stands for the items of one press, and the language's AI approval. */
export async function readStanding(input: {
  scope: "ui" | "entity";
  lang: string;
  items: readonly PipelineItem[];
}): Promise<StandingResult> {
  try {
    const client = await admin();
    const { scope, lang, items } = input;
    const batches: (readonly PipelineItem[])[] = [];
    for (let at = 0; at < items.length; at += READ_BATCH) {
      batches.push(items.slice(at, at + READ_BATCH));
    }
    const [language, second, ...parts] = await Promise.all([
      client
        .from("languages")
        .select("ai_approval, ai_approval_tasks")
        .eq("code", lang)
        .maybeSingle(),
      client.rpc("language_code", { p_role: "pair" }),
      ...batches.map((batch) =>
        scope === "entity" ? readNames(client, lang, batch) : readTexts(client, lang, batch),
      ),
    ]);
    if (language.error) return { ok: false, message: language.error.message };
    if (second.error) return { ok: false, message: second.error.message };
    return {
      ok: true,
      value: {
        approval:
          language.data?.ai_approval === true ? stampsOf(language.data.ai_approval_tasks) : null,
        catalogueLanguage: second.data === lang,
        items: parts.flat(),
      },
    };
  } catch (error) {
    return { ok: false, message: errorText(error) };
  }
}
