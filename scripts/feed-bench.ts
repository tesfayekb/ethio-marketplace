/**
 * Bundle 10 E3c — THE FEED ENGINE'S SPEED JUDGE (D101 §5, DEC-166).
 *
 * Seeds 100,500 scratch active listings on ethio-staging in a scratch market of
 * its own (scripts/feed-bench-market.ts, INC-1169), times six page shapes
 * inside the database through public.feed_bench (service role only), removes
 * everything, and writes docs/tracking/feed-bench-status.md.
 * Exit 0 on a pass, 1 otherwise. Refuses any project but ethio-staging.
 * Numbers, shape names and the scratch market's code only reach the log: never
 * a row, an id, a slug or an e-mail address.
 */

import { randomBytes } from "node:crypto";
import { writeFileSync, mkdirSync } from "node:fs";
import { dirname } from "node:path";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";

import { chunkByLength } from "../e2e/helpers/chunk-by-length";
import { removeScratchMarketRows } from "../e2e/helpers/scratch-market-rows";
import {
  BENCH_PREFIX,
  BENCH_RATES,
  PICK_UNANSWERED,
  SELLERS,
  SELLER_BATCH,
  benchCountryCodes,
  benchCountryName,
  benchRowFacts,
  benchSellerEmail,
  createBenchFacts,
  createMarket,
  deleteCountries,
  freeScratchCode,
  isBenchSellerEmail,
  must,
  removeBenchFacts,
  runSellerStart,
  seedPlan,
  type BenchFacts,
} from "./feed-bench-market";
import { proveKeys, type AskKey } from "./e2e-migration-preflight";
import { describeRuns, gateEnv, waitForQuiet, yieldWatcher, YieldError } from "./staging-gate";
import { errorText } from "../src/lib/error-text";

export const TARGET_P95_MS = 50;
export const TARGET_BYTES = 30720;
export const RUNS = 33;
export const WARMUP = 3;
export const LISTINGS = 100000;
export const HOT = 500;
export const BATCH = 250;
export const STAGING_REF = "jatpuhfdjfzctjipklmk";
/** DEC-168 — the longest the bench waits for a quiet staging before it skips. */
export const GATE_WAIT_MINUTES = 40;
/**
 * DEC-412, INC-1230 — the run's own allowance beside the gate's whole wait: half as much again of
 * run 51838505771 (2026-12-25) without its gate wait. An ad now writes its answers and its words, so
 * the seed took 2,212 s, the cleanup 273 s and the other steps 17 s; the whole measure is counted as
 * 90 s (2,592 s) → 64.8 min. The job's `timeout-minutes` is GATE_WAIT_MINUTES + this (CF-CID-11), so
 * only a hang meets the limit.
 */
export const RUN_ALLOWANCE_MINUTES = 65;

const STATUS_PATH = "docs/tracking/feed-bench-status.md";

export interface ShapeResult {
  name: string;
  runs: number;
  p50: number;
  p95: number;
  max: number;
  cards: number;
}

export function nearestRank(ms: number[], q: number): number {
  if (ms.length === 0) throw new Error("nearestRank: empty list");
  const sorted = [...ms].sort((a, b) => a - b);
  const index = Math.max(0, Math.ceil(q * sorted.length) - 1);
  return sorted[index] as number;
}

/** The slowest batch of ads that landed. */
export interface SlowestBatch {
  ads: number;
  ms: number;
}

/** The smallest batch the seed cuts to before a time limit is a failure. */
export const SMALLEST_BATCH = 25;

/**
 * INC-2002 — a batch that meets the database's time limit landed nothing: it is cut in two and goes on, and the slowest batch
 * that landed is kept. A dearer insert is then read in the status file and never met as a failed run. The answer is the
 * size the next batch starts with, so a database that is slow today is not waited for again at every batch.
 */
export async function insertHalving<T>(
  rows: readonly T[],
  insert: (part: readonly T[]) => Promise<string | null>,
  landed: (batch: SlowestBatch) => void,
  pauseMs = 5000,
): Promise<number> {
  const parts = [rows];
  let size: number = BATCH;
  for (let part = parts.shift(); part !== undefined; part = parts.shift()) {
    const from = Date.now();
    const error = await insert(part);
    if (error === null) {
      landed({ ads: part.length, ms: Date.now() - from });
      continue;
    }
    if (!isStatementTimeout(error) || part.length <= SMALLEST_BATCH)
      throw new Error(`insert listings: ${error}`);
    await new Promise((resolve) => setTimeout(resolve, pauseMs));
    size = Math.ceil(part.length / 2);
    parts.unshift(part.slice(0, size), part.slice(size));
  }
  return size;
}

export function isStatementTimeout(message: string): boolean {
  return message.includes("statement timeout");
}

/** What the database allows one request of the service role on ethio-staging, in milliseconds (S1529). */
export const STATEMENT_TIMEOUT_MS = 8000;

export function summarise(ms: number[]): { runs: number; p50: number; p95: number; max: number } {
  return {
    runs: ms.length,
    p50: nearestRank(ms, 0.5),
    p95: nearestRank(ms, 0.95),
    max: nearestRank(ms, 1),
  };
}

/** The six page shapes the bench times, in the order it times them; the measure step reads this list. */
export const SHAPE_NAMES = [
  "all, everywhere",
  "top, country",
  "leaf, city",
  "top, city, widening",
  "page 50 by cursor",
  "guest host, country",
] as const;
export type ShapeName = (typeof SHAPE_NAMES)[number];

/**
 * Cursor stage 5 (C5A, contract 10; ruling 4, S1528) — the find engine's shapes, each a `find_page` page
 * but the last, a `find_count`, timed inside the database by `find_bench` as `feed_bench` times
 * `feed_page`. The bars are the approved plan's measures table, at the 95th percentile: browse with
 * filters and sort 100 ms, the count for "Show N listings" 150 ms.
 */
export const FIND_PAGE_TARGET_P95_MS = 100;
export const FIND_COUNT_TARGET_P95_MS = 150;
/** C5B — the plan's row "Search": the page of a search, best order or another, with a filter or none. */
export const FIND_SEARCH_TARGET_P95_MS = 150;
/** A find shape's bar: the count's, a search's, or a page's. */
export const findBarOf = (name: string): number => {
  if (name === "count") return FIND_COUNT_TARGET_P95_MS;
  return name.startsWith("search") ? FIND_SEARCH_TARGET_P95_MS : FIND_PAGE_TARGET_P95_MS;
};
export const FIND_SHAPE_NAMES = [
  "one list filter",
  "three filters",
  "number range",
  "price range, across currencies",
  "price range, every currency",
  "sort best",
  "sort new",
  "sort price low",
  "sort price high",
  "search, a rare word",
  "search, a word of thousands",
  "search, a word every ad holds",
  "search with a filter",
  "search, newest",
  "no match",
  "count",
] as const;
export type FindShapeName = (typeof FIND_SHAPE_NAMES)[number];

/**
 * Stage 5, lane C5B (contract 6) — the words the search shapes ask for, as the seeded titles hold them:
 * one ad in 500, one in 25, and every ad ("bench" is of the bench's own prefix).
 */
export const BENCH_WORDS = { rare: "benchrare", some: "benchsome", every: "bench" } as const;
export const benchWordsOf = (g: number): string =>
  `${g % 500 === 0 ? ` ${BENCH_WORDS.rare}` : ""}${g % 25 === 0 ? ` ${BENCH_WORDS.some}` : ""}`;

/** INC-1917 — a shape that met its bar with less than a tenth to spare, so noise could red the next run. */
export const nearItsBar = (shape: ShapeResult): boolean =>
  shape.p95 <= findBarOf(shape.name) && shape.p95 > findBarOf(shape.name) * 0.9;

/** The find shapes' misses, one line each; empty when every shape met its bar and answered. */
export function findVerdict(shapes: ShapeResult[]): string[] {
  const lines: string[] = FIND_SHAPE_NAMES.filter(
    (name) => !shapes.some((s) => s.name === name),
  ).map((name) => `NOT MEASURED: "${name}"`);
  for (const s of shapes) {
    const bar = findBarOf(s.name);
    if (s.p95 > bar) {
      lines.push(`MISS: "${s.name}" p95 ${s.p95.toFixed(2)} ms > ${bar} ms`);
    }
    // a cut shape answered nothing to judge: its miss is the line above
    const cut = s.p95 >= STATEMENT_TIMEOUT_MS;
    const wrong = s.name === "no match" ? s.cards !== 0 : s.cards < 1;
    if (wrong && !cut) lines.push(`MISS: "${s.name}" answered ${s.cards}`);
  }
  return lines;
}

/** INC-1228 — the shapes of SHAPE_NAMES a run did not measure. */
function unmeasured(shapes: ShapeResult[]): string[] {
  return SHAPE_NAMES.filter((name) => !shapes.some((s) => s.name === name));
}

/**
 * INC-1228 — PASS only when every shape of SHAPE_NAMES and the page size were measured and met their
 * targets; each value not measured gets its own line, and an unmeasured page size is null, never 0.
 */
export function verdict(
  shapes: ShapeResult[],
  bytes: number | null,
  leftovers: number,
): { pass: boolean; lines: string[] } {
  const lines: string[] = unmeasured(shapes).map((name) => `NOT MEASURED: "${name}"`);
  if (bytes === null) lines.push("NOT MEASURED: page size");
  for (const s of shapes) {
    if (s.p95 > TARGET_P95_MS) {
      lines.push(`MISS: "${s.name}" p95 ${s.p95.toFixed(2)} ms > ${TARGET_P95_MS} ms`);
    }
    if (s.cards < 20) lines.push(`MISS: "${s.name}" returned ${s.cards} cards (< 20)`);
  }
  if (bytes !== null && bytes > TARGET_BYTES)
    lines.push(`MISS: page size ${bytes} bytes > ${TARGET_BYTES} bytes`);
  if (leftovers > 0) lines.push(`MISS: ${leftovers} scratch rows left after cleanup`);
  const pass = lines.length === 0;
  if (pass) lines.push("PASS: every target met");
  return { pass, lines };
}

export interface StatusInput {
  runUrl: string;
  runSha: string;
  timestamp: string;
  outcome: "PASS" | "MISS" | "FAILED" | "SKIPPED" | "YIELDED";
  error?: string;
  seeded: number;
  seedSeconds: number;
  /** INC-1181 — the seed's two costs apart: the sellers' creation and the listings' insert. */
  sellerSeconds: number;
  insertSeconds: number;
  /** INC-2002 — the slowest batch of ads that landed: what one insert costs, beside the database's own limit. */
  slowest?: SlowestBatch;
  cleanupSeconds: number;
  leftovers: number;
  /** The scratch market (INC-1169): its sellers, its code and its free number. */
  sellers: number;
  market: string;
  free: number;
  shapes: ShapeResult[];
  /** The first shape's page size; null when it was not measured (INC-1228). */
  bytes: number | null;
  /** The find shapes timed (C5A); absent on a run that never reached the measure. */
  find?: ShapeResult[];
}

const slowestWords = (slowest: SlowestBatch | undefined) =>
  slowest ? `; slowest batch ${(slowest.ms / 1000).toFixed(1)} s for ${slowest.ads} ads` : "";

function findSection(shapes: ShapeResult[]): string[] {
  return [
    "",
    "| Find shape | Runs | p50 ms | p95 ms | Max ms | Answered | Bar ms |",
    "| --- | --- | --- | --- | --- | --- | --- |",
    ...shapes.map(
      (s) =>
        `| ${s.name} | ${s.runs} | ${s.p50.toFixed(2)} | ${s.p95.toFixed(2)} | ${s.max.toFixed(2)} | ${s.cards} | ${findBarOf(s.name)} |`,
    ),
    "",
    ...FIND_SHAPE_NAMES.filter((name) => !shapes.some((s) => s.name === name)).map(
      (name) => `- Not measured: "${name}"`,
    ),
    ...shapes
      .filter(nearItsBar)
      .map(
        (s) =>
          `- Near its bar: "${s.name}" p95 ${s.p95.toFixed(2)} ms of ${findBarOf(s.name)} ms (INC-1917)`,
      ),
    "- The find shapes are timed inside the database by find_bench, as feed_bench times feed_page.",
  ];
}

export function renderStatus(input: StatusInput): string {
  const firstLine = (input.error ?? "").split("\n")[0]?.slice(0, 200) ?? "";
  const shown =
    input.outcome === "PASS" || input.outcome === "MISS"
      ? input.outcome
      : `${input.outcome} (${firstLine})`;
  const rows = input.shapes.map(
    (s) =>
      `| ${s.name} | ${s.runs} | ${s.p50.toFixed(2)} | ${s.p95.toFixed(2)} | ${s.max.toFixed(2)} | ${s.cards} |`,
  );
  return [
    "# Feed bench (auto-generated — do not edit by hand)",
    "",
    `- Run: ${input.runUrl}`,
    `- Commit: ${input.runSha}`,
    `- Timestamp (UTC): ${input.timestamp}`,
    `- Verdict: ${shown}`,
    `- Listings seeded: ${input.seeded} · seed ${input.seedSeconds.toFixed(1)} s (sellers ${input.sellerSeconds.toFixed(1)} s, listings ${input.insertSeconds.toFixed(1)} s${slowestWords(input.slowest)}) · cleanup ${input.cleanupSeconds.toFixed(1)} s · leftovers ${input.leftovers} · sellers ${input.sellers} · market ${input.market} free ${input.free}`,
    "",
    "| Shape | Runs | p50 ms | p95 ms | Max ms | Cards |",
    "| --- | --- | --- | --- | --- | --- |",
    ...rows,
    "",
    ...unmeasured(input.shapes).map((name) => `- Not measured: "${name}"`),
    `- Page size (all categories, everywhere): ${input.bytes === null ? "not measured" : `${input.bytes} bytes`} (target ≤ 30720)`,
    "- Targets (D101 §5, DEC-166): p95 ≤ 50 ms per shape; one page ≤ 30,720 bytes.",
    "- Not measured here: the cached first page's time to first byte (≤ 100 ms) needs the published site; the first page on slow 3G (≤ 1.5 s) needs a browser.",
    ...(input.find === undefined ? [] : findSection(input.find)),
    "",
  ].join("\n");
}

// ---------------------------------------------------------------- runtime

export type Db = SupabaseClient;

function randomLetters(n: number): string {
  const a = "abcdefghijklmnopqrstuvwxyz";
  let s = "";
  for (let i = 0; i < n; i++) s += a[Math.floor(Math.random() * a.length)];
  return s;
}

/**
 * INC-529 — the scratch seller's password comes from the system's secure
 * generator, as every E2E account's does (e2e/helpers/users.ts :60).
 */
function randomPassword(): string {
  return `Pw-${randomBytes(18).toString("base64url")}`;
}

/**
 * P-2 (c) c2a (DEC-351 §8) — the bench's level mix, from a feed answer's `levels` dictionary (the
 * enabled level rows: key, sort, is_baseline), never a level by name: one ad in a hundred takes
 * the highest level, one in twenty-five the next (the highest again when it is alone), the rest
 * the baseline. A dictionary without a baseline row, or a malformed one, is refused.
 */
export function levelMix(levels: unknown): (g: number) => string {
  const { rows, baseline } = levelRows(levels);
  const above = rows.filter((row) => !row.isBaseline).sort((a, b) => b.sort - a.sort);
  const top = above[0]?.key ?? baseline;
  const next = above[1]?.key ?? top;
  return (g) => (g % 100 === 0 ? top : g % 25 === 0 ? next : baseline);
}

/** The baseline level's key in a feed answer's `levels` dictionary (the free-slot law counts it). */
export function baselineLevel(levels: unknown): string {
  return levelRows(levels).baseline;
}

function levelRows(levels: unknown): {
  rows: { key: string; sort: number; isBaseline: boolean }[];
  baseline: string;
} {
  if (!Array.isArray(levels)) throw new Error("feed_page: no levels dictionary");
  const rows = levels.map((row: unknown) => {
    if (row === null || typeof row !== "object")
      throw new Error("feed_page: a malformed level row");
    const key: unknown = Reflect.get(row, "key");
    const sort: unknown = Reflect.get(row, "sort");
    const is_baseline: unknown = Reflect.get(row, "is_baseline");
    if (typeof key !== "string" || typeof sort !== "number" || typeof is_baseline !== "boolean") {
      throw new Error("feed_page: a malformed level row");
    }
    return { key, sort, isBaseline: is_baseline };
  });
  const baseline = rows.find((row) => row.isBaseline);
  if (baseline === undefined) throw new Error("feed_page: no baseline level");
  return { rows, baseline: baseline.key };
}

/** Row `g`'s level: the mix over the seed's rows, the baseline for the hot rows after them. */
export function benchTier(
  mix: (g: number) => string,
  g: number,
  listings: number = LISTINGS,
): string {
  return g <= listings ? mix(g) : mix(1);
}

async function deleteListingsLike(db: Db, prefix: string): Promise<void> {
  for (;;) {
    const query = db.from("listings").select("id").like("title", `${prefix}%`);
    const rows = must(await query.limit(1000), "read scratch listings") as { id: string }[];
    if (rows.length === 0) return;
    const ids = rows.map((r) => r.id);
    for (const part of chunkByLength(ids)) {
      must(await db.from("listings").delete().in("id", part), "delete scratch listings");
    }
  }
}

async function deleteCategoriesLike(db: Db, prefix: string): Promise<void> {
  const cats = must(
    await db.from("categories").select("id").like("slug", `${prefix}%`),
    "read scratch categories",
  ) as { id: string }[];
  const ids = cats.map((c) => c.id);
  for (const part of chunkByLength(ids)) {
    must(
      await db.from("category_tree_pointers").delete().in("child_id", part),
      "delete pointers (child)",
    );
    must(
      await db.from("category_tree_pointers").delete().in("parent_id", part),
      "delete pointers (parent)",
    );
  }
  for (const part of chunkByLength(ids)) {
    must(await db.from("categories").delete().in("id", part), "delete categories");
  }
}

async function deleteLocationsLike(db: Db, prefix: string): Promise<void> {
  for (const level of ["city", "region"]) {
    must(
      await db.from("locations").delete().eq("level", level).like("slug", `${prefix}%`),
      `delete scratch ${level}s`,
    );
  }
}

/** The bench sellers (scripts/feed-bench-market.ts) whose address starts with `start`. */
async function benchSellerIds(db: Db, start: string): Promise<string[]> {
  const ids: string[] = [];
  for (let page = 1; ; page++) {
    if (page > 500) throw new Error("list users: more than 500 pages");
    const res = await db.auth.admin.listUsers({ page, perPage: 200 });
    if (res.error) throw new Error(`list users: ${res.error.message}`);
    const users = res.data.users;
    for (const user of users) {
      if (isBenchSellerEmail(user.email) && user.email?.startsWith(start)) ids.push(user.id);
    }
    if (users.length < 200) return ids;
  }
}

/** The run's sellers, SELLER_BATCH at a time; `created` holds each id as it lands. */
async function createSellers(db: Db, run: string, count: number, created: string[]): Promise<void> {
  for (let first = 1; first <= count; first += SELLER_BATCH) {
    const indexes = Array.from(
      { length: Math.min(SELLER_BATCH, count - first + 1) },
      (_, k) => first + k,
    );
    const answers = await Promise.all(
      indexes.map((i) =>
        db.auth.admin.createUser({
          email: benchSellerEmail(run, i),
          password: randomPassword(),
          email_confirm: true,
        }),
      ),
    );
    for (const answer of answers) if (answer.data.user) created.push(answer.data.user.id);
    const refused = answers.find((answer) => answer.error !== null || answer.data.user === null);
    if (refused) throw new Error(`create seller: ${refused.error?.message ?? "no user"}`);
  }
}

async function deleteSellers(db: Db, ids: string[]): Promise<void> {
  for (let first = 0; first < ids.length; first += SELLER_BATCH) {
    const answers = await Promise.all(
      ids.slice(first, first + SELLER_BATCH).map((id) => db.auth.admin.deleteUser(id)),
    );
    const refused = answers.find((answer) => answer.error !== null);
    if (refused?.error) throw new Error(`delete seller: ${refused.error.message}`);
  }
}

/**
 * Every bench row under `prefix` (INC-1174; ruling 1 §2.2's order): the listings, the categories,
 * the sellers (`run`'s own, or with no run every bench seller under both prefixes), the slug-named
 * cities and regions, each market's rows by the one remover (`removeScratchMarketRows`: its settings,
 * places and anchor, ads, texts, screening rows; INC-1475), the countries. The pre-clean passes the
 * bench's prefix; a run's cleanup passes its own.
 */
export async function removeBench(db: Db, prefix: string, run?: string): Promise<void> {
  await deleteListingsLike(db, prefix);
  await deleteCategoriesLike(db, prefix);
  // after the categories (their links) and the listings (their prices)
  await removeBenchFacts(db, prefix);
  await deleteSellers(db, await benchSellerIds(db, run === undefined ? "" : runSellerStart(run)));
  const codes = await benchCountryCodes(db, prefix);
  await deleteLocationsLike(db, prefix);
  // The one remover takes every row that holds a market (its settings, places, ads, texts, screening
  // rows); the bench's codes are of the user-assigned pool, which its guard admits (INC-1475).
  for (const code of codes) await removeScratchMarketRows(db, code);
  await deleteCountries(db, codes);
}

/** Bench sellers and countries left under `prefix` (a country's market row and places count with it). */
export async function countSellersAndMarkets(
  db: Db,
  prefix: string,
  run?: string,
): Promise<number> {
  const sellers = await benchSellerIds(db, run === undefined ? "" : runSellerStart(run));
  return sellers.length + (await benchCountryCodes(db, prefix)).length;
}

export async function countLeftovers(db: Db, prefix: string): Promise<number> {
  let total = 0;
  for (const [table, column] of [
    ["listings", "title"],
    ["categories", "slug"],
    ["locations", "slug"],
  ] as const) {
    const res = await db
      .from(table)
      .select("*", { count: "exact", head: true })
      .like(column, `${prefix}%`);
    if (res.error) throw new Error(`count ${table}: ${res.error.message}`);
    total += res.count ?? 0;
  }
  return total;
}

export async function insertCategory(db: Db, slug: string, allow: boolean): Promise<string> {
  const row = must(
    await db
      .from("categories")
      .insert({
        slug,
        name_en: slug,
        is_active: true,
        is_catchall: false,
        display_order: 9200,
        allow_listings: allow,
      })
      .select("id")
      .single(),
    "insert category",
  ) as { id: string };
  return row.id;
}

async function insertPointer(
  db: Db,
  parent: string | null,
  child: string,
  primary: boolean,
): Promise<void> {
  must(
    await db
      .from("category_tree_pointers")
      .insert({ parent_id: parent, child_id: child, is_primary: primary }),
    "insert pointer",
  );
}

async function insertPlace(
  db: Db,
  slug: string,
  level: "region" | "city",
  parent: string,
  regionId: string | null,
  countryCode: string,
): Promise<string> {
  const row = must(
    await db
      .from("locations")
      .insert({
        slug,
        name_en: slug,
        level,
        parent_id: parent,
        region_id: regionId,
        country_code: countryCode,
        is_active: true,
        source: "admin",
        ...(level === "city" ? { center_lat: 9.03, center_lng: 38.74 } : {}),
      })
      .select("id")
      .single(),
    `insert ${level}`,
  ) as { id: string };
  return row.id;
}

interface BenchAnswer {
  ms: number[];
  bytes: number;
  cards: number;
}

/**
 * INC-1519 — THE BENCH'S SCALE. The seed and the measure below are the one path the weekly bench and
 * the proof of its database path (FBP-1, e2e/feed-bench-path.spec.ts) both run; they differ only in
 * these three numbers and in how many shapes they time. The weekly run is FULL_SCALE.
 */
export interface Scale {
  /** Rows spread over the level mix (the seed). */
  listings: number;
  /** Extra baseline rows on the hot leaf and city, after the seed. */
  hot: number;
  /** Scratch sellers the rows spread over. */
  sellers: number;
}

export const FULL_SCALE: Scale = { listings: LISTINGS, hot: HOT, sellers: SELLERS };

/** What a seed has done so far: the status of a run that fails part-way still names it. */
export interface Progress {
  seeded: number;
  seedSeconds: number;
  sellerSeconds: number;
  insertSeconds: number;
  slowest?: SlowestBatch;
  seedStart: number;
  insertStart: number;
  market: string;
  free: number;
  sellerIds: string[];
}

export function newProgress(): Progress {
  return {
    seeded: 0,
    seedSeconds: 0,
    sellerSeconds: 0,
    insertSeconds: 0,
    seedStart: 0,
    insertStart: 0,
    market: "none",
    free: 0,
    sellerIds: [],
  };
}

/** The seeded tree, places and market the measure reads. */
export interface Seeded {
  anchor: string;
  tops: string[];
  leaves: string[];
  cities: string[];
  emptyCity: string;
  /** The scratch properties and currencies every row answers and is priced in. */
  facts: BenchFacts;
}

/**
 * The seed: the plan, the scratch market, its sellers, the category tree, the places and the
 * rows. `prefix` names every row; `checkGate` is the staging gate's yield (a no-op off CI);
 * `pickCode` chooses the scratch country (the first free code of the pool, for the one weekly run;
 * a proof that runs beside others passes its slot's own).
 */
export async function seedBench(
  db: Db,
  run: string,
  prefix: string,
  scale: Scale,
  progress: Progress,
  checkGate: () => Promise<void>,
  pickCode: (db: Db) => Promise<string> = freeScratchCode,
): Promise<Seeded> {
  const P = prefix;
  progress.seedStart = Date.now();
  const levels = (
    must(
      await db.rpc("feed_page", {
        p_category_id: null,
        p_location_id: null,
        p_after: null,
        p_size: 1,
      }),
      "the level dictionary",
    ) as { levels?: unknown }
  ).levels;
  const mix = levelMix(levels);
  const tierOf = (g: number) => benchTier(mix, g, scale.listings);
  const seeding = seedPlan(
    scale.listings + scale.hot,
    scale.sellers,
    tierOf,
    baselineLevel(levels),
  );
  progress.free = seeding.free;
  progress.market = await pickCode(db);
  const market = progress.market;
  const anchor = await createMarket(db, market, benchCountryName(P), progress.free);
  const sellersStart = Date.now();
  try {
    await createSellers(db, run, scale.sellers, progress.sellerIds);
  } finally {
    progress.sellerSeconds = (Date.now() - sellersStart) / 1000;
  }
  const sellerOf = (g: number): string => {
    const id = progress.sellerIds[seeding.sellerOf(g)];
    if (id === undefined) throw new Error(`no seller for row ${g}`);
    return id;
  };

  const tops: string[] = [];
  const seconds: string[][] = [];
  for (let i = 1; i <= 15; i++) {
    const t = await insertCategory(db, `${P}-t${i}`, false);
    await insertPointer(db, null, t, true);
    tops.push(t);
    const row: string[] = [];
    for (let j = 1; j <= 10; j++) {
      const folder = i === 1 && j <= 3;
      const s = await insertCategory(db, `${P}-s${i}-${j}`, !folder);
      await insertPointer(db, t, s, true);
      row.push(s);
    }
    seconds.push(row);
  }
  const thirds: string[] = [];
  for (let j = 1; j <= 3; j++) {
    for (let k = 1; k <= 3; k++) {
      const x = await insertCategory(db, `${P}-x${j}-${k}`, true);
      await insertPointer(db, seconds[0]![j - 1]!, x, true);
      thirds.push(x);
    }
  }
  for (let j = 0; j < 4; j++) await insertPointer(db, tops[2]!, seconds[1]![j]!, false);
  const leaves: string[] = [];
  seconds.forEach((row, i) =>
    row.forEach((s, j) => {
      if (!(i === 0 && j < 3)) leaves.push(s);
    }),
  );
  leaves.push(...thirds);
  if (leaves.length !== 156) throw new Error(`leaves: ${leaves.length}, expected 156`);

  const cities: string[] = [];
  let emptyCity = "";
  for (let i = 1; i <= 10; i++) {
    const r = await insertPlace(db, `${P}-r${i}`, "region", anchor, null, market);
    for (let j = 1; j <= 10; j++) {
      cities.push(await insertPlace(db, `${P}-c${i}-${j}`, "city", r, r, market));
    }
    if (i === 1) emptyCity = await insertPlace(db, `${P}-cempty`, "city", r, r, market);
  }

  const facts = await createBenchFacts(db, P, market, tops);
  const now = Date.now();
  const row = (g: number, cat: string, loc: string, minutesAgo: number) => ({
    ...benchRowFacts(facts, g),
    seller_id: sellerOf(g),
    category_id: cat,
    location_id: loc,
    tier: tierOf(g),
    published_at: new Date(now - minutesAgo * 60000).toISOString(),
    title: `${P}-${g}${benchWordsOf(g)}`,
    description: "e2e bench listing",
    status: "active",
    home_country_code: market,
  });
  let batch: ReturnType<typeof row>[] = [];
  let size = BATCH;
  const flush = async () => {
    if (batch.length === 0) return;
    await checkGate();
    const next = await insertHalving(
      batch,
      async (part) => (await db.from("listings").insert([...part])).error?.message ?? null,
      (landed) => {
        progress.seeded += landed.ads;
        if (landed.ms > (progress.slowest?.ms ?? 0)) progress.slowest = landed;
      },
    );
    size = Math.min(size, next);
    batch = [];
  };
  progress.insertStart = Date.now();
  for (let g = 1; g <= scale.listings; g++) {
    batch.push(row(g, leaves[(g * 7919) % 156]!, cities[(g * 104729) % 100]!, g % 86400));
    if (batch.length >= size) await flush();
  }
  await flush();
  for (let g = 1; g <= scale.hot; g++) {
    batch.push(row(scale.listings + g, leaves[0]!, cities[0]!, g));
    if (batch.length >= size) await flush();
  }
  await flush();
  progress.insertSeconds = (Date.now() - progress.insertStart) / 1000;
  // the sizes the find engine picks its smallest filter by, for this run's properties alone
  must(
    await db.rpc("facet_sizes_rebuild", { p_only: Object.values(facts.keys) }),
    "count bench facets",
  );
  // and the words the search shapes ask for
  must(
    await db.rpc("search_terms_rebuild", { p_only: Object.values(BENCH_WORDS) }),
    "count bench words",
  );
  progress.seedSeconds = (Date.now() - progress.seedStart) / 1000;
  return { anchor, tops, leaves, cities, emptyCity, facts };
}

/** What the measure has timed so far (a failure part-way keeps the shapes already timed). */
export interface Measured {
  shapes: ShapeResult[];
  bytes: number | null;
}

/**
 * The measure: each of `names` timed `runs` times inside the database through `feed_bench`, into
 * `out`. The cursor shape reads page 50 first, by walking 49 pages.
 */
export async function measureBench(
  db: Db,
  seeded: Seeded,
  names: readonly ShapeName[],
  runs: number,
  checkGate: () => Promise<void>,
  out: Measured,
): Promise<void> {
  const { anchor, tops, leaves, cities, emptyCity } = seeded;
  let after: unknown = null;
  if (names.includes("page 50 by cursor")) {
    for (let n = 1; n <= 49; n++) {
      const page = must(
        await db.rpc("feed_page", {
          p_category_id: null,
          p_location_id: null,
          p_after: after,
          p_size: 20,
        }),
        "walk feed_page",
      ) as { next: unknown };
      after = page.next;
    }
  }
  const plan: Record<ShapeName, [string | null, string | null, unknown]> = {
    "all, everywhere": [null, null, null],
    "top, country": [tops[4]!, anchor, null],
    "leaf, city": [leaves[0]!, cities[0]!, null],
    "top, city, widening": [tops[4]!, emptyCity, null],
    "page 50 by cursor": [null, null, after],
    "guest host, country": [tops[2]!, anchor, null],
  };
  for (const name of names) {
    const [cat, loc, cursor] = plan[name];
    await checkGate();
    const answer = must(
      await db.rpc("feed_bench", {
        p_category_id: cat,
        p_location_id: loc,
        p_after: cursor,
        p_runs: runs,
      }),
      `feed_bench ${name}`,
    ) as BenchAnswer;
    if (name === SHAPE_NAMES[0]) out.bytes = answer.bytes;
    out.shapes.push({ name, ...summarise(answer.ms.slice(WARMUP)), cards: answer.cards });
  }
}

/** Each find shape's category, place and description over the seeded rows. */
function findPlan(seeded: Seeded): Record<FindShapeName, [string | null, string | null, object]> {
  const { anchor, tops, facts } = seeded;
  const { pick, many, size } = facts.keys;
  const top = tops[4] ?? null;
  const [currency] = facts.currencies;
  // prices 100 to 200 of the reference currency, written in the first scratch currency
  const rate = BENCH_RATES[0] ?? 1;
  const price = { min: 100 * rate, max: 200 * rate, cur: currency };
  const list = { k: pick, v: "a" };
  return {
    "one list filter": [top, anchor, { f: [list] }],
    "three filters": [
      top,
      anchor,
      { f: [list, { k: many, v: "x" }, { k: size, min: 100, max: 600 }] },
    ],
    "number range": [top, anchor, { f: [{ k: size, min: 100, max: 200 }] }],
    "price range, across currencies": [null, null, { price }],
    // INC-2030: the same amounts asked of every ad at the applied rates, whatever it is priced in
    "price range, every currency": [null, null, { price: { ...price, any: true } }],
    "sort best": [null, null, { sort: "best" }],
    "sort new": [null, null, { sort: "new" }],
    "sort price low": [null, null, { sort: "price_asc" }],
    "sort price high": [null, null, { sort: "price_desc" }],
    "search, a rare word": [null, null, { q: BENCH_WORDS.rare }],
    "search, a word of thousands": [null, null, { q: BENCH_WORDS.some }],
    "search, a word every ad holds": [null, null, { q: BENCH_WORDS.every }],
    "search with a filter": [top, anchor, { q: BENCH_WORDS.some, f: [list] }],
    "search, newest": [null, null, { q: BENCH_WORDS.every, sort: "new" }],
    "no match": [top, anchor, { f: [{ k: pick, v: PICK_UNANSWERED }] }],
    count: [null, null, { f: [list] }],
  };
}

/**
 * The find measure (ruling 4): each of `names` timed `runs` times inside the database by `find_bench`,
 * one run a call (ruling 5), into `out`; a shape's answer is the last page's number of cards, or the
 * count (-1 when the count is not answered). A run the database cut (INC-1947) is written as its whole
 * limit and ends its shape: a miss of its bar, and the shapes after it are still timed.
 */
export async function measureFind(
  db: Db,
  seeded: Seeded,
  names: readonly FindShapeName[],
  runs: number,
  checkGate: () => Promise<void>,
  out: ShapeResult[],
): Promise<void> {
  const plan = findPlan(seeded);
  for (const name of names) {
    const [p_category_id, p_location_id, p_find] = plan[name];
    await checkGate();
    // one run a call (ruling 5, S1529): the service role's requests run under the authenticator's statement
    // timeout (8 s on ethio-staging), so a call's work never grows with the number of runs
    const ms: number[] = [];
    let cards = 0;
    let cut = false;
    for (let run = 0; run < runs; run++) {
      const res = await db.rpc("find_bench", {
        p_category_id,
        p_location_id,
        p_find,
        p_count: name === "count",
        p_runs: 1,
      });
      if (res.error && isStatementTimeout(res.error.message)) {
        cut = true;
        break;
      }
      const answer = must(res, `find_bench ${name}`) as { ms: number[]; cards: number };
      ms.push(...answer.ms);
      cards = answer.cards;
    }
    const timed = cut ? [STATEMENT_TIMEOUT_MS] : ms.slice(WARMUP);
    out.push({ name, ...summarise(timed), cards });
  }
}

/** The one key the bench holds; the preflight's key proof names it by this variable. */
const BENCH_KEY_VARIABLE = "E2E_SUPABASE_SERVICE_ROLE_KEY";

export async function main(statusPath: string = STATUS_PATH, askKey?: AskKey): Promise<number> {
  const url = process.env["E2E_SUPABASE_URL"] ?? "";
  const key = process.env[BENCH_KEY_VARIABLE] ?? "";
  if (url === "" || key === "") {
    console.log("::error::feed-bench: E2E_SUPABASE_URL or E2E_SUPABASE_SERVICE_ROLE_KEY is empty");
    return 1;
  }
  if (!url.includes(STAGING_REF)) {
    console.log("::error::feed-bench: the target is not ethio-staging; refused");
    return 1;
  }

  // INC-1428 — THE KEY IS PROVEN BEFORE ANYTHING ELSE IS READ OR WRITTEN. The bench holds the
  // service key alone, so it asks the preflight's own proof for that one entry (one mechanism,
  // `proveKeys`); a key the server refuses ends the run on the preflight's line, never on a slow
  // bench or a cleanup that found nothing.
  const proof = await proveKeys(process.env, askKey, [BENCH_KEY_VARIABLE]);
  if (proof.lines.length > 0) {
    mkdirSync(dirname(statusPath), { recursive: true });
    writeFileSync(
      statusPath,
      renderStatus({
        runUrl: process.env["RUN_URL"] || "local",
        runSha: process.env["RUN_SHA"] || "local",
        timestamp: new Date().toISOString(),
        outcome: "FAILED",
        error: proof.lines.join(" — "),
        seeded: 0,
        seedSeconds: 0,
        sellerSeconds: 0,
        insertSeconds: 0,
        cleanupSeconds: 0,
        leftovers: 0,
        sellers: 0,
        market: "none",
        free: 0,
        shapes: [],
        bytes: null,
      }),
    );
    for (const line of proof.lines) console.log(`::error::feed-bench: ${line}`);
    return 1;
  }

  if (process.argv.includes("--clean")) {
    const cleaner = createClient(url, key, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
    const count = async () =>
      (await countLeftovers(cleaner, BENCH_PREFIX)) +
      (await countSellersAndMarkets(cleaner, BENCH_PREFIX));
    const found = await count();
    await removeBench(cleaner, BENCH_PREFIX);
    const left = await count();
    console.log(`feed-bench --clean: found ${found} scratch rows; left ${left}`);
    return left === 0 ? 0 : 1;
  }

  // DEC-168 — THE STAGING GATE: CI has priority. Wait for a quiet staging
  // before writing anything; yield the moment another staging run starts.
  const gate = gateEnv();
  let checkGate: () => Promise<void> = async () => {};
  if (gate === null) {
    console.log("staging gate: not on GitHub Actions — not checked");
  } else {
    let skipped: string | undefined;
    try {
      const waited = await waitForQuiet(gate, GATE_WAIT_MINUTES);
      if (waited.quiet) console.log(`staging gate: staging quiet after ${waited.waitedSeconds} s`);
      else skipped = `staging busy for ${GATE_WAIT_MINUTES} min: ${describeRuns(waited.busy)}`;
    } catch (error) {
      skipped = `gate unreadable: ${errorText(error)}`;
    }
    if (skipped !== undefined) {
      mkdirSync("docs/tracking", { recursive: true });
      writeFileSync(
        STATUS_PATH,
        renderStatus({
          runUrl: process.env["RUN_URL"] || "local",
          runSha: process.env["RUN_SHA"] || "local",
          timestamp: new Date().toISOString(),
          outcome: "SKIPPED",
          error: skipped,
          seeded: 0,
          seedSeconds: 0,
          sellerSeconds: 0,
          insertSeconds: 0,
          cleanupSeconds: 0,
          leftovers: 0,
          sellers: 0,
          market: "none",
          free: 0,
          shapes: [],
          bytes: null,
        }),
      );
      console.log(`::error::feed-bench SKIPPED: ${skipped}`);
      return 1;
    }
    checkGate = yieldWatcher(gate);
  }

  const run = process.env["GITHUB_RUN_ID"] ?? "local";
  const P = `${BENCH_PREFIX}${run}-${randomLetters(6)}`;
  const db = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });

  const progress = newProgress();
  let cleanupSeconds = 0;
  let leftovers = 0;
  // The measure writes into this as each shape lands, so a run that fails part-way keeps what it timed.
  const measured: Measured = { shapes: [], bytes: null };
  const found: ShapeResult[] = [];
  let failure: string | undefined;
  let yielded: string | undefined;

  try {
    // 3. Pre-clean every earlier run (INC-1174).
    await removeBench(db, BENCH_PREFIX);

    // 4. Seed: the plan, the scratch market, its sellers, the tree and the rows.
    const seededRows = await seedBench(db, run, P, FULL_SCALE, progress, checkGate);

    // 5. Measure.
    await checkGate();
    await measureBench(db, seededRows, SHAPE_NAMES, RUNS, checkGate, measured);
    await measureFind(db, seededRows, FIND_SHAPE_NAMES, RUNS, checkGate, found);
  } catch (error) {
    if (error instanceof YieldError) yielded = error.message;
    else failure = errorText(error);
    if (progress.seedStart > 0 && progress.seedSeconds === 0)
      progress.seedSeconds = (Date.now() - progress.seedStart) / 1000;
    if (progress.insertStart > 0 && progress.insertSeconds === 0)
      progress.insertSeconds = (Date.now() - progress.insertStart) / 1000;
  } finally {
    // 6. Clean up, whatever happened.
    const cleanStart = Date.now();
    try {
      await removeBench(db, P, run);
      leftovers = (await countLeftovers(db, P)) + (await countSellersAndMarkets(db, P, run));
    } catch (error) {
      const cleanup = `cleanup: ${errorText(error)}`;
      failure = failure === undefined ? cleanup : `${failure} — and ${cleanup}`;
      leftovers = Math.max(leftovers, 1);
    }
    cleanupSeconds = (Date.now() - cleanStart) / 1000;
  }

  // 7. Status.
  const judged = verdict(measured.shapes, measured.bytes, leftovers);
  const misses = findVerdict(found);
  const pass = judged.pass && misses.length === 0;
  const lines = pass
    ? judged.lines
    : [...judged.lines.filter((line) => !line.startsWith("PASS")), ...misses];
  const outcome =
    failure !== undefined ? "FAILED" : yielded !== undefined ? "YIELDED" : pass ? "PASS" : "MISS";
  mkdirSync("docs/tracking", { recursive: true });
  writeFileSync(
    STATUS_PATH,
    renderStatus({
      runUrl: process.env["RUN_URL"] || "local",
      runSha: process.env["RUN_SHA"] || "local",
      timestamp: new Date().toISOString(),
      outcome,
      error: failure ?? yielded,
      seeded: progress.seeded,
      seedSeconds: progress.seedSeconds,
      sellerSeconds: progress.sellerSeconds,
      insertSeconds: progress.insertSeconds,
      slowest: progress.slowest,
      cleanupSeconds,
      leftovers,
      sellers: progress.sellerIds.length,
      market: progress.market,
      free: progress.free,
      shapes: measured.shapes,
      bytes: measured.bytes,
      find: found,
    }),
  );
  if (failure !== undefined) console.log(`::error::feed-bench FAILED: ${failure.split("\n")[0]}`);
  if (yielded !== undefined) console.log(`::error::feed-bench YIELDED: ${yielded}`);
  for (const line of lines) console.log(line);
  return outcome === "PASS" ? 0 : 1;
}

if (process.argv[1]?.includes("feed-bench")) {
  main().then(
    (code) => process.exit(code),
    (error) => {
      console.log(`::error::feed-bench: ${errorText(error)}`);
      process.exit(1);
    },
  );
}
