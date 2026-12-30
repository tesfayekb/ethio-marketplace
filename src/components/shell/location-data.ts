import { compareCodes } from "@/lib/reader-locale";
import { useCallback, useEffect, useState } from "react";

import { distanceKm } from "@/lib/geo-distance";
import { loadOnce } from "@/lib/load-once";
import { CURRENCY_CODE } from "@/lib/locale";
import { reportOnDemandFailure } from "@/lib/on-demand-failure";
import { callRoute, routeFailure } from "@/lib/route-client";
import { UUID_RE } from "@/lib/uuid";

/**
 * LOCATIONS ERA L4b — THE SHELL'S GEOGRAPHY SEAM (B2: one utility, one concern).
 *
 * The picker no longer reads `public.locations` from the browser. It reads the
 * two CACHED public routes instead:
 *
 *   GET /api/locations          → the open markets (L4b)
 *   GET /api/locations/<code>   → that market's visible tree (L1c)
 *
 * Both answer with an ETag and `public, max-age=300, stale-while-revalidate`,
 * so a repeat costs a 304 or nothing at all (G1/G2). The browser's DEFAULT
 * cache is used deliberately — no cache-busting query parameter (law I6).
 *
 * A module-level promise cache keeps ONE in-flight request per key, so the shell
 * (which derives the initial path) and the selector (which renders the cascade)
 * share a single fetch rather than issuing two.
 *
 * NAMES: the routes serve `name_en` only. Every rendered name still resolves
 * through `entityName('location', …)` — the entity bundle first, `name_en` as
 * the fallback (law D3).
 *
 * THE SAVED AREA (law 12) is the cookie `ethio_area`, shaped `<CC>:<node id>`,
 * so the country is known BEFORE the tree loads. The GUESS is never written to
 * it (law 10). D106 adds the pick's time, `<CC>:<node id>:<ms>`, so the newest
 * pick wins between this browser and the account (place-carry.ts); a cookie
 * written before D106 has no time and still reads. D219 adds `everywhere:<ms>`
 * for the person's own choice of every area; the guess never overrides it.
 */

export interface OpenMarket {
  code: string;
  nameEn: string;
  anchorSlug: string | null;
  /**
   * INC-217 — the market's ANCHOR place, so its label resolves through the entity
   * bundle like every other place name (law D3); `nameEn` stays the fallback.
   */
  anchorId: string | null;
  displayOrder: number;
  /** L5A2 — the market's own currency as the route answered it, or null when it names none. */
  currency: string | null;
}

export interface TreeNode {
  id: string;
  parentId: string | null;
  level: string;
  slug: string;
  nameEn: string | null;
  /** L4b-2 — the curated centre, so the guess can be resolved by GEOMETRY. */
  centerLat: number | null;
  centerLng: number | null;
  /** L4b-2 — the region's ISO 3166-2 code ("ET-OR"), for the region branch. */
  isoCode: string | null;
}

/* ------------------------------- the cookie ------------------------------- */

export const AREA_COOKIE = "ethio_area";
/** One year, the star cookie's own shape (§ i18n provider). */
const AREA_COOKIE_MAX_AGE = 31_536_000;

const CODE_RE = /^[A-Za-z]{2}$/;

export interface SavedArea {
  country: string;
  id: string;
  /** D106 — when this browser's pick was made (ms since the epoch); null before D106. */
  at: number | null;
}

const TIME_RE = /^\d{1,15}$/;

/** Parses `<CC>:<uuid>` or `<CC>:<uuid>:<ms>`; anything else is no saved area at all. */
export function parseAreaCookie(raw: string | null): SavedArea | null {
  if (raw === null) return null;
  const [code, id, at, ...rest] = raw.trim().split(":");
  if (rest.length > 0 || code === undefined || id === undefined) return null;
  if (!CODE_RE.test(code) || !UUID_RE.test(id)) return null;
  if (at !== undefined && !TIME_RE.test(at)) return null;
  return { country: code.toUpperCase(), id, at: at === undefined ? null : Number(at) };
}

export function readAreaCookie(): SavedArea | null {
  if (typeof document === "undefined") return null;
  try {
    const match = document.cookie.match(new RegExp(`(?:^|;\\s*)${AREA_COOKIE}=([^;]*)`));
    return parseAreaCookie(match ? decodeURIComponent(match[1] ?? "") : null);
  } catch {
    return null;
  }
}

/** D106 — `at` is the pick's time: now for a pick here, the account's time when it is carried. */
export function writeAreaCookie(country: string, id: string, at: number = Date.now()): void {
  if (typeof document === "undefined") return;
  document.cookie = `${AREA_COOKIE}=${country.toUpperCase()}:${id}:${Math.trunc(at)}; Path=/; Max-Age=${AREA_COOKIE_MAX_AGE}; SameSite=Lax`;
}

/** D219 — the exact device choice of every area, never a saved place. */
export function parseEverywhere(raw: string | null): { at: number } | null {
  if (raw === null || !/^everywhere:\d{1,15}$/.test(raw)) return null;
  return { at: Number(raw.slice("everywhere:".length)) };
}

export function readEverywhere(): { at: number } | null {
  if (typeof document === "undefined") return null;
  try {
    const match = document.cookie.match(new RegExp(`(?:^|;\\s*)${AREA_COOKIE}=([^;]*)`));
    return parseEverywhere(match ? decodeURIComponent(match[1] ?? "") : null);
  } catch {
    return null;
  }
}

export function writeEverywhereCookie(at: number = Date.now()): void {
  if (typeof document === "undefined") return;
  document.cookie = `${AREA_COOKIE}=everywhere:${Math.trunc(at)}; Path=/; Max-Age=${AREA_COOKIE_MAX_AGE}; SameSite=Lax`;
}

export function clearAreaCookie(): void {
  if (typeof document === "undefined") return;
  document.cookie = `${AREA_COOKIE}=; Path=/; Max-Age=0; SameSite=Lax`;
}

/* -------------------------------- the reads ------------------------------- */

interface MarketsPayload {
  countries?: Array<{
    code?: unknown;
    name_en?: unknown;
    anchor_slug?: unknown;
    anchor_id?: unknown;
    display_order?: unknown;
    currency_code?: unknown;
  }>;
}

interface TreePayload {
  nodes?: Array<{
    id?: unknown;
    parent_id?: unknown;
    level?: unknown;
    slug?: unknown;
    name_en?: unknown;
    center_lat?: unknown;
    center_lng?: unknown;
    iso_3166_2?: unknown;
  }>;
}

let marketsPromise: Promise<OpenMarket[]> | null = null;
const treePromises = new Map<string, Promise<TreeNode[]>>();

/** The open markets' read (D234 S4: the page's head preloads this same address, src/lib/first-reads.ts). */
export const MARKETS_PATH = "/api/locations";

/** A market's tree read (D234 S4: the page's head preloads this same address for the saved market). */
export function treePath(country: string): `/api/${string}` {
  return `/api/locations/${encodeURIComponent(country)}`;
}

async function fetchMarkets(): Promise<OpenMarket[]> {
  const answer = await callRoute(MARKETS_PATH, { auth: "none" });
  // An address read without a session ("auth: none") never answers signedOut; kept typed if it ever does.
  if (answer.kind !== "answered" || !answer.ok) throw await routeFailure(answer);
  return parseMarkets(answer.payload);
}

/**
 * The open markets as the route answered them (D234 S5: one reading for the
 * browser's read and the server's first page, src/server/first-screen.ts).
 */
/** A market's currency: upper-cased, then the one currency shape, or null. */
function currencyOf(raw: unknown): string | null {
  const code = typeof raw === "string" ? raw.trim().toUpperCase() : "";
  return CURRENCY_CODE.test(code) ? code : null;
}

export function parseMarkets(answer: Record<string, unknown> | null): OpenMarket[] {
  const payload = (answer ?? {}) as MarketsPayload;
  return (payload.countries ?? [])
    .map((row) => ({
      code: String(row.code ?? "")
        .trim()
        .toUpperCase(),
      nameEn: String(row.name_en ?? "").trim(),
      anchorSlug: typeof row.anchor_slug === "string" ? row.anchor_slug : null,
      anchorId: typeof row.anchor_id === "string" ? row.anchor_id : null,
      displayOrder: Number(row.display_order ?? 0),
      currency: currencyOf(row.currency_code),
    }))
    .filter((row) => CODE_RE.test(row.code))
    .sort((a, b) => a.displayOrder - b.displayOrder || compareCodes(a.nameEn, b.nameEn));
}

async function fetchTree(country: string): Promise<TreeNode[]> {
  const answer = await callRoute(treePath(country), { auth: "none" });
  if (answer.kind !== "answered" || !answer.ok) throw await routeFailure(answer);
  // INC-1436 — a tree answer without its node list is a failed read, never an empty tree.
  if (!Array.isArray(answer.payload?.nodes)) throw await routeFailure(answer);
  return parseTree(answer.payload);
}

/** A market's tree as the route answered it (D234 S5: one reading for the browser and the server). */
export function parseTree(answer: Record<string, unknown> | null): TreeNode[] {
  const payload = (answer ?? {}) as TreePayload;
  return (payload.nodes ?? []).map((row) => ({
    id: String(row.id ?? ""),
    parentId: typeof row.parent_id === "string" ? row.parent_id : null,
    level: String(row.level ?? ""),
    slug: String(row.slug ?? ""),
    nameEn: typeof row.name_en === "string" ? row.name_en : null,
    centerLat:
      typeof row.center_lat === "number" && Number.isFinite(row.center_lat) ? row.center_lat : null,
    centerLng:
      typeof row.center_lng === "number" && Number.isFinite(row.center_lng) ? row.center_lng : null,
    isoCode:
      typeof row.iso_3166_2 === "string" && row.iso_3166_2.trim() !== ""
        ? row.iso_3166_2.trim()
        : null,
  }));
}

/** ONE in-flight request per key; a failure is not cached, so a retry is real. */
function openMarketsOnce(): Promise<OpenMarket[]> {
  if (marketsPromise === null) {
    marketsPromise = fetchMarkets().catch((error: unknown) => {
      marketsPromise = null;
      throw error;
    });
  }
  return marketsPromise;
}

function countryTreeOnce(country: string): Promise<TreeNode[]> {
  const existing = treePromises.get(country);
  if (existing) return existing;
  const promise = fetchTree(country).catch((error: unknown) => {
    treePromises.delete(country);
    throw error;
  });
  treePromises.set(country, promise);
  return promise;
}

export function useOpenMarkets(): {
  markets: OpenMarket[];
  isLoading: boolean;
  failed: boolean;
  /** DEC-464 — the failed read's own error; null otherwise. */
  failure: unknown;
  /** DEC-464 — asks for the markets again. */
  retry: () => void;
} {
  const [markets, setMarkets] = useState<OpenMarket[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const [failure, setFailure] = useState<unknown>(null);
  const [attempt, setAttempt] = useState(0);
  const retry = useCallback(() => setAttempt((n) => n + 1), []);

  useEffect(() => {
    let cancelled = false;
    setIsLoading(true);
    openMarketsOnce()
      .then((rows) => {
        if (cancelled) return;
        setMarkets(rows);
        setFailed(false);
        setFailure(null);
        setIsLoading(false);
      })
      .catch((error: unknown) => {
        // C4/F4 — a failed read renders the translated caption, never a blank
        // picker and never a throw through the shell.
        if (cancelled) return;
        setMarkets([]);
        setFailure(error);
        setFailed(true);
        setIsLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [attempt]);

  return { markets, isLoading, failed, failure, retry };
}

export function useCountryTree(country: string | null): {
  nodes: TreeNode[];
  /**
   * INC-211 — THE MARKET THE ROWS BELONG TO, published WITH the rows. A guard
   * that compares the requested country with itself proves nothing: an effect
   * downstream still reads the previous market's rows from the render in which
   * the country changed. `loadedCountry` moves in lockstep with `nodes`, so a
   * consumer can refuse rows that are not the picked market's.
   */
  loadedCountry: string | null;
  isLoading: boolean;
  failed: boolean;
  /** DEC-464 — the failed read's own error; null otherwise. */
  failure: unknown;
  /** DEC-464 — asks for this market's tree again. */
  retry: () => void;
} {
  const [failure, setFailure] = useState<unknown>(null);
  const [attempt, setAttempt] = useState(0);
  const retry = useCallback(() => setAttempt((n) => n + 1), []);
  const [nodes, setNodes] = useState<TreeNode[]>([]);
  const [loadedCountry, setLoadedCountry] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (country === null) {
      setNodes([]);
      setLoadedCountry(null);
      setFailed(false);
      setIsLoading(false);
      return;
    }
    let cancelled = false;
    // INC-211 — THE STALE TREE. The previous market's rows used to survive the
    // country change until the new fetch resolved, so a consumer (the shell's
    // anchor effect) could read the OLD market's anchor under the NEW country
    // and even save it. The tree is therefore emptied FIRST, every time: while
    // a market's tree is in flight there is no tree at all.
    setNodes([]);
    setLoadedCountry(null);
    setFailed(false);
    setFailure(null);
    setIsLoading(true);
    countryTreeOnce(country)
      .then((rows) => {
        if (cancelled) return;
        setNodes(rows);
        setLoadedCountry(country);
        setFailed(false);
        setIsLoading(false);
      })
      .catch((error: unknown) => {
        if (cancelled) return;
        setNodes([]);
        setLoadedCountry(null);
        setFailure(error);
        setFailed(true);
        setIsLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [country, attempt]);

  return { nodes, loadedCountry, isLoading, failed, failure, retry };
}

/* -------------------------------- the shapes ------------------------------ */

/** The market anchor of a fetched tree: the one node with no parent. */
export function anchorOf(nodes: TreeNode[]): TreeNode | null {
  return nodes.find((node) => node.parentId === null && node.level === "country") ?? null;
}

/** The full path from the anchor down to `id`, or an empty path when absent. */
export function pathToNode(nodes: TreeNode[], id: string): TreeNode[] {
  const byId = new Map(nodes.map((node) => [node.id, node]));
  const path: TreeNode[] = [];
  let cursor = byId.get(id) ?? null;
  let hops = 0;
  while (cursor !== null && hops < 8) {
    path.unshift(cursor);
    cursor = cursor.parentId === null ? null : (byId.get(cursor.parentId) ?? null);
    hops += 1;
  }
  return path.length > 0 && path[0]!.parentId === null ? path : [];
}

/** The shell's own node shape (structurally `LocationNode` in app-shell). */
export interface ShellLocationNode {
  id: string;
  name_en: string;
  name_am: string | null;
  level: string;
  parent_id: string | null;
}

/** A fetched tree node as the shell's location path carries it. */
export function asLocationNode(node: TreeNode): ShellLocationNode {
  return {
    id: node.id,
    name_en: node.nameEn ?? node.slug,
    name_am: null,
    level: node.level,
    parent_id: node.parentId,
  };
}

/**
 * L4b-3 (operator ruling 2026-09-16) — THE AUTO-SELECT LAW, as one pure step.
 *
 * A level with exactly ONE option is not a choice, so the path extends into it
 * by itself, recursively (one region → one city → one sub-city). Two or more
 * options stop the walk: that IS a choice and the user makes it. The control
 * still renders the single option, so the selection remains changeable.
 *
 * Pure: a tree and a path in, a path out. NO fetch is added — the walk reads the
 * tree the picker has already cached.
 */
export function autoExtendPath(nodes: TreeNode[], path: ShellLocationNode[]): ShellLocationNode[] {
  if (path.length === 0 || nodes.length === 0) return path;
  const out = [...path];
  // The tree is at most four levels deep; the bound makes a cycle impossible.
  for (let step = 0; step < 4; step += 1) {
    const deepest = out[out.length - 1]!;
    const children = nodes.filter((node) => node.parentId === deepest.id);
    if (children.length !== 1) break;
    out.push(asLocationNode(children[0]!));
  }
  return out;
}

/* ------------------------------- the guess -------------------------------- */

/**
 * L4b-2 — RESOLVING THE EDGE'S GUESS OVER THE CACHED TREE. Pure: a tree and an
 * answer in, one node out, no React, no fetch, no cookie (law 10 — the guess is
 * never persisted; only a pick is).
 *
 * THE ORDER, pre-committed (DEC-063 amended: geometry first, as deep as the
 * edge's facts allow):
 *   (a) coordinates → the NEAREST curated city or sub-city within 60 km; a
 *       sub-city is taken only within 8 km, otherwise its parent city;
 *   (b) else the region whose `iso_3166_2` is `<CC>-<regionCode>`;
 *   (c) else a city or sub-city whose SLUG equals the slugified city name;
 *   (d) else the market anchor — a fact about an open market, never a default.
 *
 * NAMED SEAM (weight law): the tree payload carries no `aliases`, so (c) matches
 * the slugified name only. Alias matching waits for a batch that adds aliases to
 * the read; until then a city known to the edge under another name falls to (d).
 */
export interface GuessFacts {
  country: string | null;
  regionCode: string | null;
  city: string | null;
  lat: number | null;
  lng: number | null;
}

/** The nearest-metro window, in kilometres, and the sub-city window inside it. */
const METRO_KM = 60;
const SUB_CITY_KM = 8;

function slugifyName(value: string): string {
  return value
    .normalize("NFKD")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function isSettlement(node: TreeNode): boolean {
  return node.level === "city" || node.level === "sub_city";
}

function nearestSettlement(nodes: TreeNode[], lat: number, lng: number): TreeNode | null {
  let best: TreeNode | null = null;
  let bestKm = Number.POSITIVE_INFINITY;
  for (const node of nodes) {
    if (!isSettlement(node) || node.centerLat === null || node.centerLng === null) continue;
    const km = distanceKm(lat, lng, node.centerLat, node.centerLng);
    if (km < bestKm) {
      best = node;
      bestKm = km;
    }
  }
  if (best === null || bestKm > METRO_KM) return null;
  if (best.level === "sub_city" && bestKm > SUB_CITY_KM) {
    const parent = nodes.find((node) => node.id === best!.parentId) ?? null;
    return parent !== null && parent.level === "city" ? parent : best;
  }
  return best;
}

export function resolveGuess(nodes: TreeNode[], geo: GuessFacts): TreeNode | null {
  const anchor = anchorOf(nodes);
  if (anchor === null || geo.country === null) return null;
  const country = geo.country.toUpperCase();

  // (a) geometry
  if (geo.lat !== null && geo.lng !== null) {
    const nearest = nearestSettlement(nodes, geo.lat, geo.lng);
    if (nearest !== null) return nearest;
  }

  // (b) the region's ISO 3166-2 code
  if (geo.regionCode !== null) {
    const wanted = `${country}-${geo.regionCode}`.toLowerCase();
    const region = nodes.find(
      (node) => node.level === "region" && (node.isoCode ?? "").toLowerCase() === wanted,
    );
    if (region) return region;
  }

  // (c) the city name, slugified: the node's own slug or its slugified name
  // (the alias seam above — the payload carries no aliases).
  if (geo.city !== null) {
    const slug = slugifyName(geo.city);
    if (slug !== "") {
      const named = nodes.find(
        (node) =>
          isSettlement(node) &&
          (node.slug.toLowerCase() === slug || slugifyName(node.nameEn ?? "") === slug),
      );
      if (named) return named;
    }
  }

  // (d) the market itself
  return anchor;
}

/* --------------------------- the initial area ----------------------------- */

/**
 * L4b-2 — THE MARKET THE FIRST PLACE COMES FROM: the saved area's country, else
 * the edge's guessed country when it is an open market and the person has not
 * chosen every area (D219). One function for the shell and for the server's
 * first page (D234 S5, src/server/first-screen.ts), so the two can never pick
 * different markets from the same request.
 */
export function initialCountries(input: {
  savedArea: SavedArea | null;
  everywhere: { at: number } | null;
  geoCountry: string | null;
  markets: readonly OpenMarket[];
}): { initialCountry: string | null; guessCountry: string | null } {
  const { savedArea, everywhere, geoCountry, markets } = input;
  const guessCountry =
    savedArea === null &&
    everywhere === null &&
    geoCountry !== null &&
    markets.some((market) => market.code === geoCountry)
      ? geoCountry
      : null;
  return { initialCountry: savedArea?.country ?? guessCountry, guessCountry };
}

/**
 * THE MARKET WHOSE LISTS THE PAGE OFFERS (lane LWM): the country on screen, null for every market,
 * undefined while it is not known. Before the markets have answered it is the saved area's country;
 * a guessed country waits for them, since a market that is not open offers no lists of its own; with
 * neither it is every market's. So the page asks for one tree, and the first ask is the right one.
 */
export function marketOfLists(input: {
  /** The country on screen once the markets have answered: the pick, else `initialCountries`'. */
  country: string | null;
  marketsLoading: boolean;
  savedArea: SavedArea | null;
  everywhere: { at: number } | null;
  /** The country the edge guessed, not yet judged against the open markets; null for no guess. */
  geoCountry: string | null;
}): string | null | undefined {
  const { country, savedArea } = input;
  if (!input.marketsLoading || country !== null) return country;
  if (savedArea !== null) return savedArea.country;
  return input.everywhere === null && input.geoCountry !== null ? undefined : null;
}

/** The first place the shell shows, or none (no market, a failed or empty tree, no anchor). */
export type InitialArea =
  | { kind: "none" }
  | { kind: "place"; country: string; path: ShellLocationNode[]; guess: boolean };

/**
 * L4b-2 / L4b-3 — THE INITIAL AREA, DERIVED ONCE, as one pure step: the saved
 * area's path when the market's tree holds it; else the guess resolved over
 * the tree (geometry, the region's code, the city's slug, the anchor) when the
 * market came from the guess; else the market's anchor. The auto-select law
 * applies at once, so the first path is already the deepest single-option
 * place (the shell's walk then finds nothing to add). `tree` null means the
 * tree's read failed: the area settles with no place (INC-282).
 */
export function deriveInitialArea(input: {
  initialCountry: string | null;
  savedArea: SavedArea | null;
  guessCountry: string | null;
  geo: GuessFacts;
  tree: TreeNode[] | null;
}): InitialArea {
  const { initialCountry, savedArea, guessCountry, geo, tree } = input;
  if (initialCountry === null || tree === null || tree.length === 0) return { kind: "none" };
  const anchor = anchorOf(tree);
  if (anchor === null) return { kind: "none" };
  const place = (nodes: TreeNode[], country: string, guess: boolean): InitialArea => ({
    kind: "place",
    country,
    guess,
    path: autoExtendPath(tree, nodes.map(asLocationNode)),
  });
  if (savedArea !== null) {
    const path = pathToNode(tree, savedArea.id);
    if (path.length > 0) return place(path, savedArea.country, false);
  }
  if (savedArea === null && guessCountry !== null) {
    const guessed = resolveGuess(tree, geo);
    const path = guessed === null ? [] : pathToNode(tree, guessed.id);
    return place(path.length > 0 ? path : [anchor], initialCountry, true);
  }
  return place([anchor], initialCountry, false);
}
