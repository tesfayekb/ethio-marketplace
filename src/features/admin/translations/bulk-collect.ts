import type { QueryClient } from "@tanstack/react-query";

import type { PermissionedDoor } from "@/features/permissions/use-may-call";
import { loadOnce } from "@/lib/load-once";
import { reportOnDemandFailure } from "@/lib/on-demand-failure";
import { ownValue } from "@/lib/own-key";

import {
  AI_CHUNK_SIZE,
  entityAfterOf,
  listEntityTranslations,
  listTranslations,
  type AiEntityItem,
  type AiTranslateItem,
  type EntityAfter,
  type EntityTranslationRow,
  type EntityType,
  type TranslationRow,
} from "./translations-service";

/**
 * INC-1141 — THE BULK TRANSLATE COLLECTS ITS WORK BY KEY, NEVER BY POSITION.
 *
 * Both collectors read the untranslated rows of one language page by page and
 * ask each next page for "the rows after the last key read", so a row added or
 * removed while the run collects is neither skipped nor read twice (an offset
 * moves with the list). A page shorter than the chunk is the last one. A page
 * that fails stops the collection with its own failure; the caller reports it.
 */

/**
 * Lane LTR-4 — the route's limits on `usedOn` (`TRANSLATE_USED_ON_MAX`, `TRANSLATE_USED_ON_ITEM_MAX`
 * of src/lib/schemas/translate.ts), restated so the press's path carries no schema code;
 * bulk-collect.test.ts proves they equal the route's.
 */
export const USED_ON_NAMES_MAX = 12;
export const USED_ON_NAME_CHARS_MAX = 80;
/** Lane LRT — the route's limit on an item's note (`TRANSLATE_CONTEXT_MAX`), restated the same way. */
export const NOTE_CHARS_MAX = 500;

/** Lane LTR-4 — the usage map as the bar hands it: undefined while it loads or when it failed. */
export type UsageMap = Readonly<Record<string, readonly string[]>> | undefined;

/**
 * Lane LTR-4 — the screens a key is used on, as the route takes them: the map's first names up to
 * the route's count, a name longer than its limit left out (never cut). Undefined — no `usedOn` at
 * all — for no map, a key the map lacks, or no name left.
 */
export function usedOnOf(usage: UsageMap, key: string): string[] | undefined {
  if (usage === undefined) return undefined;
  return usedOnNames(ownValue(usage, key));
}

/** The route's limits on one key's screens: the first names, a long one left out; undefined for none. */
function usedOnNames(names: readonly string[] | undefined): string[] | undefined {
  if (names === undefined) return undefined;
  const kept = names
    .filter((name) => name.length <= USED_ON_NAME_CHARS_MAX)
    .slice(0, USED_ON_NAMES_MAX);
  return kept.length === 0 ? undefined : kept;
}

/**
 * Lane LRT — THE ONE MAKER of an interface item (name-context.census.test.ts judges): the row's
 * note when it is not empty, and the screens the text is used on. The bulk run and a row's button
 * both send what it made, so neither sends a text without what is known about it.
 */
export function uiItemOf(
  row: Pick<TranslationRow, "key" | "sourceValue" | "context">,
  screens: readonly string[] | undefined,
): AiTranslateItem {
  const usedOn = usedOnNames(screens);
  return {
    key: row.key,
    source: row.sourceValue ?? "",
    ...(row.context.trim() === "" ? {} : { context: row.context }),
    ...(usedOn === undefined ? {} : { usedOn }),
  };
}

/**
 * Lane LRT — the names' context, fetched on demand: the reader (name-catalogue.ts), the builder
 * and the three features' services ride no page's first download.
 */
const NAMES = loadOnce(() => import("./name-catalogue"));

/** The role may not read a list the names in hand need: nothing was asked, nothing is sent. */
export class NameContextRefused extends Error {
  constructor() {
    super("the names' context is not readable by this role");
    this.name = "NameContextRefused";
  }
}

export type NameItemMaker = (row: EntityTranslationRow) => AiEntityItem;

export interface NameContextDeps {
  mayCall: (target: { door: PermissionedDoor }) => boolean;
  client: Pick<QueryClient, "fetchQuery">;
}

/**
 * The maker of name items for these kinds, once their context is read. Throws `NameContextRefused`
 * for a role that may not read it, and the read's own failure otherwise; a failed download of the
 * reader is reported to the shell's notice (INC-911) and thrown like a failed read.
 */
export async function nameItemMaker(
  kinds: readonly EntityType[],
  deps: NameContextDeps,
): Promise<NameItemMaker> {
  let names: Awaited<ReturnType<typeof NAMES.load>>;
  try {
    names = await NAMES.load();
  } catch (error: unknown) {
    reportOnDemandFailure("the names' context", error);
    throw error;
  }
  const answer = await names.readNameItems(kinds, { ...deps, noteMax: NOTE_CHARS_MAX });
  if (answer.kind === "refused") throw new NameContextRefused();
  return answer.make;
}

/** The untranslated strings of `lang` (those matching `search`), as work items. */
export async function collectUi(
  lang: string,
  search: string,
  usage: UsageMap = undefined,
): Promise<AiTranslateItem[]> {
  const items: AiTranslateItem[] = [];
  let after: string | undefined;
  for (;;) {
    const page = await listTranslations({
      lang,
      status: "untranslated",
      search,
      limit: AI_CHUNK_SIZE,
      offset: 0,
      ...(after === undefined ? {} : { after }),
    });
    for (const row of page.rows) {
      if (row.sourceValue !== null && row.sourceValue !== "")
        items.push(uiItemOf(row, usage === undefined ? undefined : ownValue(usage, row.key)));
    }
    const last = page.rows[page.rows.length - 1];
    if (last === undefined || page.rows.length < AI_CHUNK_SIZE) break;
    after = last.key;
  }
  return items;
}

/**
 * The untranslated content names of `lang` (those matching `search`), as work items. The rows are
 * read first; then `makerFor` is asked once for the kinds they hold (so a run of places reads the
 * places alone, and a run of nothing reads no context), and each row becomes its item.
 */
export async function collectEntities(
  lang: string,
  search: string,
  makerFor: (kinds: EntityType[]) => Promise<NameItemMaker>,
): Promise<AiEntityItem[]> {
  const rows: EntityTranslationRow[] = [];
  let after: EntityAfter | undefined;
  for (;;) {
    const page = await listEntityTranslations({
      lang,
      status: "untranslated",
      search,
      limit: AI_CHUNK_SIZE,
      offset: 0,
      ...(after === undefined ? {} : { after }),
    });
    for (const row of page.rows) {
      if (row.sourceValue !== null && row.sourceValue !== "") rows.push(row);
    }
    const last = page.rows[page.rows.length - 1];
    if (last === undefined || page.rows.length < AI_CHUNK_SIZE) break;
    after = entityAfterOf(last);
  }
  if (rows.length === 0) return [];
  const make = await makerFor([...new Set(rows.map((row) => row.entityType))]);
  return rows.map(make);
}
