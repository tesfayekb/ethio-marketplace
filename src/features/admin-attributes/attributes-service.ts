import { readFailed } from "@/lib/reader-failure";
import {
  readScope,
  readScopeObject,
  scopeObject,
  scopeText,
  type MarketScope,
} from "@/lib/market-scope";
import { compareCodes } from "@/lib/reader-locale";
import { supabase } from "@/integrations/supabase/client";
import { shapeCondition, type VisibleWhen } from "@/features/posting/visible-when";
import type { Json } from "@/integrations/supabase/types";

import type { NumberFieldsValue, TextFieldsValue } from "./components/attribute-v2-fields";
import { PAGE_ROWS, readAllPages } from "@/lib/read-all-pages";
import { compareNames } from "@/lib/name-collator";
import { rpc } from "@/lib/supabase-door";
import { answeredId } from "@/lib/answered-id";

/**
 * C3c — THE ATTRIBUTE LIBRARY client seam.
 *
 * Every read and write below is a SECURITY DEFINER RPC landed by C3b/C3c that
 * re-checks `has_permission(auth.uid(), 'categories', …)` and, for the
 * destructive verbs, `require_step_up_if_needed(...)` server-side (laws E7 /
 * F3). The browser never touches `public.attributes` or
 * `public.category_attribute_links`: both carry a `no client access` policy.
 *
 * Law F4 — no phantom success: every error is thrown, never swallowed.
 */

/** The select-family types are the ones that carry an options list. */
export const OPTION_TYPES = ["single_select", "multi_select"] as const;
/** The live CHECK set on public.attributes.attr_type (C3b) — the only legal vocabulary. */
export const ATTRIBUTE_TYPES = [
  "text",
  "number",
  "single_select",
  "multi_select",
  "boolean",
  "date",
  "range",
] as const;
export type AttributeType = (typeof ATTRIBUTE_TYPES)[number];

export function typeHasOptions(attrType: string): boolean {
  return (OPTION_TYPES as readonly string[]).includes(attrType);
}

/**
 * DEC-045 — an option is a VALUE plus, for a dependent definition, the PARENT
 * value it belongs to. A flat list is the same shape with `parent === ""`.
 */
export interface AttributeOption {
  value: string;
  labelEn: string;
  labelAm: string;
  parent: string;
  /**
   * DEC-050 L3b — the v2 option cells. Every one is OPTIONAL and preserved
   * verbatim by the reader and the writer: INC-188 was the console dropping
   * them on every save.
   */
  active?: boolean;
  bounds?: Record<string, { min?: string; max?: string }>;
  aliases?: string[];
  /**
   * DEC-057 — option-conditioned allowed values: `{ "<select key>": ["value"] }`.
   * Written only when non-empty; the door judges target, co-linkage and values.
   */
  allowed?: Record<string, string[]>;
  /** LWM part 2 — which countries are offered this answer; absent is every country, as stored. */
  markets?: MarketScope;
}

export function optionValues(options: AttributeOption[]): string[] {
  return options.map((option) => option.value);
}

/** An option READS as its English label; the stored value is the fallback. */
export function optionLabel(option: AttributeOption): string {
  return option.labelEn.trim() === "" ? option.value : option.labelEn;
}

/**
 * DEC-045b PART B — the library's Options expansion, as ONE string.
 *
 * A flat definition reads "seagull · dolphin". A DEPENDENT one is grouped by
 * the parent value it hangs under: "byd: seagull · dolphin — toyota: corolla".
 * Never the raw objects: stringifying them is what produced "[object Object]".
 */
export function describeOptions(options: AttributeOption[]): string {
  const groups: { parent: string; labels: string[] }[] = [];
  for (const option of options) {
    const group = groups.find((entry) => entry.parent === option.parent);
    if (group) group.labels.push(optionLabel(option));
    else groups.push({ parent: option.parent, labels: [optionLabel(option)] });
  }
  return groups
    .map((group) =>
      group.parent === ""
        ? group.labels.join(" · ")
        : `${group.parent}: ${group.labels.join(" · ")}`,
    )
    .join(" — ");
}

export interface AttributeRow {
  id: string;
  attrKey: string;
  nameEn: string;
  attrType: string;
  options: AttributeOption[];
  helpTextEn: string | null;
  /** How many categories link this definition (the blast radius). */
  usageCount: number;
  /** DEC-045 — the key of the single_select definition this one depends on. */
  dependsOnKey: string | null;
  /* DEC-050 — the v2 cells; every one nullable, the door's CHECKs authoritative. */
  helpTextAm: string | null;
  unit: string | null;
  /** Bundle 5 C6 — the Amharic unit. */
  unitAm: string | null;
  minBound: string | null;
  maxBound: string | null;
  decimals: number | null;
  format: string | null;
  preset: string | null;
  maxLength: number | null;
  /** LWM part 2 — which countries are asked the question. */
  markets: MarketScope;
}

/**
 * The options JSON is either a plain list of strings (a flat definition) or a
 * list of `{value,label_en,label_am,parent}` objects (a dependent one). Both
 * read into the same shape; anything else reads empty.
 */
function toOptionList(raw: unknown): AttributeOption[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .map((entry): AttributeOption => {
      if (typeof entry === "string") {
        return { value: entry, labelEn: "", labelAm: "", parent: "" };
      }
      if (entry !== null && typeof entry === "object" && "value" in entry) {
        const record = entry as Record<string, unknown>;
        const text = (name: string) =>
          typeof record[name] === "string" ? (record[name] as string) : "";
        const option: AttributeOption = {
          value: String(record["value"] ?? ""),
          labelEn: text("label_en"),
          labelAm: text("label_am"),
          parent: text("parent"),
        };
        /* DEC-050 L3b — the v2 cells round-trip verbatim (INC-188). */
        if (typeof record["active"] === "boolean") option.active = record["active"] as boolean;
        const aliases = record["aliases"];
        if (Array.isArray(aliases)) {
          option.aliases = aliases.filter((alias): alias is string => typeof alias === "string");
        }
        const bounds = record["bounds"];
        if (bounds !== null && typeof bounds === "object" && !Array.isArray(bounds)) {
          const read: Record<string, { min?: string; max?: string }> = {};
          for (const [target, raw] of Object.entries(bounds as Record<string, unknown>)) {
            if (raw === null || typeof raw !== "object" || Array.isArray(raw)) continue;
            const cell = raw as Record<string, unknown>;
            const bound: { min?: string; max?: string } = {};
            if (cell["min"] !== undefined && cell["min"] !== null) bound.min = String(cell["min"]);
            if (cell["max"] !== undefined && cell["max"] !== null) bound.max = String(cell["max"]);
            read[target] = bound;
          }
          option.bounds = read;
        }
        /* DEC-057 — `allowed` round-trips verbatim, read only when it is a map. */
        const allowed = record["allowed"];
        if (allowed !== null && typeof allowed === "object" && !Array.isArray(allowed)) {
          const read: Record<string, string[]> = {};
          for (const [target, raw] of Object.entries(allowed as Record<string, unknown>)) {
            if (!Array.isArray(raw)) continue;
            read[target] = raw.filter((value): value is string => typeof value === "string");
          }
          option.allowed = read;
        }
        const markets = readScopeObject(record["markets"]);
        if (markets.mode !== "every") option.markets = markets;
        return option;
      }
      return { value: "", labelEn: "", labelAm: "", parent: "" };
    })
    .filter((entry) => entry.value !== "");
}

export async function listAttributes(): Promise<AttributeRow[]> {
  // INC-452 — every page, asked for after the last attr_key (unique): never by position.
  const data = await readAllPages(
    (after, limit) => {
      const query = supabase.rpc("admin_list_attributes").order("attr_key").limit(limit);
      return after === null ? query : query.gt("attr_key", after);
    },
    (row) => row.attr_key,
  );
  return data.map((row) => ({
    id: row.id,
    attrKey: row.attr_key,
    nameEn: row.name_en,
    attrType: row.attr_type,
    options: toOptionList(row.options),
    helpTextEn: row.help_text_en ?? null,
    usageCount: Number(row.usage_count ?? 0),
    dependsOnKey: row.depends_on_key ?? null,
    // DEC-050 L3a-mig — the reader returns the v2 cells, so the editor can
    // pre-fill them; without the prefill an UPDATE would erase them.
    helpTextAm: row.help_text_am ?? null,
    unit: row.unit ?? null,
    unitAm: row.unit_am ?? null,
    minBound: row.min_bound ?? null,
    maxBound: row.max_bound ?? null,
    decimals: row.decimals === null || row.decimals === undefined ? null : Number(row.decimals),
    format: row.format ?? null,
    preset: row.preset ?? null,
    maxLength:
      row.max_length === null || row.max_length === undefined ? null : Number(row.max_length),
    markets: readScope(row.markets),
  }));
}

/**
 * DEC-050 L3a — Amharic option coverage, once for the whole library, through
 * `admin_attribute_option_coverage` (its own door; the page reads it only for a
 * viewer who may call it, E7).
 */
export interface OptionCoverage {
  attributeId: string;
  attrKey: string;
  total: number;
  withAm: number;
}

export async function listOptionCoverage(): Promise<OptionCoverage[]> {
  const data = await readAllPages(
    (after, limit) => {
      const query = supabase.rpc("admin_attribute_option_coverage").order("attr_key").limit(limit);
      return after === null ? query : query.gt("attr_key", after);
    },
    (row) => row.attr_key,
  );
  return data.map((row) => ({
    attributeId: row.attribute_id,
    attrKey: row.attr_key,
    // The function COALESCEs both counts (admin_attribute_option_coverage): neither is ever null.
    total: Number(row.options_total),
    withAm: Number(row.options_with_am),
  }));
}

export interface UpsertAttributeInput {
  id: string | null;
  attrKey: string;
  nameEn: string;
  attrType: string;
  options: AttributeOption[];
  helpTextEn: string;
  dependsOnKey: string | null;
  /* DEC-050 L3a — every v2 cell reaches the door; empty is null. */
  helpTextAm: string;
  unit: string | null;
  /** Bundle 5 C6 — "" clears the stored Amharic unit; null leaves it as it is. */
  unitAm: string | null;
  minBound: string | null;
  maxBound: string | null;
  decimals: number | null;
  format: string | null;
  preset: string | null;
  maxLength: number | null;
  markets: MarketScope;
}

/**
 * DEC-050 L3b — THE STRICT OPTION RECORD (fixes INC-188).
 *
 * Every option writes the four identity/label cells plus `active` only when
 * false, and `bounds`/`aliases` only when non-empty — exactly the shape
 * `attr_option_norm_v2` normalises to, so a save with no edits is a no-op on
 * the row. The old writer emitted bare strings (or `{value,parent}`), which is
 * what erased labels, aliases and bounds on every console save.
 */
export function toOptionsJson(options: AttributeOption[]): unknown[] {
  return options.map((option) => {
    const record: Record<string, unknown> = {
      value: option.value.trim(),
      label_en: option.labelEn.trim(),
      label_am: option.labelAm.trim(),
      parent: option.parent.trim(),
    };
    if (option.active === false) record["active"] = false;
    const bounds = Object.entries(option.bounds ?? {}).filter(
      ([, bound]) => bound.min !== undefined || bound.max !== undefined,
    );
    if (bounds.length > 0) record["bounds"] = Object.fromEntries(bounds);
    const aliases = (option.aliases ?? []).map((alias) => alias.trim()).filter((a) => a !== "");
    if (aliases.length > 0) record["aliases"] = aliases;
    /* DEC-057 — `allowed` is written only when it constrains something. */
    const allowed = Object.entries(option.allowed ?? {}).filter(([, values]) => values.length > 0);
    if (allowed.length > 0) record["allowed"] = Object.fromEntries(allowed);
    /* The door keeps a stored answer's countries when a record names none (INC-1965): null clears. */
    if (option.markets !== undefined) record["markets"] = scopeObject(option.markets);
    return record;
  });
}

export async function upsertAttribute(input: UpsertAttributeInput): Promise<string> {
  const { data, error } = await rpc("admin_upsert_attribute", {
    p_id: input.id,
    p_attr_key: input.attrKey,
    p_name_en: input.nameEn,
    p_attr_type: input.attrType,
    p_options:
      typeHasOptions(input.attrType) && input.options.length > 0
        ? (toOptionsJson(input.options) as never)
        : null,
    p_help_text_en: input.helpTextEn.trim() === "" ? null : input.helpTextEn,
    p_depends_on: input.dependsOnKey,
    p_help_text_am: input.helpTextAm.trim() === "" ? null : input.helpTextAm.trim(),
    p_unit: input.unit,
    p_unit_am: input.unitAm,
    p_min_bound: input.minBound,
    p_max_bound: input.maxBound,
    p_decimals: input.decimals,
    p_format: input.format,
    p_preset: input.preset,
    p_max_length: input.maxLength,
    p_markets: scopeText(input.markets),
  });
  if (error) throw readFailed(error);
  return answeredId("admin_upsert_attribute", data);
}

export async function deleteAttribute(input: { id: string; confirmKey: string }): Promise<void> {
  const { error } = await rpc("admin_delete_attribute", {
    p_id: input.id,
    p_confirm_key: input.confirmKey,
  });
  if (error) throw readFailed(error);
}

export interface MergeCounts {
  moved: number;
  folded: number;
  removed: number;
}

export async function mergeAttributes(input: {
  targetId: string;
  sourceIds: string[];
}): Promise<MergeCounts> {
  const { data, error } = await supabase.rpc("admin_merge_attributes", {
    p_target: input.targetId,
    p_sources: input.sourceIds,
  });
  if (error) throw readFailed(error);
  const counts = (data ?? {}) as Record<string, number>;
  return {
    moved: Number(counts.moved ?? 0),
    folded: Number(counts.folded ?? 0),
    removed: Number(counts.removed ?? 0),
  };
}

/* ------------------------- per-category link manager ---------------------- */

export interface AttributeLink {
  linkId: string;
  attributeId: string;
  attrKey: string;
  nameEn: string;
  attrType: string;
  options: AttributeOption[];
  isRequired: boolean;
  isFilterable: boolean;
  displayOrder: number;
  /** 1..3 when the attribute shows on the listing card, null otherwise. */
  cardRank: number | null;
  factRank: number | null;
  /** DEC-045 — the parent definition's key, or null for a flat attribute. */
  dependsOnKey: string | null;
  allowedOptions: string[] | null;
  defaultValue: unknown | null;
  visibleWhen: VisibleWhen | null;
  /** LWM part 2 — the link's own countries, the question's, and its say in the line of examples. */
  markets: MarketScope;
  questionMarkets: MarketScope;
  exampleUse: ExampleUse;
}

/** Whether the category's line of examples is taken from this question; "" leaves it to the site. */
export type ExampleUse = "" | "lead" | "never";

function exampleUseOf(value: string | null): ExampleUse {
  return value === "lead" || value === "never" ? value : "";
}

export type { VisibleWhen };
export type LinkCellName = "allowed_options" | "default_value" | "visible_when";

export async function listCategoryLinks(
  categoryId: string,
  pageRows: number = PAGE_ROWS,
): Promise<AttributeLink[]> {
  // INC-459 — paged after the last link_id (category_attribute_links.id, the
  // PRIMARY KEY), then sorted back to the door's order: display order, name.
  const pages = await readAllPages(
    (after, limit) => {
      const query = supabase
        .rpc("admin_list_category_attribute_links", { p_category_id: categoryId })
        .order("link_id")
        .limit(limit);
      return after === null ? query : query.gt("link_id", after);
    },
    (row) => row.link_id,
    pageRows,
  );
  const data = [...pages].sort(
    (a, b) =>
      Number(a.display_order ?? 0) - Number(b.display_order ?? 0) ||
      compareNames(a.name_en, b.name_en) ||
      compareCodes(a.link_id, b.link_id),
  );
  // The additive M2 cell may be absent until its final migration applies.
  return data.map((storedRow) => {
    const row: typeof storedRow & { fact_rank?: number | null } = storedRow;
    return {
      linkId: row.link_id,
      attributeId: row.attribute_id,
      attrKey: row.attr_key,
      nameEn: row.name_en,
      attrType: row.attr_type,
      options: toOptionList(row.options),
      isRequired: row.is_required,
      isFilterable: row.is_filterable,
      displayOrder: Number(row.display_order ?? 0),
      cardRank: row.card_rank === null ? null : Number(row.card_rank),
      factRank:
        row.fact_rank === null || row.fact_rank === undefined ? null : Number(row.fact_rank),
      dependsOnKey: row.depends_on_key ?? null,
      allowedOptions: row.allowed_options ?? null,
      defaultValue: row.default_value ?? null,
      visibleWhen: shapeCondition(row.visible_when),
      markets: readScope(row.markets),
      questionMarkets: readScope(row.question_markets),
      exampleUse: exampleUseOf(row.example_use),
    };
  });
}

export async function linkAttribute(input: {
  categoryId: string;
  attributeId: string;
  isRequired: boolean;
  isFilterable: boolean;
  displayOrder: number | null;
  allowedOptions?: string[];
  defaultValue?: unknown;
  visibleWhen?: VisibleWhen;
}): Promise<string> {
  const { data, error } = await rpc("admin_link_attribute", {
    p_category_id: input.categoryId,
    p_attribute_id: input.attributeId,
    p_is_required: input.isRequired,
    p_is_filterable: input.isFilterable,
    p_display_order: input.displayOrder,
    p_allowed_options: input.allowedOptions ?? null,
    p_default_value: (input.defaultValue ?? null) as Json,
    p_visible_when: (input.visibleWhen ?? null) as Json,
  });
  if (error) throw readFailed(error);
  return answeredId("admin_link_attribute", data);
}

/**
 * FIX-SCAN-1 ISSUE 1 — ONE ATOMIC WRITE FOR THE LINK FLAGS.
 *
 * Toggling Required/Filterable used to unlink then relink: a failure between
 * the two LOST the link, and the fresh row dropped `card_rank`. The definer
 * RPC updates the two flags in place; ordering and the card setting are never
 * touched.
 */
export async function updateAttributeLink(input: {
  linkId: string;
  isRequired?: boolean;
  isFilterable?: boolean;
  allowedOptions?: string[];
  defaultValue?: unknown;
  visibleWhen?: VisibleWhen;
  clearCells?: LinkCellName[];
  markets?: MarketScope;
  exampleUse?: ExampleUse;
}): Promise<void> {
  const { error } = await rpc("admin_update_attribute_link", {
    p_link_id: input.linkId,
    p_is_required: input.isRequired ?? null,
    p_is_filterable: input.isFilterable ?? null,
    p_allowed_options: input.allowedOptions ?? null,
    p_default_value: (input.defaultValue ?? null) as Json,
    p_visible_when: (input.visibleWhen ?? null) as Json,
    p_clear_cells: input.clearCells ?? null,
    // absent keeps what is stored; a blank text clears it
    p_markets: input.markets === undefined ? null : scopeText(input.markets),
    p_example_use: input.exampleUse ?? null,
  });
  if (error) throw readFailed(error);
}

/** ES1 — listings holding an answer to the attribute (through one link when given). */
export async function readAttributeHolders(input: {
  attributeId: string;
  linkId: string | null;
  /** Bundle 7's named item (tidy-up round T3) — the holders of one answer value. */
  value?: string;
}): Promise<number> {
  const { data, error } = await supabase.rpc("admin_attribute_holders", {
    p_attribute_id: input.attributeId,
    ...(input.linkId === null ? {} : { p_link_id: input.linkId }),
    ...(input.value === undefined ? {} : { p_value: input.value }),
  });
  if (error) throw readFailed(error);
  // Turn 7b item 4a — a null or non-numeric answer is a FAILED read, never zero.
  // Turn 8 item 3 — so is an empty or blank string (Number("") is 0).
  const raw: unknown = data;
  const count =
    typeof raw === "number"
      ? raw
      : typeof raw === "string" && raw.trim() !== ""
        ? Number(raw)
        : NaN;
  if (raw === null || raw === undefined || !Number.isFinite(count)) {
    throw new Error("admin_attribute_holders returned no count");
  }
  return count;
}

export async function unlinkAttribute(linkId: string): Promise<void> {
  const { error } = await rpc("admin_unlink_attribute", { p_link_id: linkId });
  if (error) throw readFailed(error);
}

export async function setFactAttributes(input: {
  categoryId: string;
  orderedAttributeIds: string[];
}): Promise<void> {
  const { error } = await rpc("admin_set_fact_attributes", {
    p_category_id: input.categoryId,
    p_ordered_attribute_ids: input.orderedAttributeIds,
  });
  if (error) throw readFailed(error);
}

export async function setCardAttributes(input: {
  categoryId: string;
  orderedAttributeIds: string[];
}): Promise<void> {
  const { error } = await rpc("admin_set_card_attributes", {
    p_category_id: input.categoryId,
    p_ordered_attribute_ids: input.orderedAttributeIds,
  });
  if (error) throw readFailed(error);
}

/**
 * THE TWO-MUST-DISPLAY LAW (C3 spec). An active category that accepts
 * listings needs at least two card attributes, otherwise its listing cards
 * read as a bare title and the feed is unscannable.
 */
export const CARD_ATTRIBUTE_MINIMUM = 2;
export const CARD_ATTRIBUTE_MAXIMUM = 3;
export const FACT_ATTRIBUTE_MAXIMUM = 4;

export function needsCardAttributes(row: {
  isActive: boolean;
  allowListings: boolean;
  cardAttributeCount: number;
}): boolean {
  return row.isActive && row.allowListings && row.cardAttributeCount < CARD_ATTRIBUTE_MINIMUM;
}

/**
 * C3c PART C — MOVE UP / MOVE DOWN. The whole link list is sent in its new
 * order; the server refuses anything that is not exactly the category's own
 * set (totality, E6), so a stale client can never half-write an order.
 */
export async function setAttributeLinkOrder(input: {
  categoryId: string;
  orderedLinkIds: string[];
}): Promise<void> {
  const { error } = await rpc("admin_set_attribute_link_order", {
    p_category_id: input.categoryId,
    p_ordered_link_ids: input.orderedLinkIds,
  });
  if (error) throw readFailed(error);
}

/* ---------------------- C3-UX-1c — used-by, by NAME ----------------------- */

/**
 * `admin_list_attributes` reports a bare usage COUNT, so the library could
 * neither NAME the categories a definition is used by nor address the link row
 * a "remove from category" verb must delete. `admin_list_attribute_categories`
 * (the library's own read door, E7) supplies both, once, for the whole library.
 */
export interface AttributeCategory {
  linkId: string;
  attributeId: string;
  categoryId: string;
  categorySlug: string;
  nameEn: string;
  isActive: boolean;
}

/** No argument on purpose: the query cache passes its own context as the first one. */
export function listAttributeCategories(): Promise<AttributeCategory[]> {
  return listAttributeCategoriesPaged(PAGE_ROWS);
}

/** The reader itself; `pageRows` is the helper's page size (unit cases use 2). */
export async function listAttributeCategoriesPaged(pageRows: number): Promise<AttributeCategory[]> {
  // INC-459 — paged after the last link_id (category_attribute_links.id, the
  // PRIMARY KEY), then sorted back to the door's order: category name, slug.
  const pages = await readAllPages(
    (after, limit) => {
      const query = supabase.rpc("admin_list_attribute_categories").order("link_id").limit(limit);
      return after === null ? query : query.gt("link_id", after);
    },
    (row) => row.link_id,
    pageRows,
  );
  const data = [...pages].sort(
    (a, b) =>
      compareNames(a.category_name_en, b.category_name_en) ||
      compareCodes(a.category_slug, b.category_slug) ||
      compareCodes(a.link_id, b.link_id),
  );
  return data.map((row) => ({
    linkId: row.link_id,
    attributeId: row.attribute_id,
    categoryId: row.category_id,
    categorySlug: row.category_slug,
    nameEn: row.category_name_en,
    isActive: row.is_active,
  }));
}

/** attribute id → the categories that link it, in the RPC's name order. */
export function groupByAttribute(rows: AttributeCategory[]): Map<string, AttributeCategory[]> {
  const map = new Map<string, AttributeCategory[]>();
  for (const row of rows) {
    const list = map.get(row.attributeId);
    if (list) list.push(row);
    else map.set(row.attributeId, [row]);
  }
  return map;
}

/* ------------------- C3-INH (DEC-044) — EFFECTIVE LINKS ------------------- */

/**
 * A category shows its OWN links plus every link inherited from an ancestor
 * category (nearest link wins). `admin_list_effective_category_links` is the
 * one reader for that set: `inherited` says which side of the line a row is on
 * and `origin*` names the category the row actually lives in. Inherited rows
 * are READ-ONLY in every surface — the write RPCs address the ORIGIN's link,
 * which is why the console offers only "open origin category" for them (F3:
 * the server refuses regardless).
 */
export interface EffectiveLink extends AttributeLink {
  inherited: boolean;
  originId: string;
  originSlug: string;
  originNameEn: string;
}

export async function listEffectiveCategoryLinks(
  categoryId: string,
  pageRows: number = PAGE_ROWS,
): Promise<EffectiveLink[]> {
  // INC-459 — paged after the last link_id (category_attribute_links.id, the
  // PRIMARY KEY), then sorted back to the door's order: own before inherited,
  // display order, name.
  const pages = await readAllPages(
    (after, limit) => {
      const query = supabase
        .rpc("admin_list_effective_category_links", { p_category_id: categoryId })
        .order("link_id")
        .limit(limit);
      return after === null ? query : query.gt("link_id", after);
    },
    (row) => row.link_id,
    pageRows,
  );
  const data = [...pages].sort(
    (a, b) =>
      Number(a.inherited) - Number(b.inherited) ||
      Number(a.display_order ?? 0) - Number(b.display_order ?? 0) ||
      compareNames(a.name_en, b.name_en) ||
      compareCodes(a.link_id, b.link_id),
  );
  // The additive M2 cell may be absent until its final migration applies.
  return data.map((storedRow) => {
    const row: typeof storedRow & { fact_rank?: number | null } = storedRow;
    return {
      linkId: row.link_id,
      attributeId: row.attribute_id,
      attrKey: row.attr_key,
      nameEn: row.name_en,
      attrType: row.attr_type,
      options: toOptionList(row.options),
      isRequired: row.is_required,
      isFilterable: row.is_filterable,
      displayOrder: Number(row.display_order ?? 0),
      cardRank: row.card_rank === null ? null : Number(row.card_rank),
      factRank:
        row.fact_rank === null || row.fact_rank === undefined ? null : Number(row.fact_rank),
      dependsOnKey: row.depends_on_key ?? null,
      allowedOptions: row.allowed_options ?? null,
      defaultValue: row.default_value ?? null,
      visibleWhen: shapeCondition(row.visible_when),
      markets: readScope(row.markets),
      questionMarkets: readScope(row.question_markets),
      exampleUse: exampleUseOf(row.example_use),
      inherited: row.inherited === true,
      originId: row.origin_id,
      originSlug: row.origin_slug,
      originNameEn: row.origin_name_en,
    };
  });
}

/* ----------------------- DEC-050 L3a — v2 cell shapes ---------------------- */

/**
 * The editor's v2 field values and their serialization to the door's cells.
 * They live beside the mapping (not in the component file) because the token
 * shape is a wire concern: the door stores `digits:N` · `vin` · `plate-et` ·
 * `alnum:A-B` · `free:N` and nothing else.
 */
export const EMPTY_NUMBER_FIELDS: NumberFieldsValue = {
  unit: "",
  unitAm: "",
  min: "",
  max: "",
  decimals: "",
  format: "",
};

export const EMPTY_TEXT_FIELDS: TextFieldsValue = {
  preset: "",
  presetN: "",
  presetA: "",
  presetB: "",
  maxLength: "",
};

/** An incomplete builder serializes to null — the cell stays empty, never half. */
export function presetToken(value: TextFieldsValue): string | null {
  const arg = (raw: string) => raw.trim();
  switch (value.preset) {
    case "digits":
      return arg(value.presetN) === "" ? null : `digits:${arg(value.presetN)}`;
    case "free":
      return arg(value.presetN) === "" ? null : `free:${arg(value.presetN)}`;
    case "alnum":
      return arg(value.presetA) === "" || arg(value.presetB) === ""
        ? null
        : `alnum:${arg(value.presetA)}-${arg(value.presetB)}`;
    case "vin":
    case "plate-et":
      return value.preset;
    default:
      return null;
  }
}

/** The inverse: a stored token pre-fills the builder when a row is reopened. */
export function parsePreset(raw: string | null): Omit<TextFieldsValue, "maxLength"> {
  const empty = { preset: "", presetN: "", presetA: "", presetB: "" };
  if (raw === null || raw.trim() === "") return empty;
  const token = raw.trim();
  if (token === "vin" || token === "plate-et") return { ...empty, preset: token };
  const [kind, arg = ""] = token.split(":");
  if (kind === "digits" || kind === "free") return { ...empty, preset: kind, presetN: arg };
  if (kind === "alnum") {
    const [a = "", b = ""] = arg.split("-");
    return { ...empty, preset: "alnum", presetA: a, presetB: b };
  }
  return empty;
}

/* ------------- C3-UX-9 — CO-LINKED CONSTRAINT TARGETS (DEC-057b) ---------- */

/**
 * The door's rule since DEC-057b-mig: a `bounds` or `allowed` target must be
 * linked in AT LEAST ONE category where the owner is linked (inheritance
 * counts — a link at an ancestor reaches every descendant). The console
 * pre-applies exactly that rule to what it OFFERS; the server still judges
 * every save (F3), so this is convenience, never authority.
 */
export interface CategoryAncestry {
  id: string;
  parentId: string | null;
}

/**
 * attribute id → every category the definition is effectively present in: its
 * own links plus every descendant of those categories (DEC-044 inheritance).
 */
export function effectiveCategoryIds(
  links: AttributeCategory[],
  categories: CategoryAncestry[],
): Map<string, Set<string>> {
  const parentOf = new Map<string, string | null>();
  for (const category of categories) parentOf.set(category.id, category.parentId);

  /** Each category's own id followed by its ancestors, cycle-safe. */
  const chains = new Map<string, string[]>();
  for (const category of categories) {
    const chain: string[] = [];
    const seen = new Set<string>();
    let current: string | null = category.id;
    while (current !== null && !seen.has(current)) {
      seen.add(current);
      chain.push(current);
      current = parentOf.get(current) ?? null;
    }
    chains.set(category.id, chain);
  }

  const direct = new Map<string, Set<string>>();
  for (const link of links) {
    const own = direct.get(link.attributeId) ?? new Set<string>();
    own.add(link.categoryId);
    direct.set(link.attributeId, own);
  }

  const effective = new Map<string, Set<string>>();
  for (const [attributeId, own] of direct) {
    const set = new Set<string>(own);
    for (const [categoryId, chain] of chains) {
      if (chain.some((ancestor) => own.has(ancestor))) set.add(categoryId);
    }
    effective.set(attributeId, set);
  }
  return effective;
}

/**
 * The predicate the constraint pickers filter their candidates with. A
 * definition linked NOWHERE constrains nothing (the door leaves it
 * unconstrained too), so every candidate stays on offer; create-mode has no
 * owner yet and behaves the same way.
 */
export function coLinkedFilter(
  ownerId: string | null,
  links: AttributeCategory[],
  categories: CategoryAncestry[],
): (attributeId: string) => boolean {
  if (ownerId === null) return () => true;
  const effective = effectiveCategoryIds(links, categories);
  const owner = effective.get(ownerId);
  if (owner === undefined || owner.size === 0) return () => true;
  return (attributeId: string) => {
    const theirs = effective.get(attributeId);
    if (theirs === undefined) return false;
    for (const categoryId of theirs) if (owner.has(categoryId)) return true;
    return false;
  };
}
