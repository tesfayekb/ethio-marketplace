import { ownValue } from "@/lib/own-key";

import {
  AI_CHUNK_SIZE,
  entityAfterOf,
  listEntityTranslations,
  listTranslations,
  type AiEntityItem,
  type AiTranslateItem,
  type EntityAfter,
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

/** Lane LTR-4 — the usage map as the bar hands it: undefined while it loads or when it failed. */
export type UsageMap = Readonly<Record<string, readonly string[]>> | undefined;

/**
 * Lane LTR-4 — the screens a key is used on, as the route takes them: the map's first names up to
 * the route's count, a name longer than its limit left out (never cut). Undefined — no `usedOn` at
 * all — for no map, a key the map lacks, or no name left.
 */
export function usedOnOf(usage: UsageMap, key: string): string[] | undefined {
  if (usage === undefined) return undefined;
  const names = ownValue(usage, key);
  if (names === undefined) return undefined;
  const kept = names
    .filter((name) => name.length <= USED_ON_NAME_CHARS_MAX)
    .slice(0, USED_ON_NAMES_MAX);
  return kept.length === 0 ? undefined : kept;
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
      if (row.sourceValue !== null && row.sourceValue !== "") {
        const usedOn = usedOnOf(usage, row.key);
        items.push({
          key: row.key,
          source: row.sourceValue,
          ...(usedOn === undefined ? {} : { usedOn }),
        });
      }
    }
    const last = page.rows[page.rows.length - 1];
    if (last === undefined || page.rows.length < AI_CHUNK_SIZE) break;
    after = last.key;
  }
  return items;
}

/** The untranslated content names of `lang` (those matching `search`), as work items. */
export async function collectEntities(lang: string, search: string): Promise<AiEntityItem[]> {
  const items: AiEntityItem[] = [];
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
      if (row.sourceValue !== null && row.sourceValue !== "") {
        items.push({
          key: `${row.entityType}:${row.entityId}`,
          source: row.sourceValue,
          type: row.entityType,
          id: row.entityId,
          field: row.field,
        });
      }
    }
    const last = page.rows[page.rows.length - 1];
    if (last === undefined || page.rows.length < AI_CHUNK_SIZE) break;
    after = entityAfterOf(last);
  }
  return items;
}
