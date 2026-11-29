import { LoadingState } from "@/components/ui/loading-state";
import { cn } from "@/lib/utils";
import {
  Suspense,
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { LoadFailedHere } from "@/components/shell/on-demand-notice";
import { FailureNotice } from "@/components/shell/failure-notice";
import { sortPlacesByName } from "@/lib/place-order";
import { callRoute } from "@/lib/route-client";
import { resilientLazy } from "@/lib/resilient-lazy";
import { Button } from "@/components/ui/button";
import { NativeSelect } from "@/components/ui/native-select";
import { controlClass } from "@/components/forms/control-class";
import type { DoorFamily } from "@/lib/door-family";
import type { ReactNode } from "react";

import {
  anchorOf,
  readAreaCookie,
  resolveGuess,
  useCountryTree,
  useOpenMarkets,
  type GuessFacts,
  type TreeNode,
} from "@/components/shell/location-data";
import { useI18n } from "@/i18n";
import { entityName } from "@/i18n/entity";
import type { MessageKey } from "@/i18n";
import { readerFailure } from "@/lib/reader-failure";

import {
  clearPinAnswer,
  readLastListingPlaces,
  readSellerPlace,
  sellerPlaceAsLast,
  saveSellerPlace,
  clearSellerPlace,
  type SellerPlace,
  readPlaceText,
  savePlaceTextAnswer,
  savePin,
  pinDoorQueue,
  type LastPlaces,
  type PinAnswer,
  type PlaceText,
  type PlanCaps,
  readPlaceFacts,
} from "./posting-service";
import { whereSeed, type PlaceFact, type WhereSeed } from "./where-seed";
import { Field, RequiredMark } from "./field";
import { looksLikeContact } from "./contact-like";
import { draftRateText, draftRefusalText, fill, refusalFor } from "./refusal-text";
import type { PinPlace, PinValue } from "./map/map-pin-dropper";
import { DETAILS_MAX, sanitizeDetails } from "./map/location-details";
import { MapFailedHere } from "./map/map-failed-here";
import { MapFrame } from "./map/map-frame";
import type { PinPrecision } from "./map/pin";
import type { Refusal } from "./types";

/** INC-1341 — a pin save that never reached the door (its text could not be read): no refusal to word. */
const PIN_NOT_SAVED: PinAnswer = { ok: false, refusal: null };

/**
 * U6-C1-R3b-4 — THE MAP IS A LAZY CHUNK. Leaflet, its stylesheet and the dropper
 * are fetched by the tap that opens the section, so the marketplace's first paint
 * never carries a mapping library (the weight and budget guards prove it), and a
 * seller who never asks for a pin never downloads one. D234 S3 (INC-897) — both
 * are resilientLazy: a preview that cannot download says so in its box (INC-940:
 * map-frame.tsx; INC-956: the failure and Refresh, never the loading word), and the pin
 * map offers "Try again", which reloads the page (the draft is saved).
 */
const MapPreview = resilientLazy(
  () => import("./map/map-preview").then((mod) => mod.MapPreview),
  "the map",
  NoMap,
  { inPlace: true },
);
const MapPinDropper = resilientLazy(
  () => import("./map/map-pin-dropper").then((mod) => mod.MapPinDropper),
  "the pin map",
  PinMapUnavailable,
  { inPlace: true },
);

/**
 * The pin preview's place when its map cannot download: the failure and Refresh, in the still
 * map's box (INC-940 — the place holds the map's size, so the step below it never moves; INC-956
 * — never the loading word).
 */
function NoMap({ precision }: { precision: PinPrecision }) {
  return (
    <MapFrame precision={precision}>
      <MapFailedHere />
    </MapFrame>
  );
}

/**
 * The pin map's place when it cannot download: it says so and offers to refresh the page, in the
 * words of the shell's notice (INC-911); the draft is saved.
 */
function PinMapUnavailable() {
  return (
    <LoadFailedHere
      testid="post-pin-map-failed"
      refreshTestid="post-pin-map-retry"
      className="items-start text-start"
    />
  );
}

/**
 * U6-C2a — STEP 6: WHERE IT IS, AND WHERE IT SHOWS (DEC-064 as amended, D19).
 *
 * THE EDITOR READS THE SHELL'S OWN GEOGRAPHY SEAM — `useOpenMarkets` and
 * `useCountryTree` (B1/B2: the cached public routes, one reader, no second copy
 * and no browser read of `public.locations`). Names resolve through
 * `entityName('location', …)` exactly as the picker's do (D3).
 *
 * THE PREFILL, and NEVER persisted (law 10):
 *   0 the draft's OWN saved places (after Back) — the seller's answer outranks
 *     any guess;
 *   1 (W6b-1 R4, a NEW post only) the seller's most recent OTHER listing's
 *     places, its item place ticked (`readLastListingPlaces`, seller-filtered);
 *   2 the SAVED AREA cookie — a place the seller actually picked;
 *   3 the EDGE's guess (`/api/geo`, DEC-068), resolved by `resolveGuess`.
 * A prefilled city counts as chosen (W6 R3, as corrected 2026-09-29).
 *
 * W6 R1/R2 (INC-337) — EVERY PLACE IS A CITY. The item's location, and every
 * other place it shows in, is a city or a sub-city; a market or a region alone
 * is only the way to reach one. Until the item's city is chosen its heading
 * carries the required mark and its box the soft red border (D71).
 *
 * W6b-1 R1–R3 — THIS STEP IS WHERE THE AD IS SHOWN. Every city box carries one
 * tick of ONE radio group, "Item or service is here"; the ticked box's place
 * (its sub-city when chosen, else its city) is sent FIRST, because the door's
 * item place is `p_coverage[1]`. A city box appears only once its region is
 * chosen. Remove shows on every city box while the step holds more than one;
 * removing the ticked one moves the tick to the first remaining box and says so
 * through a polite live region.
 *
 * W6 R4 — THE NESTED LAYOUT. A country box holds region boxes; a region box
 * holds its city rows. "Add a city" sits inside a region box, "Add a region"
 * inside a country box, "Add a country" below them. A box with no city keeps the
 * soft border; removing a region's last city removes its box.
 *
 * W6 R5 / INC-338, INC-1084 — THE CAPS DECIDE. The limits are the one caps shape
 * (`caps`: the schema's plan block for a new ad, the ad's own for an edit); an
 * add button shows only while its level has room. Caps not known (`caps` null):
 * nothing shows. A null cap inside is NO LIMIT: that level always has room. The
 * door (`coverageExceedsPlan:<level>`) stays the authority (F3).
 *
 * D19 — A CITY WITH SUB-CITIES OFFERS "All of <city>" BESIDE THEM: whole-city
 * coverage is the CITY node itself.
 *
 * U6-C1-R3b-4 — THE MAP PIN, OPTIONAL, saved by its OWN door (`set_listing_pin`).
 */

const LEVEL_KEYS: Record<string, MessageKey> = {
  region: "post.where.level.region",
  city: "post.where.level.city",
  sub_city: "post.where.level.sub_city",
};

type LineState = "idle" | "busy" | "saved" | "failed" | "long" | "contact" | "rateLimited";

/**
 * A place line's own refusal of what was typed, shown by its Field, or `null`.
 * A save that failed is not a refusal of the answer: it is said beside the Field.
 */
function lineRefusal(field: string, state: LineState): Refusal | null {
  return state === "long" || state === "contact" ? { field, reason: state } : null;
}

const DIRECTIONS_REFUSALS = {
  words: { long: "post.where.directionsTooLong", contact: "post.refusal.contactInNote" },
} as const satisfies DoorFamily<{ doors: never; also: { long: "formGate"; contact: "formGate" } }>;

const DETAILS_REFUSALS = {
  words: { long: "post.where.detailsTooLong", contact: "post.refusal.contactInNote" },
} as const satisfies DoorFamily<{ doors: never; also: { long: "formGate"; contact: "formGate" } }>;

const addClass =
  "inline-flex min-h-11 items-center rounded-md border border-input px-4 text-sm " +
  "font-medium text-foreground hover:bg-muted";

/** One city row: where it sits (country → region) and the place it names. */
interface Row {
  key: string;
  country: string | null;
  region: string | null;
  city: string | null;
  subCity: string | null;
}

const PRIMARY = "primary";

/** The place a row names — a city or a sub-city, never a region (R2). */
function placeOf(row: Row): string | null {
  return row.subCity ?? row.city;
}

/**
 * The soft/destructive border every box wears (the D71 three states).
 * W6b-2 B4 — PER BOX: a country box is red until its country is chosen, a region
 * box until its region is, a city box until its city is; each clears the moment
 * it is filled. The heading's required mark still waits for a city (W6 R1).
 */
function boxClass(empty: boolean, refused: boolean, step = ""): string {
  const border = refused
    ? "border-destructive ring-1 ring-destructive"
    : empty
      ? "border-destructive"
      : "border-input";
  if (step === "") return `space-y-3 rounded-md border px-1.5 py-2 sm:p-3 ${border}`;
  // PW-99 ruling (2026-09-30) — below 768 px a nested level is a LEFT RULE only:
  // no side borders, no side padding beyond the rule's gap, so every select
  // keeps ≥ 200 px and the page never scrolls sideways. From 768 px it is a box.
  // Bundle 2 P3 — the rule's gap matches the country box's own padding, so every
  // level steps in by the same amount at 360 too.
  return (
    `space-y-3 rounded-none border-0 border-s-2 py-1 ps-1.5 md:rounded-md md:border md:p-3 ` +
    `${step} ${border}`
  );
}

/**
 * Bundle 2 P3 — the indent steps evenly: a region box sits one step inside its
 * country box and a city box one step inside its region box, the same step each.
 */
const NEST_STEP = "ms-1 md:ms-6";
const REGION_STEP = NEST_STEP;
const CITY_STEP = NEST_STEP;

async function readGuess(): Promise<GuessFacts> {
  const answer = await callRoute("/api/geo", { auth: "none" });
  if (answer.kind !== "answered" || !answer.ok || answer.payload === null) {
    // A guess that cannot be read is simply no guess: the seller picks.
    return { country: null, regionCode: null, city: null, lat: null, lng: null };
  }
  const payload = answer.payload;
  const num = (key: string) =>
    typeof payload[key] === "number" && Number.isFinite(payload[key]) ? Number(payload[key]) : null;
  return {
    country: typeof payload["country"] === "string" ? payload["country"] : null,
    regionCode: typeof payload["regionCode"] === "string" ? payload["regionCode"] : null,
    city: typeof payload["city"] === "string" ? payload["city"] : null,
    lat: num("lat"),
    lng: num("lng"),
  };
}

/** The chain from the anchor down to a node, as region / city / sub-city ids. */
function chainOf(nodes: TreeNode[], target: TreeNode) {
  const byId = new Map(nodes.map((node) => [node.id, node]));
  const chain: TreeNode[] = [];
  let cursor: TreeNode | null = target;
  let hops = 0;
  while (cursor !== null && hops < 6) {
    chain.unshift(cursor);
    cursor = cursor.parentId === null ? null : (byId.get(cursor.parentId) ?? null);
    hops += 1;
  }
  const at = (level: string) => chain.find((node) => node.level === level)?.id ?? null;
  return { region: at("region"), city: at("city"), subCity: at("sub_city") };
}

/** The cascade's option lists over one market's tree. */
function childrenOf(nodes: TreeNode[], parentId: string | null, level: string): TreeNode[] {
  return nodes.filter(
    (node) => node.level === level && (parentId === null || node.parentId === parentId),
  );
}

let rowSeq = 0;
function newKey(): string {
  rowSeq += 1;
  return `row-${rowSeq}`;
}

interface Room {
  city: boolean;
  region: boolean;
}

/**
 * ONE COUNTRY BOX: its region boxes, their city rows, and "Add a region".
 * The item's own box receives its market control through `market`.
 * Exported for its Part D component test only.
 */
export function CountryBox({
  primary,
  code,
  nodes,
  rows,
  room,
  refused,
  market,
  itemKey,
  canRemove,
  onTick,
  onRegion,
  onRow,
  onCity,
  onRemove,
  onAddCity,
  onAddSubCity,
  onAddRegion,
}: {
  primary: boolean;
  code: string | null;
  nodes: TreeNode[];
  rows: Row[];
  room: Room;
  refused: boolean;
  market: ReactNode;
  /** W6b-1 R3 — the key of the ticked city box (one radio group across boxes). */
  itemKey: string;
  /** W6b-1 R3 — Remove shows on every city box while the step holds more than one. */
  canRemove: boolean;
  onTick: (key: string) => void;
  onRegion: (keys: string[], region: string | null) => void;
  onRow: (key: string, patch: Partial<Row>) => void;
  /** W1 — a city box's city changes for its whole group; its extra sub-city rows go. */
  onCity: (keys: string[], city: string | null) => void;
  onRemove: (key: string) => void;
  onAddCity: (country: string | null, region: string | null) => void;
  /** Bundle 2 P5 — another sub-city under the same city (counts as that one city). */
  onAddSubCity: (from: Row) => void;
  onAddRegion: (country: string | null) => void;
}) {
  const { t, entities, language } = useI18n();
  const nameOf = (node: TreeNode) =>
    entityName(
      "location",
      { id: node.id, nameEn: node.nameEn ?? node.slug, nameAm: null },
      entities,
    );
  // Part D — every picker lists its places A to Z by the shown name.
  const pick = (parentId: string | null, level: string) =>
    sortPlacesByName(childrenOf(nodes, parentId, level), nameOf, language);
  const regions = pick(anchorOf(nodes)?.id ?? null, "region");

  /** Region boxes in order of first appearance; a region not yet chosen is its own box. */
  const groups: { key: string; region: string | null; rows: Row[] }[] = [];
  for (const row of rows) {
    const key = row.region ?? `pending:${row.key}`;
    const found = groups.find((group) => group.key === key);
    if (found === undefined) groups.push({ key, region: row.region, rows: [row] });
    else found.rows.push(row);
  }
  // W2 — a picker never offers what another box at its level already holds.
  const takenRegions = groups.map((group) => group.region).filter((id) => id !== null);
  const pendingRegions = groups.filter((group) => group.region === null).length;
  const regionsLeft =
    regions.filter((node) => !takenRegions.includes(node.id)).length > pendingRegions;
  const empty = !rows.some((row) => placeOf(row) !== null);
  const addRegionButton = room.region && code !== null && nodes.length > 0 && regionsLeft && (
    <Button
      variant="ghost"
      size="default"
      type="button"
      data-testid="post-where-add-region"
      data-country={code}
      className={cn(
        "justify-normal gap-0 whitespace-normal h-auto py-0 hover:text-foreground",
        addClass,
      )}
      onClick={() => onAddRegion(code)}
    >
      {t("post.where.addRegion")}
    </Button>
  );

  const tickLine = (row: Row, onRemoveRow: (() => void) | null) => (
    <div
      className="flex flex-wrap items-center justify-between gap-2"
      data-testid="post-where-item-line"
      data-key={row.key}
    >
      {/* W6b-1 R3 — the one tick, a radio group across every box. */}
      <Field
        id={`post-where-item-${row.key}`}
        label={t("post.where.itemHere")}
        required={false}
        refusal={null}
        layout="choice"
      >
        {(field) => (
          <input
            type="radio"
            {...field}
            name="post-where-item"
            data-testid="post-where-item-tick"
            data-key={row.key}
            className="h-5 w-5 shrink-0 accent-primary"
            checked={row.key === itemKey}
            onChange={() => onTick(row.key)}
          />
        )}
      </Field>
      {onRemoveRow !== null && (
        <Button
          variant="ghost"
          size="default"
          type="button"
          data-testid="post-where-remove"
          data-id={placeOf(row) ?? ""}
          className="inline-block items-stretch justify-normal gap-0 whitespace-normal h-auto py-0 hover:bg-transparent hover:text-foreground ms-auto min-h-11 rounded-md border border-input px-3 text-xs font-medium text-foreground"
          onClick={onRemoveRow}
        >
          {t("post.where.removePlace")}
        </Button>
      )}
    </div>
  );

  return (
    <div
      data-testid="post-where-country-box"
      data-primary={primary ? "1" : "0"}
      data-country={code ?? ""}
      data-empty={empty ? "1" : "0"}
      data-red={code === null ? "1" : "0"}
      className={boxClass(code === null, primary && refused)}
    >
      {market}
      {nodes.length > 0 &&
        groups.map((group) => {
          const hasPrimary = group.rows.some((row) => row.key === PRIMARY);
          const cities = pick(group.region, "city");
          const groupEmpty = !group.rows.some((row) => placeOf(row) !== null);
          const regionOptions = regions.filter(
            (node) => node.id === group.region || !takenRegions.includes(node.id),
          );
          // W1 — one city box per city: rows sharing a city are drawn together.
          const cityGroups: { key: string; city: string | null; rows: Row[] }[] = [];
          for (const row of group.rows) {
            const key = row.city ?? `pending:${row.key}`;
            const found = cityGroups.find((entry) => entry.key === key);
            if (found === undefined) cityGroups.push({ key, city: row.city, rows: [row] });
            else found.rows.push(row);
          }
          const takenCities = cityGroups.map((entry) => entry.city).filter((id) => id !== null);
          const pendingCities = cityGroups.filter((entry) => entry.city === null).length;
          const citiesLeft =
            cities.filter((node) => !takenCities.includes(node.id)).length > pendingCities;
          return (
            <div
              key={group.key}
              data-testid="post-where-region-box"
              data-region={group.region ?? ""}
              data-empty={groupEmpty ? "1" : "0"}
              data-red={group.region === null ? "1" : "0"}
              className={boxClass(group.region === null, false, REGION_STEP)}
            >
              <Field
                id={hasPrimary ? "post-where-region" : `post-where-region-${group.key}`}
                label={t(LEVEL_KEYS["region"] ?? "post.where.level.region")}
                required={true}
                marked={group.region === null}
                refusal={null}
                hint={
                  regions.length === 0 ? (
                    <p
                      className="text-xs text-muted-foreground"
                      data-testid="post-where-region-empty"
                    >
                      {t("post.where.noRegions")}
                    </p>
                  ) : undefined
                }
              >
                {(field) => (
                  <NativeSelect
                    look="form"
                    {...field}
                    data-testid={hasPrimary ? "post-where-region" : "post-where-row-region"}
                    className={controlClass(false)}
                    value={group.region ?? ""}
                    onChange={(event) =>
                      onRegion(
                        group.rows.map((row) => row.key),
                        event.target.value || null,
                      )
                    }
                  >
                    <option value="">{t("post.where.levelNone")}</option>
                    {regionOptions.map((node) => (
                      <option key={node.id} value={node.id}>
                        {nameOf(node)}
                      </option>
                    ))}
                  </NativeSelect>
                )}
              </Field>

              {/* W6b-1 R2 — a pending region box can be taken back out whole. */}
              {group.region === null && regions.length > 0 && canRemove && !hasPrimary && (
                <Button
                  variant="ghost"
                  size="default"
                  type="button"
                  data-testid="post-where-remove"
                  data-id=""
                  className="inline-block items-stretch justify-normal gap-0 whitespace-normal h-auto py-0 hover:bg-transparent hover:text-foreground min-h-11 rounded-md border border-input px-3 text-xs font-medium text-foreground"
                  onClick={() => group.rows.forEach((row) => onRemove(row.key))}
                >
                  {t("post.where.removePlace")}
                </Button>
              )}

              {/* W6b-1 R2 — a city box appears only after its region is chosen. */}
              {(group.region !== null || regions.length === 0) &&
                cityGroups.map((cityGroup) => {
                  const head = cityGroup.rows[0]!;
                  const keys = cityGroup.rows.map((row) => row.key);
                  const isPrimary = keys.includes(PRIMARY);
                  const subCities = pick(cityGroup.city, "sub_city");
                  const cityNode = nodes.find((node) => node.id === cityGroup.city) ?? null;
                  const cityId = isPrimary ? "post-where-city" : `post-where-city-${head.key}`;
                  const cityOptions = cities.filter(
                    (node) => node.id === cityGroup.city || !takenCities.includes(node.id),
                  );
                  // W1 — sub-city boxes once a sub-city is chosen; "All of" stays on the city box.
                  const subMode =
                    cityNode !== null &&
                    subCities.length > 0 &&
                    (cityGroup.rows.length > 1 || head.subCity !== null);
                  const subLeft = subCities.some(
                    (node) => !cityGroup.rows.some((row) => row.subCity === node.id),
                  );
                  return (
                    <div
                      key={head.key}
                      data-testid="post-where-row"
                      data-key={head.key}
                      data-item={keys.includes(itemKey) ? "1" : "0"}
                      data-red={placeOf(head) === null ? "1" : "0"}
                      className={boxClass(placeOf(head) === null, false, CITY_STEP)}
                    >
                      {/* Bundle 2 P3 — the city line holds the city alone. */}
                      <div className="space-y-2">
                        {cities.length > 0 && (
                          <Field
                            id={cityId}
                            label={t(LEVEL_KEYS["city"] ?? "post.where.level.city")}
                            required={true}
                            marked={placeOf(head) === null}
                            refusal={null}
                          >
                            {(field) => (
                              <NativeSelect
                                look="form"
                                {...field}
                                data-testid={isPrimary ? "post-where-city" : "post-where-row-city"}
                                className={controlClass(false)}
                                value={cityGroup.city ?? ""}
                                onChange={(event) => onCity(keys, event.target.value || null)}
                              >
                                <option value="">{t("post.where.levelNone")}</option>
                                {cityOptions.map((node) => (
                                  <option key={node.id} value={node.id}>
                                    {nameOf(node)}
                                  </option>
                                ))}
                              </NativeSelect>
                            )}
                          </Field>
                        )}
                      </div>
                      {/* D19 — "All of <city>" is the CITY node offered beside its children.
                          At 360 the step is a left rule only, so its select keeps 200 px. */}
                      {cityNode !== null && subCities.length > 0 && !subMode && (
                        <div
                          className="space-y-1 border-s-2 border-border ps-0.5 sm:ms-4 sm:border-s-0 sm:ps-0"
                          data-testid="post-where-subcity-box"
                          data-key={head.key}
                        >
                          <Field
                            id={isPrimary ? "post-where-subcity" : `post-where-subcity-${head.key}`}
                            label={t(LEVEL_KEYS["sub_city"] ?? "post.where.level.sub_city")}
                            required={false}
                            refusal={null}
                          >
                            {(field) => (
                              <NativeSelect
                                look="form"
                                {...field}
                                data-testid={
                                  isPrimary ? "post-where-subcity" : "post-where-row-subcity"
                                }
                                className={controlClass(false)}
                                value=""
                                onChange={(event) =>
                                  onRow(head.key, { subCity: event.target.value || null })
                                }
                              >
                                <option value="" data-testid="post-where-allof">
                                  {fill(t("post.where.allOf"), { name: nameOf(cityNode) })}
                                </option>
                                {subCities.map((node) => (
                                  <option key={node.id} value={node.id}>
                                    {nameOf(node)}
                                  </option>
                                ))}
                              </NativeSelect>
                            )}
                          </Field>
                        </div>
                      )}
                      {subMode &&
                        cityNode !== null &&
                        cityGroup.rows.map((row) => {
                          const rowPrimary = row.key === PRIMARY;
                          const single = cityGroup.rows.length === 1;
                          const subId = rowPrimary
                            ? "post-where-subcity"
                            : `post-where-subcity-${row.key}`;
                          const options = subCities.filter(
                            (node) =>
                              node.id === row.subCity ||
                              !cityGroup.rows.some(
                                (other) => other.key !== row.key && other.subCity === node.id,
                              ),
                          );
                          return (
                            <div
                              key={row.key}
                              className="space-y-1 rounded-md border border-border p-2 sm:ms-4"
                              data-testid="post-where-subcity-box"
                              data-key={row.key}
                              data-item={row.key === itemKey ? "1" : "0"}
                            >
                              <Field
                                id={subId}
                                label={t(LEVEL_KEYS["sub_city"] ?? "post.where.level.sub_city")}
                                required={false}
                                refusal={null}
                              >
                                {(field) => (
                                  <NativeSelect
                                    look="form"
                                    {...field}
                                    data-testid={
                                      rowPrimary ? "post-where-subcity" : "post-where-row-subcity"
                                    }
                                    className={controlClass(false)}
                                    value={row.subCity ?? ""}
                                    onChange={(event) =>
                                      onRow(row.key, { subCity: event.target.value || null })
                                    }
                                  >
                                    {single ? (
                                      <option value="" data-testid="post-where-allof">
                                        {fill(t("post.where.allOf"), { name: nameOf(cityNode) })}
                                      </option>
                                    ) : (
                                      <option value="">{t("post.where.levelNone")}</option>
                                    )}
                                    {options.map((node) => (
                                      <option key={node.id} value={node.id}>
                                        {nameOf(node)}
                                      </option>
                                    ))}
                                  </NativeSelect>
                                )}
                              </Field>
                              {/* W6b-1 R3 — Remove only while the step holds more than one
                                  place; a lone sub-city is undone via "All of <city>". */}
                              {tickLine(row, canRemove ? () => onRemove(row.key) : null)}
                            </div>
                          );
                        })}
                      {subMode &&
                        subLeft &&
                        cityGroup.rows.every((row) => row.subCity !== null) && (
                          <div className="flex justify-end">
                            <Button
                              variant="ghost"
                              size="default"
                              type="button"
                              data-testid="post-where-add-subcity"
                              data-city={cityGroup.city ?? ""}
                              className={cn(
                                "justify-normal gap-0 whitespace-normal h-auto py-0 hover:text-foreground",
                                addClass,
                              )}
                              onClick={() => onAddSubCity(head)}
                            >
                              {t("post.where.addSubCity")}
                            </Button>
                          </div>
                        )}
                      {/* Bundle 2 P3 — the marker on its own lower line, Remove at its end. */}
                      {!subMode && tickLine(head, canRemove ? () => onRemove(head.key) : null)}
                    </div>
                  );
                })}

              {/* J — "+ Add city" at the right end, under the last city line. */}
              {room.city && (group.region !== null || regions.length === 0) && citiesLeft && (
                <div className="flex justify-end">
                  <Button
                    variant="ghost"
                    size="default"
                    type="button"
                    data-testid="post-where-add-city"
                    data-region={group.region ?? ""}
                    className={cn(
                      "justify-normal gap-0 whitespace-normal h-auto py-0 hover:text-foreground",
                      addClass,
                    )}
                    onClick={() => onAddCity(code, group.region)}
                  >
                    {t("post.where.addCity")}
                  </Button>
                </div>
              )}
            </div>
          );
        })}
      {/* Bundle 2 P2 — "+ Add region" inside the country box, below its region boxes. */}
      {addRegionButton}
    </div>
  );
}

/** A further country's box: its own market control and its own cached tree. */
function OtherCountryBox({
  code,
  rows,
  taken,
  onCountry,
  ...rest
}: {
  code: string | null;
  rows: Row[];
  taken: string[];
  onCountry: (keys: string[], code: string | null) => void;
} & Omit<Parameters<typeof CountryBox>[0], "primary" | "code" | "nodes" | "rows" | "market">) {
  const { t, entities } = useI18n();
  const markets = useOpenMarkets();
  const tree = useCountryTree(code);
  const nodes = useMemo(
    () => (tree.loadedCountry === code ? tree.nodes : []),
    [tree.loadedCountry, tree.nodes, code],
  );
  const id = `post-where-market-${rows[0]?.key ?? "x"}`;
  const market = (
    <Field
      id={id}
      label={t("post.where.marketLabel")}
      required={true}
      marked={code === null}
      refusal={null}
    >
      {(field) => (
        <NativeSelect
          look="form"
          {...field}
          data-testid="post-where-row-market"
          className={controlClass(false)}
          value={code ?? ""}
          onChange={(event) =>
            onCountry(
              rows.map((row) => row.key),
              event.target.value || null,
            )
          }
        >
          <option value="">{t("post.where.marketChoose")}</option>
          {markets.markets
            .filter((entry) => entry.code === code || !taken.includes(entry.code))
            .map((entry) => (
              <option key={entry.code} value={entry.code}>
                {entry.anchorId === null
                  ? entry.nameEn
                  : entityName(
                      "location",
                      { id: entry.anchorId, nameEn: entry.nameEn, nameAm: null },
                      entities,
                    )}
              </option>
            ))}
        </NativeSelect>
      )}
    </Field>
  );
  return (
    <CountryBox primary={false} code={code} nodes={nodes} rows={rows} market={market} {...rest} />
  );
}

export function StepWhere({
  coverage,
  refusals,
  onChange,
  listingId = null,
  pin = null,
  onPinSaved,
  ownPlace = null,
  pinCarried = false,
  onPinCarried,
  onDirectionsSaved,
  caps = null,
  invitePlaceId = null,
  textMode = "door",
  onTextChange,
  onMissing,
}: {
  /** The chosen place ids; the FIRST one is the item's own place (spec §4 C2). */
  coverage: string[];
  refusals: Refusal[];
  onChange: (coverage: string[], immediate: boolean) => void;
  /** The draft the pin belongs to; with none there is nothing to pin yet. */
  listingId?: string | null;
  /** The saved pin, so reopening the section shows the seller's own answer. */
  pin?: PinValue | null;
  /** What the door wrote, so the wizard and the buyer preview read one source. */
  onPinSaved?: (pin: PinValue | null) => void;
  /**
   * Bundle 2 Q4 — whether the leaf holds `own_place` (null while unknown: no
   * carry until it is known), and whether the pin on the draft was carried.
   */
  ownPlace?: boolean | null;
  pinCarried?: boolean;
  onPinCarried?: (carried: boolean) => void;
  /** Step 10 — the directions line the door holds, for the buyer preview. */
  onDirectionsSaved?: (directions: string | null) => void;
  /** INC-338, INC-1084 — the limits; null = not known, a null cap inside = no limit. */
  caps?: Pick<PlanCaps, "maxCities" | "maxRegions" | "maxCountries"> | null;
  /** D119 — the place the invite card named (/post only); null when none. */
  invitePlaceId?: string | null;
  /**
   * Bundle 16 turn E2b (D187) — WHERE THE TWO TEXT LINES GO. "door" (posting):
   * each line is saved on blur through the pin's own door, and says so. "form"
   * (the seller's Edit): a typed line is handed to `onTextChange` and rides the
   * form's Save, so the edit door reviews it (typed text, D177); nothing is
   * written here and no "saved" line is shown. The length and phone checks
   * stay. The pin itself still goes through its own door at once, restating
   * the lines the door holds — a street typed inside the map sheet rides with
   * the pin, as when posting (the spec's known limit).
   */
  textMode?: "door" | "form";
  onTextChange?: (text: PlaceText) => void;
  /**
   * D193 — THE MIRROR. `["coverage"]` while the item's own place is not a city
   * (the door's `required` and `cityRequired` on coverage, validate_listing_draft
   * step 6), `[]` once it is. The wizard closes Next on it; the door decides.
   */
  onMissing?: (fields: string[]) => void;
}) {
  const { t, entities, language } = useI18n();
  const markets = useOpenMarkets();
  const [pinOpen, setPinOpen] = useState(false);
  const [planOpen, setPlanOpen] = useState(false);
  /**
   * W6b-2 B3 — THE LOCATION DETAILS: one value, `listings.street_address`, for
   * every category, pin or no pin. Read once from the draft's own row; saved on
   * blur through the pin's own door (`set_listing_pin`), which keeps the pin
   * columns as they are. The door caps it at 200 and is the authority (F3).
   */
  const [note, setNote] = useState<string>(pin?.street ?? "");
  const [noteState, setNoteState] = useState<LineState>("idle");
  /** L22 — the dial's reset instant for the details line's rate refusal, when it named one. */
  const [noteUntil, setNoteUntil] = useState<string | undefined>(undefined);
  /** INC-1351 — what the details line's failed save was refused with (`code[:detail]`); null names none. */
  const [noteRefusal, setNoteRefusal] = useState<string | null>(null);
  const [pinState, setPinState] = useState<"idle" | "saved" | "removed" | "failed">("idle");
  /** INC-1351 — what the pin line's failed action was refused with (`code[:detail]`); null names none. */
  const [pinRefusal, setPinRefusal] = useState<string | null>(null);
  const failPin = (refusal: string | null) => {
    setPinRefusal(refusal);
    setPinState("failed");
  };
  /**
   * Bundle 2 step 10 (P4) — THE DIRECTIONS LINE (`listings.directions`): optional,
   * capped and sanitised as the note is, refused with contactInNote. It rides the
   * pin's own door like the note, and every call of that door restates it — a
   * call that left it out would clear it.
   */
  const [directions, setDirections] = useState<string>("");
  const [dirState, setDirState] = useState<LineState>("idle");
  const [dirUntil, setDirUntil] = useState<string | undefined>(undefined);
  /** INC-1351 — what the directions line's failed save was refused with (`code[:detail]`); null names none. */
  const [dirRefusal, setDirRefusal] = useState<string | null>(null);
  /** The values the door last held, so a save of one line never clears the other. */
  const savedText = useRef<{ street: string | null; directions: string | null }>({
    street: pin?.street ?? null,
    directions: null,
  });
  const noteRead = useRef(false);
  /** Bundle 2 Q4 — the draft's own text lines are known (a carry never overwrites them). */
  const [textKnown, setTextKnown] = useState(false);
  /**
   * INC-522 — THE STEP NEVER REPLACES NEWER TEXT WITH OLDER TEXT, AND NEVER
   * RESTATES TEXT IT COULD NOT READ. `saveCount` counts the door's successful
   * answers: a read applies its answer only when no save landed since it was
   * issued. `textUnknown` holds while no read has answered and no save has
   * landed; a seller-driven call reads the text again first (handlers read
   * the ref, never a state value a closure captured).
   */
  const saveCount = useRef(0);
  const textUnknown = useRef(true);
  /**
   * INC-526 — THE PIN AS THE DOOR LAST HELD IT. Every door call runs in the draft's
   * one queue (`pinDoorQueue`) and restates the pin and the lines from these
   * records when its job runs; a job that saved moves them before the next runs.
   */
  const pinNow = useRef<PinValue | null>(pin ?? null);
  useEffect(() => {
    pinNow.current = pin ?? null;
  }, [pin]);
  const noteSaved = () => {
    saveCount.current += 1;
    textUnknown.current = false;
  };
  const applyRead = (found: { street: string | null; directions: string | null }) => {
    savedText.current = found;
    if (found.street !== null)
      setNote((current) => (current === "" ? (found.street ?? "") : current));
    if (found.directions !== null)
      setDirections((current) => (current === "" ? (found.directions ?? "") : current));
    onDirectionsSaved?.(found.directions);
  };
  /** A read under the counter rule; false when it failed (logged by the reader, F4). */
  const readUnderCounter = async (): Promise<boolean> => {
    const issued = saveCount.current;
    let found: { street: string | null; directions: string | null };
    try {
      found = await readPlaceText(listingId as string);
    } catch {
      return false;
    }
    if (saveCount.current === issued) applyRead(found);
    textUnknown.current = false;
    // Only a successful read lets a carry run: unknown text is never overwritten.
    setTextKnown(true);
    return true;
  };
  /** Before a seller-driven call: true when the text is known (read again if not). */
  const ensureText = async (): Promise<boolean> => {
    if (!textUnknown.current) return true;
    const ok = await readUnderCounter();
    if (ok) setNoteState((current) => (current === "failed" ? "idle" : current));
    return ok;
  };
  useEffect(() => {
    if (listingId === null || noteRead.current) return;
    noteRead.current = true;
    let cancelled = false;
    const issued = saveCount.current;
    readPlaceText(listingId).then(
      (found) => {
        if (cancelled) return;
        if (saveCount.current === issued) applyRead(found);
        textUnknown.current = false;
        setTextKnown(true);
      },
      () => {
        // Logged by the reader (F4); the lines stay empty and editable.
        if (!cancelled) setNoteState("failed");
      },
    );
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [listingId]);

  /**
   * U6-C1-R3a / INC-237 — the saved area's market is known synchronously; until
   * the chain resolves nothing is chosen, and the first open market is never a
   * silent fallback.
   */
  const [country, setCountry] = useState<string | null>(() => readAreaCookie()?.country ?? null);
  const [rows, setRows] = useState<Row[]>([
    { key: PRIMARY, country: null, region: null, city: null, subCity: null },
  ]);
  const [prefilled, setPrefilled] = useState(false);
  const [marketUnresolved, setMarketUnresolved] = useState(false);
  const [guess, setGuess] = useState<GuessFacts | null>(null);
  /** W6b-1 R3 — the ticked city box; it starts on the first. */
  const [itemKey, setItemKey] = useState<string>(PRIMARY);
  /** W6b-1 R3 — what the polite live region last announced. */
  const [announce, setAnnounce] = useState("");
  /**
   * W6b-1 R4 — the last post's places: `undefined` while read, `null` for none.
   * Read only for a NEW post; after Back the draft's own places come first (W6).
   */
  const [last, setLast] = useState<LastPlaces | null | undefined>(() =>
    coverage.length > 0 ? null : undefined,
  );
  /** Bundle 4 step 18 — the saved shop or office: `undefined` while read. */
  const [sellerPlace, setSellerPlace] = useState<SellerPlace | null | undefined>(undefined);
  const [shopBusy, setShopBusy] = useState(false);
  const [shopFailed, setShopFailed] = useState(false);
  /** Cursor 8c-3a ruling 1 — what the failed shop tick was refused with (`code[:detail]`), if it named a code. */
  const [shopRefusal, setShopRefusal] = useState<string | null>(null);
  /** The seller has acted on this step; before that, nothing on screen overwrites a saved answer. */
  const touched = useRef(false);

  const tree = useCountryTree(country);
  /** INC-211 — rows are read ONLY when they belong to the market on screen (I3: memoised). */
  const nodes = useMemo(
    () => (tree.loadedCountry === country ? tree.nodes : []),
    [tree.loadedCountry, tree.nodes, country],
  );

  /**
   * Bundle 7 D3 (INC-473/474) — the draft's own places, read ONCE: `undefined`
   * while read, `null` when the draft holds none (or the read failed).
   */
  const [ownSeed, setOwnSeed] = useState<WhereSeed | null | undefined>(() =>
    coverage.length > 0 ? undefined : null,
  );
  useEffect(() => {
    if (coverage.length === 0) return;
    let cancelled = false;
    void readPlaceFacts(coverage).then((facts) => {
      if (!cancelled) setOwnSeed(facts === null ? null : whereSeed(coverage, facts));
    });
    return () => {
      cancelled = true;
    };
    // Read once per mount: `coverage` is the saved answer at seeding.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /**
   * D119 — the invite's place, read ONCE for a new post: `undefined` while read,
   * `null` when there is none (or it is unknown or switched off).
   */
  const [invite, setInvite] = useState<PlaceFact | null | undefined>(() =>
    invitePlaceId !== null && coverage.length === 0 ? undefined : null,
  );
  useEffect(() => {
    if (invitePlaceId === null || coverage.length > 0) return;
    let cancelled = false;
    void readPlaceFacts([invitePlaceId]).then((facts) => {
      if (cancelled) return;
      setInvite(facts?.find((fact) => fact.id === invitePlaceId && fact.active) ?? null);
    });
    return () => {
      cancelled = true;
    };
    // Read once per mount, like the draft's own places.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /** The guess is read ONCE per visit; it never writes the saved-area cookie. */
  useEffect(() => {
    let cancelled = false;
    void readGuess().then((found) => {
      if (!cancelled) setGuess(found);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  /** Step 18 — a draft with its own places still reads the saved place, for the tick. */
  useEffect(() => {
    if (last === undefined) return;
    let cancelled = false;
    readSellerPlace()
      .then((place) => {
        if (!cancelled) setSellerPlace(place);
      })
      .catch((error: unknown) => {
        console.error("[seller-place] read failed", error);
        if (!cancelled) setSellerPlace(null);
      });
    return () => {
      cancelled = true;
    };
    // Read once per mount, only when the last-post read below is skipped.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /** W6b-1 R4 — the last post's places are read ONCE, before any prefill settles. */
  useEffect(() => {
    if (last !== undefined) return;
    let cancelled = false;
    // Bundle 4 step 18 — the seller's saved shop or office comes first, else
    // the last post's places as before. A failed saved-place read is logged.
    void (async () => {
      let saved: LastPlaces | null = null;
      try {
        const place = await readSellerPlace();
        if (!cancelled) setSellerPlace(place);
        if (place !== null) saved = await sellerPlaceAsLast(place);
      } catch (error) {
        console.error("[seller-place] read failed", error);
        if (!cancelled) setSellerPlace(null);
      }
      // INC-1257 — a failed last-post read is no prefill: one line, the step is never held.
      let found = saved;
      if (found === null) {
        try {
          found = await readLastListingPlaces(listingId);
        } catch (error) {
          console.error("[client-error] last post places", readerFailure(error).class);
        }
      }
      if (!cancelled) setLast(found);
    })();
    return () => {
      cancelled = true;
    };
    // Read once per mount: the draft id arriving later never re-reads.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /**
   * THE MARKET PREFILL (INC-237): the draft's own places' market, else the
   * invite's place's market (D119), else the last post's market (W6b-1 R4), else
   * the saved area's country, else the edge's — nothing else.
   */
  const marketSeeded = useRef(false);
  useEffect(() => {
    if (
      marketSeeded.current ||
      markets.markets.length === 0 ||
      guess === null ||
      last === undefined ||
      ownSeed === undefined ||
      invite === undefined
    )
      return;
    const saved = readAreaCookie();
    // D3 — a draft with places of its own opens in its FIRST place's market.
    // D119 — the invite's place counts only when its market is open.
    const inviteMarket =
      invite !== null && markets.markets.some((market) => market.code === invite.country)
        ? invite.country
        : null;
    const wanted =
      ownSeed?.country ??
      inviteMarket ??
      last?.country ??
      saved?.country ??
      guess.country?.toUpperCase() ??
      null;
    const found =
      wanted === null ? undefined : markets.markets.find((market) => market.code === wanted);
    marketSeeded.current = true;
    if (found === undefined) {
      setMarketUnresolved(true);
      if (country !== null) {
        setCountry(null);
        setRows([{ key: PRIMARY, country: null, region: null, city: null, subCity: null }]);
        setPrefilled(false);
      }
      return;
    }
    setMarketUnresolved(false);
    if (found.code !== country) setCountry(found.code);
  }, [markets.markets, guess, country, last, ownSeed, invite]);

  /**
   * THE PLACE PREFILL, over the market's cached tree: the draft's own saved
   * places first (so Back shows the seller's answer, R1), else the invite's
   * place (D119), else the last post's places, else the saved node, else the
   * resolved guess.
   */
  const placeSeeded = useRef<string | null>(null);
  useEffect(() => {
    if (country === null || nodes.length === 0 || placeSeeded.current === country) return;
    if (last === undefined || ownSeed === undefined || invite === undefined) return;
    placeSeeded.current = country;
    // D3 — the draft's own places, each in its own market, in saved order.
    if (ownSeed !== null && ownSeed.country === country) {
      setRows(
        ownSeed.rows.map((row, index) => ({ key: index === 0 ? PRIMARY : newKey(), ...row })),
      );
      setItemKey(PRIMARY);
      return;
    }
    const byId = new Map(nodes.map((node) => [node.id, node]));
    const own = coverage.length > 0 ? (byId.get(coverage[0]!) ?? null) : null;
    if (own !== null) {
      const extras = coverage
        .slice(1)
        .map((id) => byId.get(id) ?? null)
        .filter((node): node is TreeNode => node !== null)
        .map((node) => ({ key: newKey(), country, ...chainOf(nodes, node) }));
      setRows([{ key: PRIMARY, country, ...chainOf(nodes, own) }, ...extras]);
      setItemKey(PRIMARY);
      return;
    }
    // D119 — the invite's place, when it is in the market on screen; a
    // country-level place picked the market above and fills nothing here.
    if (invite !== null && invite.country === country) {
      const node = byId.get(invite.id) ?? null;
      if (node !== null) {
        const chain = chainOf(nodes, node);
        if (chain.region !== null || chain.city !== null) {
          setRows([{ key: PRIMARY, country, ...chain }]);
          setItemKey(PRIMARY);
          setPrefilled(true);
          return;
        }
      }
    }
    // W6b-1 R4 — the last post's places, its item place first and ticked: every
    // one under no city limit, as many as the cap allows, and one alone while
    // the caps are not known.
    if (last !== null && last.country === country) {
      const found = last.placeIds
        .map((id) => byId.get(id) ?? null)
        .filter((node): node is TreeNode => node !== null)
        .slice(0, caps === null ? 1 : (caps.maxCities ?? undefined));
      if (found.length > 0 && found[0]!.id === last.itemId) {
        setRows(
          found.map((node, index) => ({
            key: index === 0 ? PRIMARY : newKey(),
            country,
            ...chainOf(nodes, node),
          })),
        );
        setItemKey(PRIMARY);
        setPrefilled(true);
        return;
      }
    }
    const saved = readAreaCookie();
    const savedNode =
      saved !== null && saved.country === country ? (byId.get(saved.id) ?? null) : null;
    const target =
      savedNode ??
      (guess === null
        ? null
        : resolveGuess(nodes, { ...guess, country: guess.country ?? country }));
    if (target === null) return;
    const chain = chainOf(nodes, target);
    setRows((current) => [{ key: PRIMARY, country, ...chain }, ...current.slice(1)]);
    if (chain.region !== null || chain.city !== null) setPrefilled(true);
    // `coverage` is read once, at seeding, on purpose: later edits are the seller's.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [country, nodes, guess, last, ownSeed, invite]);

  /** W6b-1 R3 — the ticked box; a tick whose box is gone falls to the first. */
  const itemRow = rows.find((row) => row.key === itemKey) ?? rows[0]!;
  const tickKey = itemRow.key;
  const itemPlace = placeOf(itemRow);

  /**
   * Bundle 2 Q4 — THE PIN CARRIES OVER, PER CATEGORY. Once the last post's places
   * are prefilled, a draft with no pin and no text lines of its own takes the
   * last post's pin, zoom, directions and details — never for an own_place leaf,
   * never over the draft's own, and only while the item place is the last one's.
   */
  const carryTried = useRef(false);
  useEffect(() => {
    if (carryTried.current || listingId === null || !textKnown || ownPlace !== false) return;
    if (last === undefined || placeSeeded.current !== country) return;
    // The prefill lands in the render after seeding; decide only once it shows.
    if (last !== null && !prefilled) return;
    carryTried.current = true;
    const from = last?.pin ?? null;
    const lines = last?.lines ?? null;
    if ((from === null && lines === null) || !prefilled || itemPlace !== last?.itemId) return;
    if (pin !== null || savedText.current.street !== null || savedText.current.directions !== null)
      return;
    if (from === null && lines !== null) {
      // A saved place with lines but no pin carries its lines alone.
      // INC-526 — the step's records move inside the queued job.
      void pinDoorQueue(listingId)(async () => {
        const answer = await clearPinAnswer(listingId, lines);
        if (answer.ok) {
          savedText.current = lines;
          pinNow.current = null;
          noteSaved();
        }
        return answer;
      }).then((answer) => {
        if (!answer.ok) {
          failPin(answer.refusal);
          return;
        }
        setNote(lines.street ?? "");
        setDirections(lines.directions ?? "");
        onDirectionsSaved?.(lines.directions);
        onPinCarried?.(true);
      });
      return;
    }
    if (from === null) return;
    const text = { street: from.street, directions: from.directions };
    const carried = {
      lat: from.lat,
      lng: from.lng,
      precision: from.precision,
      street: from.street,
      zoom: from.zoom,
    };
    // INC-526 — the step's records move inside the queued job.
    void pinDoorQueue(listingId)(async () => {
      const answer = await savePin(listingId, from.lat, from.lng, from.precision, text, from.zoom);
      if (answer.ok) {
        savedText.current = text;
        pinNow.current = carried;
        noteSaved();
      }
      return answer;
    }).then((answer) => {
      if (!answer.ok) {
        failPin(answer.refusal);
        return;
      }
      setNote(from.street ?? "");
      setDirections(from.directions ?? "");
      onDirectionsSaved?.(from.directions);
      onPinSaved?.(carried);
      onPinCarried?.(true);
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [listingId, textKnown, ownPlace, last, country, prefilled, itemPlace, pin]);

  /** Bundle 2 Q4 — a carried pin is cleared when the leaf no longer fits. */
  const dropCarried = (onDone?: () => void) => {
    if (listingId === null) return;
    // INC-526 — the step's records move inside the queued job.
    void pinDoorQueue(listingId)(async () => {
      const answer = await clearPinAnswer(listingId, { street: null, directions: null });
      if (answer.ok) {
        savedText.current = { street: null, directions: null };
        pinNow.current = null;
        noteSaved();
      }
      return answer;
    }).then((answer) => {
      if (!answer.ok) {
        failPin(answer.refusal);
        return;
      }
      setNote("");
      setDirections("");
      onDirectionsSaved?.(null);
      onPinSaved?.(null);
      onPinCarried?.(false);
      onDone?.();
    });
  };
  useEffect(() => {
    if (!pinCarried || last === undefined) return;
    if (ownPlace === true) dropCarried();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pinCarried, ownPlace, last]);

  /**
   * Bundle 4 step 17 (INC-393) — the pin, the street line and the directions
   * belong to the city of the ad's first place. When that city changes or is
   * removed, all three are cleared, carried or set by hand, and one line says
   * so. A sub-city of the same city changes nothing. A city first appearing
   * (null → city, the seeding) is not a change.
   */
  const itemCity = itemRow.city;
  const lastCity = useRef<string | null>(null);
  const [cityCleared, setCityCleared] = useState(false);
  useEffect(() => {
    const before = lastCity.current;
    lastCity.current = itemCity;
    if (before === null || before === itemCity) return;
    const holds =
      pin !== null || savedText.current.street !== null || savedText.current.directions !== null;
    if (!holds) return;
    dropCarried(() => setCityCleared(true));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [itemCity]);
  useEffect(() => {
    if (pin !== null) setCityCleared(false);
  }, [pin]);

  /** The places the rows name; the TICKED place first (the door's p_coverage[1]). */
  const desired = useMemo(() => {
    const out: string[] = [];
    const ordered = [itemRow, ...rows.filter((row) => row !== itemRow)];
    for (const row of ordered) {
      const id = placeOf(row);
      if (id !== null && !out.includes(id)) out.push(id);
    }
    return out;
  }, [rows, itemRow]);

  /**
   * U6-C1-R2 / D19 — THE ITEM'S PLACE IS ALSO WHERE IT SHOWS: the list is what
   * the rows name, written by itself. Before the seller acts, a saved answer the
   * screen could not place is never overwritten.
   */
  useEffect(() => {
    const settled = placeSeeded.current === country && country !== null;
    if (!touched.current && !settled) return;
    // D3 — before the seller acts, nothing writes until every saved place is in a row.
    if (!touched.current && coverage.some((id) => !desired.includes(id))) return;
    if (desired.length === coverage.length && desired.every((id, i) => coverage[i] === id)) return;
    // NOT an immediate save: the cascade settles through several levels; the
    // autosave sends the settled answer once, and Next saves it under the door.
    onChange(desired, false);
  }, [desired, coverage, country, onChange]);

  const act = () => {
    touched.current = true;
  };
  const patchRows = useCallback((keys: string[], patch: Partial<Row>) => {
    touched.current = true;
    setRows((current) =>
      current.map((row) => (keys.includes(row.key) ? { ...row, ...patch } : row)),
    );
  }, []);

  const hasCity = placeOf(itemRow) !== null;
  /**
   * D193 — the mirror waits for the prefill: a draft that already holds places
   * shows the placeholder row until the market and its tree have answered, and
   * in that window the step says "nothing missing" rather than closing Next on
   * a place the door already holds (the door judges a stale answer anyway, F3).
   * A fresh post (no coverage yet) is closed from the first paint.
   */
  const seeding = coverage.length > 0 && rows[0]!.country === null;
  // INC-1353 — reported inside the commit that draws the step, as Field does (field.tsx).
  useLayoutEffect(() => {
    onMissing?.(seeding || hasCity ? [] : ["coverage"]);
  }, [seeding, hasCity, onMissing]);

  // ---- R5: room at each level, counted over the rows (a pending box counts) ----
  const countryKeyOf = (row: Row) =>
    row.key === PRIMARY ? (country ?? "pending:primary") : (row.country ?? `pending:${row.key}`);
  const regionsUsed = new Set(
    rows.map((row) => `${countryKeyOf(row)}/${row.region ?? `pending:${row.key}`}`),
  ).size;
  const countriesUsed = new Set(rows.map(countryKeyOf)).size;
  // Bundle 2 P5 — several sub-cities of one city count as that one city (the door's
  // count(DISTINCT coalesce(city_id, id)), 13cb1b22:321).
  const citiesUsed = new Set(rows.map((row) => row.city ?? `pending:${row.key}`)).size;
  const cityRoom = caps !== null && (caps.maxCities === null || citiesUsed < caps.maxCities);
  const regionRoom =
    cityRoom && caps !== null && (caps.maxRegions === null || regionsUsed < caps.maxRegions);
  const countryRoom =
    regionRoom &&
    caps !== null &&
    (caps.maxCountries === null || countriesUsed < caps.maxCountries);
  const room: Room = { city: cityRoom, region: regionRoom };

  const onRegion = (keys: string[], region: string | null) => {
    if (keys.includes(PRIMARY)) setPrefilled(false);
    patchRows(keys, { region, city: null, subCity: null });
  };
  const onRow = (key: string, patch: Partial<Row>) => {
    if (key === PRIMARY) setPrefilled(false);
    patchRows([key], patch);
  };
  const onCity = (keys: string[], city: string | null) => {
    if (keys.includes(PRIMARY)) setPrefilled(false);
    touched.current = true;
    const keep = keys.includes(PRIMARY) ? PRIMARY : keys[0]!;
    setRows((current) =>
      current
        .filter((row) => row.key === keep || !keys.includes(row.key))
        .map((row) => (row.key === keep ? { ...row, city, subCity: null } : row)),
    );
    if (keys.includes(itemKey) && itemKey !== keep) setItemKey(keep);
  };
  const onTick = (key: string) => {
    act();
    setItemKey(key);
  };
  /**
   * W6b-1 R3 — ANY city box can go while more than one remains. The first box
   * anchors the item's market box, so when it goes the next box takes its key
   * (and its market becomes the step's); a removed tick moves to the first
   * remaining box, announced through the live region.
   */
  const onRemove = (key: string) => {
    if (rows.length <= 1) return;
    act();
    const rest = rows.filter((row) => row.key !== key);
    const head = rest[0]!;
    let next = rest;
    let nextTick = itemKey;
    if (key === PRIMARY) {
      const code = head.country ?? country;
      next = [{ ...head, key: PRIMARY, country: code }, ...rest.slice(1)];
      if (nextTick === head.key) nextTick = PRIMARY;
      if (code !== country) {
        placeSeeded.current = code;
        setCountry(code);
      }
    }
    if (key === tickKey) {
      nextTick = next[0]!.key;
      const id = placeOf(next[0]!);
      const node = nodes.find((entry) => entry.id === id) ?? null;
      setAnnounce(fill(t("post.where.itemMoved"), { name: node === null ? "" : nameOf(node) }));
    }
    setItemKey(nextTick);
    setRows(next);
  };
  const onAddCity = (code: string | null, region: string | null) => {
    act();
    setRows((current) => [
      ...current,
      { key: newKey(), country: code, region, city: null, subCity: null },
    ]);
  };
  const onAddSubCity = (from: Row) => {
    act();
    setRows((current) => [...current, { ...from, key: newKey(), subCity: null }]);
  };
  const onAddRegion = (code: string | null) => {
    act();
    setRows((current) => [
      ...current,
      { key: newKey(), country: code, region: null, city: null, subCity: null },
    ]);
  };
  const onAddCountry = () => {
    act();
    setRows((current) => [
      ...current,
      { key: newKey(), country: null, region: null, city: null, subCity: null },
    ]);
  };
  const onCountry = (keys: string[], code: string | null) =>
    patchRows(keys, { country: code, region: null, city: null, subCity: null });

  // ---- the boxes: the item's country first, then every further country ----
  const primaryRows = rows.filter(
    (row) => row.key === PRIMARY || (row.country !== null && row.country === country),
  );
  const otherGroups: { key: string; code: string | null; rows: Row[] }[] = [];
  for (const row of rows) {
    if (primaryRows.includes(row)) continue;
    const key = row.country ?? `pending:${row.key}`;
    const found = otherGroups.find((group) => group.key === key);
    if (found === undefined) otherGroups.push({ key, code: row.country, rows: [row] });
    else found.rows.push(row);
  }
  const takenCountries = [country, ...otherGroups.map((group) => group.code)].filter(
    (code): code is string => code !== null,
  );
  // W2 — "Add country" is not drawn when every open market is already a box.
  const countriesLeft =
    markets.markets.filter((market) => !takenCountries.includes(market.code)).length >
    otherGroups.filter((group) => group.code === null).length;

  const nameOf = (node: TreeNode) =>
    entityName(
      "location",
      { id: node.id, nameEn: node.nameEn ?? node.slug, nameAm: null },
      entities,
    );
  const chosen = desired
    .map((id) => nodes.find((node) => node.id === id) ?? null)
    .filter((node): node is TreeNode => node !== null);
  const regionsNamed = new Set(
    rows.filter((row) => placeOf(row) !== null).map((row) => `${countryKeyOf(row)}/${row.region}`),
  ).size;
  const levelCounts = {
    city: rows.filter((row) => row.city !== null && row.subCity === null).length,
    sub_city: rows.filter((row) => row.subCity !== null).length,
  };

  const coverageRefusal = refusalFor(refusals, "coverage");
  const chooseCity =
    coverageRefusal !== null &&
    (coverageRefusal.reason === "required" || coverageRefusal.reason === "cityRequired");

  /**
   * W6b-2 C3 — WHERE THE MAP OPENS: the TICKED place (its sub-city when chosen),
   * its level deciding the zoom, and a query naming it for the outline route.
   */
  const itemNode = useMemo(() => {
    const id = placeOf(itemRow);
    return id === null ? null : (nodes.find((node) => node.id === id) ?? null);
  }, [itemRow, nodes]);
  const pinPlace = useMemo<PinPlace>(() => {
    const market = nodes.find((node) => node.level === "country") ?? null;
    const centre =
      itemNode !== null && itemNode.centerLat !== null && itemNode.centerLng !== null
        ? itemNode
        : (chosen.find((node) => node.centerLat !== null && node.centerLng !== null) ?? market);
    const parent =
      itemNode !== null && itemNode.level === "sub_city" && itemRow.city !== null
        ? (nodes.find((node) => node.id === itemRow.city) ?? null)
        : null;
    const words = [itemNode, parent, market]
      .filter((node): node is TreeNode => node !== null)
      .map((node) => node.nameEn ?? node.slug);
    return {
      lat: centre?.centerLat ?? null,
      lng: centre?.centerLng ?? null,
      level:
        itemNode?.level === "sub_city" ? "sub_city" : itemNode?.level === "city" ? "city" : null,
      query: itemNode === null ? null : words.join(", "),
    };
  }, [itemNode, itemRow, chosen, nodes]);

  const primaryMarket = (
    <div className="space-y-1">
      <Field
        id="post-where-market"
        label={t("post.where.marketLabel")}
        required={true}
        marked={country === null}
        refusal={null}
      >
        {(field) =>
          markets.isLoading ? (
            <LoadingState
              label={t("post.where.marketLoading")}
              className="text-sm text-muted-foreground"
            />
          ) : markets.failed ? (
            <FailureNotice
              error={markets.failure}
              testid="post-where-market-error"
              subject={t("post.where.marketFailed")}
              onRetry={markets.retry}
              size="line"
            />
          ) : (
            <NativeSelect
              look="form"
              {...field}
              data-testid="post-where-market"
              className={controlClass(false)}
              value={country ?? ""}
              onChange={(event) => {
                const code = event.target.value || null;
                act();
                // A new market invalidates the item's cascade and every place chosen
                // in the old market; other countries' boxes keep their answers.
                const old = country;
                setCountry(code);
                setPrefilled(false);
                placeSeeded.current = code;
                setRows((current) => [
                  { key: PRIMARY, country: code, region: null, city: null, subCity: null },
                  ...current.slice(1).filter((row) => row.country === null || row.country !== old),
                ]);
              }}
            >
              {/* INC-237 — the empty choice exists whenever nothing is chosen. */}
              {country === null && <option value="">{t("post.where.marketChoose")}</option>}
              {markets.markets
                .filter(
                  (market) =>
                    market.code === country ||
                    !otherGroups.some((group) => group.code === market.code),
                )
                .map((market) => (
                  <option key={market.code} value={market.code}>
                    {market.anchorId === null
                      ? market.nameEn
                      : entityName(
                          "location",
                          { id: market.anchorId, nameEn: market.nameEn, nameAm: null },
                          entities,
                        )}
                  </option>
                ))}
            </NativeSelect>
          )
        }
      </Field>
      {marketUnresolved && country === null && (
        <p className="text-xs text-muted-foreground" data-testid="post-where-market-unresolved">
          {t("post.where.marketUnresolved")}
        </p>
      )}
      {tree.isLoading && (
        <LoadingState
          label={t("post.where.treeLoading")}
          className="text-sm text-muted-foreground"
        />
      )}
      {tree.failed && (
        <FailureNotice
          error={tree.failure}
          testid="post-where-tree-error"
          subject={t("post.where.treeFailed")}
          onRetry={tree.retry}
          size="line"
        />
      )}
    </div>
  );

  return (
    <div className="space-y-5" data-testid="post-where">
      {/* W6b-2 B1 — Box 1: where this ad is shown. */}
      <section
        className="space-y-4 rounded-lg border-2 border-primary/60 p-3"
        data-testid="post-where-shown-box"
        aria-labelledby="post-where-shown-title"
      >
        <h3 id="post-where-shown-title" className="text-sm font-semibold text-foreground">
          {t("post.where.shownBoxTitle")}
        </h3>
        <p className="text-sm text-muted-foreground" data-testid="post-where-intro">
          {t("post.where.showIntro")}
        </p>
        <p className="sr-only" aria-live="polite" data-testid="post-where-announce">
          {announce}
        </p>

        {/* R1 — the place, heading included, is the refusal's scroll target (D70/D2). */}
        <div
          id="post-coverage"
          tabIndex={-1}
          data-testid="post-where-place"
          className="scroll-mt-20 space-y-3 focus-visible:outline-none"
        >
          <p
            className="flex items-center gap-1 text-sm font-medium text-foreground"
            data-testid="post-where-heading"
          >
            <span>{t("post.where.showHeading")}</span>
            {!hasCity && <RequiredMark />}
          </p>

          <CountryBox
            primary
            code={country}
            nodes={nodes}
            rows={primaryRows}
            room={room}
            refused={coverageRefusal !== null}
            market={primaryMarket}
            itemKey={tickKey}
            canRemove={rows.length > 1}
            onTick={onTick}
            onRegion={onRegion}
            onRow={onRow}
            onCity={onCity}
            onRemove={onRemove}
            onAddCity={onAddCity}
            onAddSubCity={onAddSubCity}
            onAddRegion={onAddRegion}
          />

          {otherGroups.map((group) => (
            <OtherCountryBox
              key={group.key}
              code={group.code}
              rows={group.rows}
              taken={takenCountries}
              room={room}
              refused={false}
              itemKey={tickKey}
              canRemove={rows.length > 1}
              onTick={onTick}
              onCountry={onCountry}
              onRegion={onRegion}
              onRow={onRow}
              onCity={onCity}
              onRemove={onRemove}
              onAddCity={onAddCity}
              onAddSubCity={onAddSubCity}
              onAddRegion={onAddRegion}
            />
          ))}

          {countryRoom && countriesLeft && (
            <Button
              variant="ghost"
              size="default"
              type="button"
              data-testid="post-where-add-country"
              className={cn(
                "justify-normal gap-0 whitespace-normal h-auto py-0 hover:text-foreground",
                addClass,
              )}
              onClick={onAddCountry}
            >
              {t("post.where.addCountry")}
            </Button>
          )}

          {coverageRefusal !== null && (
            <p
              className="text-sm text-destructive"
              data-testid="post-where-refusal"
              data-choose-city={chooseCity ? "1" : "0"}
              role="alert"
            >
              {chooseCity
                ? t("post.refusal.cityRequired")
                : draftRefusalText(coverageRefusal, t, language)}
            </p>
          )}
        </div>

        {prefilled && (
          <p className="text-xs text-muted-foreground" data-testid="post-where-prefilled">
            {t("post.where.prefilled")}
          </p>
        )}

        {/* ----------------- W6b-2 B2 — the plan, in ONE line ------------------ */}
        <ul className="space-y-1" data-testid="post-where-chosen" data-count={desired.length}>
          {chosen.map((node) => (
            <li key={node.id} className="text-sm">
              <span data-testid="post-where-chosen-row" data-id={node.id}>
                {nameOf(node)}
              </span>
            </li>
          ))}
        </ul>
        <div className="space-y-1">
          <p
            className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground"
            data-testid="post-where-plan-line"
          >
            {caps === null ? (
              <span>{fill(t("post.where.planLineUnknown"), { regions: regionsNamed })}</span>
            ) : caps.maxCities === null ? (
              <span data-testid="post-where-plan-count" data-used={desired.length}>
                {fill(t("post.where.planLineNoLimit"), {
                  used: desired.length,
                  regions: regionsNamed,
                })}
              </span>
            ) : (
              <span
                data-testid="post-where-plan-count"
                data-used={desired.length}
                data-max={caps.maxCities}
              >
                {fill(t("post.where.planLine"), {
                  used: desired.length,
                  max: caps.maxCities,
                  regions: regionsNamed,
                })}
              </span>
            )}
            <Button
              variant="ghost"
              size="default"
              type="button"
              className="inline-block items-stretch justify-normal gap-0 whitespace-normal rounded-none h-auto py-0 hover:bg-transparent hover:text-foreground min-h-11 px-1 text-xs font-medium text-foreground underline underline-offset-2"
              aria-expanded={planOpen}
              onClick={() => setPlanOpen(!planOpen)}
              data-testid="post-where-plan-toggle"
            >
              {t(planOpen ? "post.where.planHide" : "post.where.planDetails")}
            </Button>
          </p>
          {planOpen && (
            <div className="space-y-1" data-testid="post-where-plan-details">
              {caps !== null && (
                <p className="text-xs text-muted-foreground" data-testid="post-where-plan">
                  {caps.maxCities === null
                    ? t("post.where.reachCaptionNoLimit")
                    : fill(t("post.where.reachCaption"), { cities: caps.maxCities })}
                </p>
              )}
              <p className="text-xs text-muted-foreground" data-testid="post-where-plan-levels">
                {fill(t("post.where.planLevels"), {
                  regions: regionsNamed,
                  cities: levelCounts.city,
                  subCities: levelCounts.sub_city,
                })}
              </p>
            </div>
          )}
        </div>
      </section>

      {/* ------------- W6b-2 B1 — Box 2: the item / service location ---------- */}
      <section
        className="space-y-3 rounded-lg border-2 border-primary/60 p-3"
        data-testid="post-where-item-box"
        aria-labelledby="post-where-item-title"
      >
        <h3 id="post-where-item-title" className="text-sm font-semibold text-foreground">
          {t("post.where.itemBoxTitleOptional")}
        </h3>
        <p className="text-sm text-foreground" data-testid="post-where-item-name">
          {itemNode === null ? t("post.where.itemNone") : nameOf(itemNode)}
        </p>

        {/* K — one explanation line; the map is offered in EVERY category. */}
        <p className="text-xs text-muted-foreground" data-testid="post-where-item-help">
          {t("post.where.itemHelp")}
        </p>

        {listingId === null ? (
          <p className="text-xs text-muted-foreground" data-testid="post-where-pin-later">
            {t("post.where.pinLater")}
          </p>
        ) : (
          <div className="space-y-2">
            {/* Turn S6-4 (row 77) — drawn while the pin sheet is open too: hiding it moved the
                page under the sheet. The sheet's own line is post-pin-sheet-position. */}
            <p
              className="text-sm text-foreground"
              data-testid="post-pin-position"
              data-lat={pin === null ? "" : pin.lat.toFixed(5)}
              data-lng={pin === null ? "" : pin.lng.toFixed(5)}
            >
              {pin === null
                ? t("post.pin.none")
                : fill(t("post.pin.at"), {
                    lat: pin.lat.toFixed(5),
                    lng: pin.lng.toFixed(5),
                  })}
            </p>
            {cityCleared && pin === null && (
              <p
                className="text-xs text-muted-foreground"
                data-testid="post-where-pin-city-cleared"
              >
                {t("post.pin.clearedCityChanged")}
              </p>
            )}
            <div className="flex flex-wrap gap-2">
              {pinCarried && pin !== null && (
                <p
                  className="w-full text-xs text-muted-foreground"
                  data-testid="post-where-pin-carried"
                >
                  {t("post.pin.fromLastPost")}
                </p>
              )}
              <Button
                variant="ghost"
                size="default"
                type="button"
                className="inline-block items-stretch justify-normal gap-0 whitespace-normal font-[number:inherit] h-auto hover:bg-transparent hover:text-foreground min-h-11 rounded-md border border-input px-3 py-2 text-sm text-foreground"
                aria-haspopup="dialog"
                onClick={() => {
                  setPinState("idle");
                  setPinOpen(true);
                }}
                data-testid="post-where-pin-open"
              >
                {t(pin === null ? "post.pin.open" : "post.pin.change")}
              </Button>
              {pin !== null && (
                <Button
                  variant="ghost"
                  size="default"
                  type="button"
                  className="inline-block items-stretch justify-normal gap-0 whitespace-normal font-[number:inherit] h-auto hover:text-destructive min-h-11 rounded-md border border-destructive/50 px-3 py-2 text-sm text-destructive hover:bg-destructive/10"
                  onClick={() => {
                    if (pinCarried) {
                      dropCarried();
                      setPinState("removed");
                      return;
                    }
                    // PW-40 — Remove clears the details with the pin; the
                    // directions line is restated so it is kept (step 10).
                    void (async () => {
                      // INC-526 — built and sent when its turn in the queue comes.
                      const outcome = await pinDoorQueue(listingId)(async () => {
                        // INC-522 (A2) — never restate directions the step has not read.
                        if (!(await ensureText())) return { refusal: null };
                        const kept = savedText.current.directions;
                        const answer = await clearPinAnswer(listingId, {
                          street: null,
                          directions: kept,
                        });
                        if (!answer.ok) return { refusal: answer.refusal };
                        savedText.current = { street: null, directions: kept };
                        pinNow.current = null;
                        noteSaved();
                        return "removed" as const;
                      });
                      if (outcome === "removed") {
                        onPinSaved?.(null);
                        setNote("");
                        setPinState("removed");
                      } else failPin(outcome.refusal);
                    })();
                  }}
                  data-testid="post-pin-remove"
                >
                  {t("post.pin.remove")}
                </Button>
              )}
            </div>
            {/* K — after Save, the small map exactly as buyers see it. */}
            {pin !== null && !pinOpen && (
              <div data-testid="post-where-pin-preview">
                <Suspense
                  fallback={
                    <MapFrame precision={pin.precision}>
                      <p className="text-xs text-muted-foreground">{t("post.pin.title")}</p>
                    </MapFrame>
                  }
                >
                  <MapPreview
                    lat={pin.lat}
                    lng={pin.lng}
                    precision={pin.precision}
                    zoom={pin.zoom ?? null}
                  />
                </Suspense>
              </div>
            )}
            {pinState === "saved" && (
              <p className="text-sm text-foreground" data-testid="post-pin-saved">
                {t("post.pin.saved")}
              </p>
            )}
            {pinState === "removed" && (
              <p className="text-sm text-foreground" data-testid="post-pin-removed">
                {t("post.pin.removed")}
              </p>
            )}
            {pinState === "failed" && (
              <p className="text-sm text-destructive" data-testid="post-pin-error">
                {pinRefusal === null
                  ? t("post.pin.saveFailed")
                  : draftRefusalText(pinRefusal, t, language)}
              </p>
            )}
            {(pin !== null || note.trim() !== "") && sellerPlace !== undefined && (
              <div className="space-y-1">
                <Field
                  id="post-where-shop"
                  label={t("post.where.shopTick")}
                  required={false}
                  refusal={null}
                  layout="choice"
                >
                  {(field) => (
                    <input
                      type="checkbox"
                      {...field}
                      className="size-5"
                      data-testid="post-where-shop"
                      disabled={shopBusy}
                      checked={
                        sellerPlace !== null &&
                        sellerPlace.locationId === itemPlace &&
                        (sellerPlace.pin?.lat.toFixed(5) ?? null) ===
                          (pin?.lat.toFixed(5) ?? null) &&
                        (sellerPlace.pin?.lng.toFixed(5) ?? null) ===
                          (pin?.lng.toFixed(5) ?? null) &&
                        sellerPlace.street === savedText.current.street &&
                        sellerPlace.directions === savedText.current.directions
                      }
                      onChange={(event) => {
                        const on = event.target.checked;
                        setShopBusy(true);
                        setShopFailed(false);
                        setShopRefusal(null);
                        void (on ? saveSellerPlace(listingId) : clearSellerPlace())
                          .then(async (answer) => {
                            if (!answer.ok) {
                              setShopRefusal(answer.refusal);
                              setShopFailed(true);
                              return;
                            }
                            setSellerPlace(on ? await readSellerPlace() : null);
                          })
                          .catch((error: unknown) => {
                            console.error("[seller-place] reread failed", error);
                            setShopRefusal(null);
                            setShopFailed(true);
                          })
                          .finally(() => setShopBusy(false));
                      }}
                    />
                  )}
                </Field>
                {shopFailed && (
                  <p className="text-sm text-destructive" data-testid="post-where-shop-error">
                    {shopRefusal === null
                      ? t("post.where.shopFailed")
                      : draftRefusalText(shopRefusal, t, language)}
                  </p>
                )}
              </div>
            )}
            {pinOpen && (
              <Suspense
                fallback={
                  <p className="text-xs text-muted-foreground">{t("post.pin.searching")}</p>
                }
              >
                <MapPinDropper
                  saved={pin}
                  place={pinPlace}
                  note={note}
                  onNote={setNote}
                  onClose={() => setPinOpen(false)}
                  onSave={async (value) => {
                    const typed = sanitizeDetails(note);
                    // INC-526 — the lines it restates are read when its turn in the queue comes.
                    const outcome = await pinDoorQueue(listingId)(async () => {
                      // INC-522 (A2) — read the text again while it is unknown.
                      const wasUnknown = textUnknown.current;
                      if (!(await ensureText()))
                        return { answer: PIN_NOT_SAVED, readFailed: true, street: null };
                      const street =
                        typed === "" && wasUnknown ? (savedText.current.street ?? "") : typed;
                      const text = {
                        street: street === "" ? null : street,
                        directions: savedText.current.directions,
                      };
                      const answer = await savePin(
                        listingId,
                        value.lat,
                        value.lng,
                        value.precision,
                        text,
                        value.zoom,
                      );
                      if (answer.ok) {
                        savedText.current = text;
                        pinNow.current = { ...value, street: text.street };
                        noteSaved();
                      }
                      return { answer, readFailed: false, street: text.street };
                    });
                    if (outcome.readFailed) {
                      failPin(null);
                      return outcome.answer;
                    }
                    if (outcome.answer.ok) {
                      // A pin the seller sets is the draft's own (Q4).
                      onPinCarried?.(false);
                      onPinSaved?.({ ...value, street: outcome.street });
                      setPinState("saved");
                      setPinOpen(false);
                    }
                    // INC-1341 — a refusal rides back to the sheet, which words it by its code.
                    return outcome.answer;
                  }}
                />
              </Suspense>
            )}
          </div>
        )}

        {/* Bundle 2 step 10 (P4) — the directions line, above the details. */}
        <div className="space-y-1">
          <Field
            id="post-where-directions"
            label={t("post.where.directionsField")}
            required={false}
            refusal={lineRefusal("directions", dirState)}
            family={DIRECTIONS_REFUSALS}
            refusalValues={{ max: DETAILS_MAX }}
            refusalTestId={`post-where-directions-${dirState}`}
            hint={<p className="text-xs text-muted-foreground">{t("post.where.directionsHelp")}</p>}
          >
            {(field) => (
              <input
                {...field}
                data-testid="post-where-directions"
                className={controlClass(dirState === "contact" || dirState === "long")}
                value={directions}
                disabled={listingId === null}
                onChange={(event) => {
                  setDirections(event.target.value);
                  // Flagged as typed; the door stays the authority (F3).
                  setDirState(looksLikeContact(event.target.value) ? "contact" : "idle");
                  // Turn E2b — in form mode the typed line is the form's at once.
                  if (textMode === "form")
                    onTextChange?.({ street: note, directions: event.target.value });
                }}
                onBlur={() => {
                  if (listingId === null) return;
                  const clean = sanitizeDetails(directions);
                  if (clean.length > DETAILS_MAX) {
                    setDirState("long");
                    return;
                  }
                  if (looksLikeContact(clean)) {
                    setDirState("contact");
                    return;
                  }
                  if (textMode === "form") {
                    // Turn E2b — the tidied line rides the form's Save; nothing is written here.
                    onTextChange?.({ street: sanitizeDetails(note), directions: clean });
                    setDirState("idle");
                    return;
                  }
                  setDirState("busy");
                  void (async () => {
                    // INC-526 — the street and the pin it restates are read when its turn comes.
                    const outcome = await pinDoorQueue(listingId)(async () => {
                      // INC-522 (A2) — read the text again while it is unknown.
                      const wasUnknown = textUnknown.current;
                      if (!(await ensureText()))
                        return {
                          answer: "failed" as const,
                          directions: null,
                          until: undefined,
                          refusal: undefined,
                        };
                      const own = clean === "" && wasUnknown ? savedText.current.directions : clean;
                      const text = {
                        street: savedText.current.street,
                        directions: own === null || own === "" ? null : own,
                      };
                      const { answer, until, refusal } = await savePlaceTextAnswer(
                        listingId,
                        text,
                        pinNow.current,
                      );
                      if (answer === "saved") {
                        savedText.current = text;
                        noteSaved();
                      }
                      return { answer, directions: text.directions, until, refusal };
                    });
                    if (outcome.answer === "saved") onDirectionsSaved?.(outcome.directions);
                    setDirUntil(outcome.until);
                    setDirRefusal(outcome.refusal ?? null);
                    setDirState(outcome.answer === "contactInNote" ? "contact" : outcome.answer);
                  })();
                }}
              />
            )}
          </Field>
          {dirState === "saved" && (
            <p className="text-xs text-muted-foreground" data-testid="post-where-directions-saved">
              {t("post.where.directionsSaved")}
            </p>
          )}
          {(dirState === "failed" || dirState === "rateLimited") && (
            <p
              className="text-xs text-destructive"
              role="alert"
              data-testid="post-where-directions-failed"
            >
              {dirState === "rateLimited"
                ? draftRateText(dirUntil, t, language)
                : dirRefusal === null
                  ? t("post.where.directionsFailed")
                  : draftRefusalText(dirRefusal, t, language)}
            </p>
          )}
        </div>

        {/* W6b-2 B3 — the location details, for every category. */}
        <div className="space-y-1">
          <Field
            id="post-where-details"
            label={t("post.where.detailsLabel")}
            required={false}
            refusal={lineRefusal("details", noteState)}
            family={DETAILS_REFUSALS}
            refusalValues={{ max: DETAILS_MAX }}
            refusalTestId={`post-where-details-${noteState}`}
            hint={<p className="text-xs text-muted-foreground">{t("post.where.detailsHelp")}</p>}
          >
            {(field) => (
              <input
                {...field}
                data-testid="post-where-details"
                className={controlClass(noteState === "contact" || noteState === "long")}
                value={note}
                disabled={listingId === null}
                onChange={(event) => {
                  setNote(event.target.value);
                  // Part D — flagged as typed; the door stays the authority (F3).
                  setNoteState(looksLikeContact(event.target.value) ? "contact" : "idle");
                  // Turn E2b — in form mode the typed line is the form's at once.
                  if (textMode === "form")
                    onTextChange?.({ street: event.target.value, directions });
                }}
                onBlur={() => {
                  if (listingId === null) return;
                  const clean = sanitizeDetails(note);
                  if (clean.length > DETAILS_MAX) {
                    setNoteState("long");
                    return;
                  }
                  if (looksLikeContact(clean)) {
                    setNoteState("contact");
                    return;
                  }
                  if (textMode === "form") {
                    // Turn E2b — the tidied line rides the form's Save; nothing is written here.
                    onTextChange?.({ street: clean, directions: sanitizeDetails(directions) });
                    setNoteState("idle");
                    return;
                  }
                  setNoteState("busy");
                  void (async () => {
                    // INC-526 — the directions and the pin it restates are read when its turn comes.
                    const outcome = await pinDoorQueue(listingId)(async () => {
                      // INC-522 (A2) — read the text again while it is unknown.
                      const wasUnknown = textUnknown.current;
                      if (!(await ensureText())) {
                        return {
                          answer: "failed" as const,
                          street: null,
                          pin: null,
                          until: undefined,
                          refusal: undefined,
                        };
                      }
                      const own = clean === "" && wasUnknown ? savedText.current.street : clean;
                      const street = own === null || own === "" ? null : own;
                      const text = { street, directions: savedText.current.directions };
                      const pinAtSend = pinNow.current;
                      const { answer, until, refusal } = await savePlaceTextAnswer(
                        listingId,
                        text,
                        pinAtSend,
                      );
                      if (answer === "saved") {
                        savedText.current = text;
                        if (pinAtSend !== null) pinNow.current = { ...pinAtSend, street };
                        noteSaved();
                      }
                      return { answer, street, pin: pinAtSend, until, refusal };
                    });
                    setNoteUntil(outcome.until);
                    setNoteRefusal(outcome.refusal ?? null);
                    setNoteState(outcome.answer === "contactInNote" ? "contact" : outcome.answer);
                    if (outcome.answer === "saved" && outcome.pin !== null) {
                      onPinSaved?.({ ...outcome.pin, street: outcome.street });
                    }
                  })();
                }}
              />
            )}
          </Field>
          {noteState === "saved" && (
            <p className="text-xs text-muted-foreground" data-testid="post-where-details-saved">
              {t("post.where.detailsSaved")}
            </p>
          )}
          {(noteState === "failed" || noteState === "rateLimited") && (
            <p
              className="text-xs text-destructive"
              role="alert"
              data-testid="post-where-details-failed"
            >
              {noteState === "rateLimited"
                ? draftRateText(noteUntil, t, language)
                : noteRefusal === null
                  ? t("post.where.detailsFailed")
                  : draftRefusalText(noteRefusal, t, language)}
            </p>
          )}
        </div>
      </section>
    </div>
  );
}

export default StepWhere;
