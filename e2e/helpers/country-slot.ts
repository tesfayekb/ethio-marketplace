import { SCRATCH_PREFIXES } from "./scratch";

/** Every code the standard leaves to private use — the whole scratch universe. */
export function userAssignedCodes(): string[] {
  const letters = (from: string, to: string) => {
    const out: string[] = [];
    for (let code = from.charCodeAt(0); code <= to.charCodeAt(0); code += 1) {
      out.push(String.fromCharCode(code));
    }
    return out;
  };
  return [
    ...letters("M", "Z").map((second) => `Q${second}`),
    ...letters("A", "Z").map((second) => `X${second}`),
  ];
}

/** INC-817 — concurrent workers draw from disjoint, five-code slots. */
export function countrySlotCodes(parallelIndex: number): string[] {
  return userAssignedCodes().filter((_, position) => position % 8 === parallelIndex % 8);
}

/** A `countries` row of a worker's slot, as the maker reads it. */
export type SlotRow = { code: string; name_en: string; created_at: string };

/** What the maker does with its slot (INC-1586): draw a free code, reap the stale rows, or refuse. */
export type SlotPlan =
  | { act: "draw"; free: string[] }
  | { act: "reap"; codes: string[] }
  | { act: "refuse" };

/**
 * INC-1586 — THE MAKER'S PLAN: REAP BEFORE REFUSING. A code is free only when no `countries` row holds
 * it, and a market whose removal failed holds its code until the setup's three-hour sweep, so two
 * failed local runs of a test that makes two markets used up a worker's five codes. The maker
 * (`scratchCountryCode`, e2e/helpers/countries.ts) asks this pure plan what to do with its slot:
 *
 *  - a code of `pool` that no row holds and this process has not handed out: DRAW one of them
 *    (nothing is reaped while one is free). A scratch currency holds its code with no `countries`
 *    row (cursor-s5-f), so the rows alone do not say which codes are taken;
 *  - none free, and rows to reap: REAP them. A row is reaped only when it holds ALL of: a code of
 *    this worker's `pool` (another worker's slot is never touched), the scratch market's name
 *    (`SCRATCH_PREFIXES.countryName`), a creation time before `startedAt` (the running test's start:
 *    a market the test made itself is never reaped), and a code the process does not hold as `live`
 *    (a market made in an earlier hook and still in use). A date that cannot be read keeps the row;
 *  - none free, nothing to reap: REFUSE.
 *
 * The maker reaps the planned codes through the one market remover (`destroyCountry`) and asks again.
 */
export function planSlotDraw(
  pool: readonly string[],
  rows: readonly SlotRow[],
  startedAt: Date,
  live: ReadonlySet<string>,
): SlotPlan {
  const held = new Set(rows.map((row) => row.code));
  const free = pool.filter((code) => !held.has(code) && !live.has(code));
  if (free.length > 0) return { act: "draw", free };
  const cutoff = startedAt.getTime();
  const codes = rows
    .filter(
      (row) =>
        pool.includes(row.code) &&
        row.name_en.startsWith(SCRATCH_PREFIXES.countryName) &&
        Date.parse(row.created_at) < cutoff &&
        !live.has(row.code),
    )
    .map((row) => row.code);
  return codes.length > 0 ? { act: "reap", codes } : { act: "refuse" };
}
