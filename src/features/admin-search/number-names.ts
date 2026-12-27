import type { MessageKey } from "@/i18n";
import { ownValue } from "@/lib/own-key";

/**
 * L5B2 (Stage 5) — each number of `search_settings` in plain words. A number whose row arrives
 * before its words shows the row's own note, so none is ever nameless; number-names.census.test.ts
 * reads the keys the migrations insert and fails on one this map does not hold.
 */
export const NUMBER_NAME_KEY: Readonly<Partial<Record<string, MessageKey>>> = {
  fuzzy_min: "admin.search.number.fuzzy_min",
  fuzzy_sure: "admin.search.number.fuzzy_sure",
  fuzzy_candidates: "admin.search.number.fuzzy_candidates",
  many_matches: "admin.search.number.many_matches",
  weight_title: "admin.search.number.weight_title",
  weight_catalogue: "admin.search.number.weight_catalogue",
  weight_description: "admin.search.number.weight_description",
  count_most: "admin.search.number.count_most",
  saved_ads_max: "admin.search.number.saved_ads_max",
  saved_searches_max: "admin.search.number.saved_searches_max",
  saved_alerts_max: "admin.search.number.saved_alerts_max",
  saved_rest_days: "admin.search.number.saved_rest_days",
  saved_news_hour: "admin.search.number.saved_news_hour",
};

export function numberName(
  row: { key: string; note: string },
  t: (key: MessageKey) => string,
): string {
  const words = ownValue(NUMBER_NAME_KEY, row.key);
  return words === undefined ? row.note : t(words);
}
