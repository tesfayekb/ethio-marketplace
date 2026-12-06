import { UUID_RE } from "./uuid";

export type SafetyLogSearch = { ad?: string };

/** Only the ad's UUID rides in the address; this entry-safe reader carries no feature module. */
export function safetyLogSearch(search: Record<string, unknown>): SafetyLogSearch {
  const ad = search["ad"];
  return typeof ad === "string" && UUID_RE.test(ad) ? { ad } : {};
}
