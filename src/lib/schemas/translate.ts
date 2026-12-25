import { z } from "zod";

import { UUID_RE } from "./primitives";

/**
 * Foundations turn 19 — POST /api/translate, the body shape (CHANGE 3).
 * Today's checks, in today's order, as one strict schema: the scope, the
 * target language, the item list, then each item — its note, its key and
 * source, and for the entity scope its address. The route's badShape answers
 * the first issue as a refusal code (INC-1354); `issueWord` is that table.
 */

export const TRANSLATE_MAX_ITEMS = 600;
export const TRANSLATE_CONTEXT_MAX = 500;
/** Lane CTA — a "translate again" press asks for at most this many texts. */
export const TRANSLATE_AGAIN_MAX_ITEMS = 100;
/** Stage 2, part 3 — the screens a key is used on: at most 12 names of at most 80 characters. */
export const TRANSLATE_USED_ON_MAX = 12;
export const TRANSLATE_USED_ON_ITEM_MAX = 80;
export const TRANSLATE_TARGET = /^[a-z]{2,8}(-[a-z]{2,8})?$/;
export const TRANSLATE_ENTITY_TYPES = ["category", "location", "attribute"] as const;

export type TranslateEntityType = (typeof TRANSLATE_ENTITY_TYPES)[number];

const item = z
  .object({
    /** U4i ① — the key's translator note: carried to the provider boundary, never sent by v2. */
    context: z.string().optional(),
    /** Stage 2, part 3 — the screens the key is used on, a line of the translator's note. */
    usedOn: z
      .array(z.string().max(TRANSLATE_USED_ON_ITEM_MAX))
      .max(TRANSLATE_USED_ON_MAX)
      .optional(),
    key: z.string(),
    source: z.string(),
    /** The entity scope's address; a UI item's are ignored, as today. */
    type: z.unknown().optional(),
    id: z.unknown().optional(),
    field: z.unknown().optional(),
  })
  .strict();

type RawItem = z.infer<typeof item>;

function entityOf(raw: RawItem): { type: TranslateEntityType; id: string; field: string } | null {
  const type = TRANSLATE_ENTITY_TYPES.find((known) => known === raw.type);
  if (type === undefined) return null;
  if (typeof raw.id !== "string" || !UUID_RE.test(raw.id)) return null;
  if (typeof raw.field !== "string" || raw.field === "") return null;
  return { type, id: raw.id, field: raw.field };
}

/**
 * Today's per-item checks, item by item, stopping at the first failure: the
 * note's type, the note's length, the key and source, then (new: strict keys)
 * an unknown key — a `usedOn` that is not up to 12 names of up to 80 characters
 * is one — then for the entity scope the address. Each answers one issue whose
 * path `issueWord` reads.
 */
function firstItemIssue(raw: unknown, index: number, entity: boolean): (string | number)[] | null {
  const fields = typeof raw === "object" && raw !== null ? raw : null;
  const context = fields !== null && "context" in fields ? fields.context : undefined;
  if (context !== undefined && typeof context !== "string") return ["items", index, "context"];
  if (typeof context === "string" && context.length > TRANSLATE_CONTEXT_MAX) {
    return ["items", index, "context", "length"];
  }
  const parsed = item.safeParse(raw);
  if (!parsed.success) return ["items", index];
  if (entity && entityOf(parsed.data) === null) return ["items", index, "type"];
  return null;
}

export const TranslateBody = z
  .object({
    scope: z.enum(["ui", "entity"]).optional(),
    // Today's normalisation: trimmed and lower-cased before the code check.
    target_lang: z.string().trim().toLowerCase().pipe(z.string().regex(TRANSLATE_TARGET)),
    // The count first, as today; each item after, in order (superRefine).
    items: z.array(z.unknown()).min(1).max(TRANSLATE_MAX_ITEMS),
    /**
     * Lane CTA — present for a "translate again" press: a text that stands is replaced only by a
     * better one. `person` says whether texts a person wrote may be taken.
     */
    again: z.object({ person: z.boolean() }).strict().optional(),
  })
  .strict()
  .superRefine((body, ctx) => {
    // A base issue (scope, target, the count) always comes first; never walk a list that failed.
    if (!Array.isArray(body.items)) return;
    if (body.again !== undefined && body.items.length > TRANSLATE_AGAIN_MAX_ITEMS) {
      ctx.addIssue({ code: "custom", path: ["items"], message: "count" });
      return;
    }
    for (const [index, raw] of body.items.entries()) {
      const path = firstItemIssue(raw, index, body.scope === "entity");
      if (path !== null) {
        ctx.addIssue({ code: "custom", path, message: "item" });
        return;
      }
    }
  })
  .transform((body) => ({
    scope: body.scope ?? "ui",
    target: body.target_lang,
    again: body.again ?? null,
    // Every item passed `item` in the refinement; parse gives its type.
    items: body.items.map((raw) => {
      const parsed = item.parse(raw);
      return {
        key: parsed.key,
        source: parsed.source,
        ...(parsed.context === undefined ? {} : { context: parsed.context }),
        ...(parsed.usedOn === undefined ? {} : { usedOn: parsed.usedOn }),
        entity: body.scope === "entity" ? entityOf(parsed) : null,
      };
    }),
  }));

/**
 * Lane CTA — why a "translate again" press left a text as it stands, one word each:
 * `kept` the standing text is as good or better; `held` the new text did not pass the checks or the
 * review; `person` a person wrote it; `approvalOff` it is approved and the language's AI approval is not
 * on under the models in use, so a new text would leave the site; `changed` its English or its text moved
 * while the press ran; `catalogue` the catalogue's own files write it.
 */
export const TRANSLATE_LEFT_WHYS = [
  "kept",
  "held",
  "person",
  "approvalOff",
  "changed",
  "catalogue",
] as const;
export type TranslateLeftWhy = (typeof TRANSLATE_LEFT_WHYS)[number];

export type TranslateRequest = z.output<typeof TranslateBody>;

/**
 * CHANGE (4) — a per-item failure's reason: a fixed code, never a provider's
 * or Postgres's text (INC-447). The route writes them; the console maps them.
 */
export type TranslateReason =
  | "providerUnavailable"
  | "providerNoText"
  | "permission"
  | "stepUp"
  | "scope"
  | "baseLocked"
  | "unknownTarget"
  | "emptyValue"
  | "writerFailed";

/** INC-1354 — the refusal CODES of a bad translate body (one word each, camelCase). */
export type TranslateIssueCode =
  | "badShape"
  | "badScope"
  | "badLanguage"
  | "tooManyItems"
  | "noItems"
  | "contextTooLong"
  | "badContext"
  | "badEntityItem"
  | "badItem";

/**
 * The refusal code of the first issue (path as `a.b.c`, zod's code), with today's status: 413 for
 * too many items, else 400. The console draws each code's words through its family
 * (`TRANSLATION_REFUSALS`); a screen never reads the code as text.
 */
export function issueWord(issue: { path: string; code: string }): {
  error: TranslateIssueCode;
  status: 400 | 413;
} {
  const [head, index, field, part] = issue.path.split(".");
  if (issue.code === "invalid_json" || head === "" || head === undefined) {
    return { error: "badShape", status: 400 };
  }
  if (head === "scope") return { error: "badScope", status: 400 };
  if (head === "again") return { error: "badShape", status: 400 };
  if (head === "target_lang") return { error: "badLanguage", status: 400 };
  if (index === undefined) {
    // Lane CTA: a custom issue on the list itself is a "translate again" press over its own count.
    return issue.code === "too_big" || issue.code === "custom"
      ? { error: "tooManyItems", status: 413 }
      : { error: "noItems", status: 400 };
  }
  if (field === "context") {
    return part === "length"
      ? { error: "contextTooLong", status: 400 }
      : { error: "badContext", status: 400 };
  }
  if (field === "type") return { error: "badEntityItem", status: 400 };
  return { error: "badItem", status: 400 };
}
