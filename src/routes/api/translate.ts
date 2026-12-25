import { createFileRoute } from "@tanstack/react-router";

import {
  TRANSLATE_MAX_ITEMS,
  TranslateBody,
  issueWord,
  type TranslateReason,
} from "@/lib/schemas/translate";
import { DIALS } from "@/lib/dials";
import { errorText } from "@/lib/error-text";
import { splitRefusal } from "@/lib/refusal";
import { clientError, ok, readFailure, refused, serverError } from "@/server/answer";
import { spend } from "@/server/dials";
import { defineRoute } from "@/server/route";
import { logRouteError } from "@/server/supabase/user-client";
import { choose, compare, moved, type Left } from "@/server/translation-again";
import { kitOf, translateItems } from "@/server/translation-pipeline";
import { readStanding, type StandingAnswer } from "@/server/translation-standing";
import { pickerLanguages } from "@/server/translation-languages";
import {
  recordTranslationVerdict,
  type VerdictInput,
  type VerdictOutcome,
} from "@/server/translation-verdict";

/**
 * U4c — AI TRANSLATION ENDPOINT, on the one route boundary since Foundations turn 19 (INC-861) and on
 * the one audited AI call (INC-876). Stage 2, part 3 (DEC-575, DEC-580, DEC-581): the strongest text
 * model translates in chunks, code checks every answer, a second, different model reviews what the
 * checks pass, each text is written through the staff member's own door exactly as before, and then
 * the database is told what the checks said about that exact text.
 *
 * TRANSPORT RULING (INC-096): the spec asked for a Supabase Edge Function; the endpoint lives on the
 * app server instead. U4j PATH RULING: the picker's language list is served by `GET /api/translate`
 * (one route file), not `/api/translate/languages`.
 *
 * POST — the order (the authority answers before any side effect):
 *   1  defineRoute     the byte ceiling, the caller with translations:machine, JSON, strict UTF-8, the
 *                      body schema (today's words; an item may carry `usedOn`)
 *   2  the scope door  translation_scope_ok_read(target) as the caller, then THE KIT as the caller
 *                      (`admin_translation_pipeline_kit`): badLanguage is 422, the language scope 403,
 *                      baseLocked fails every item with no model asked
 *   3  the press dial  one per press, after the kit: a refused target spends no press
 *   4-6 the pipeline   src/server/translation-pipeline.ts — the texts prepared by code, chunks of
 *                      TRANSLATION_BATCH asked together, level one's checks, one review a chunk; the
 *                      first chunk's gate answer is today's 409/503 before anything is written
 *   7  the writes      the single writer RPC per item, as the caller, in the request's order — it
 *                      re-gates (permission → step-up → scope), validates placeholders, flags,
 *                      stamps provenance, captures a revision and audits
 *   8  the verdict     for every item the door wrote and for no other: what the checks said about
 *                      that exact text, through the one hand that holds the server's key
 *                      (src/server/translation-verdict.ts); a failed call is logged and the item's
 *                      outcome is `unrecorded` — the text waits for a person, as before
 *   9  the flags       counted from each write's own answer, `{ ok, flagged }` (UI only, INC-1561)
 *  10  the answer      done, flagged, failed (flagRead when a read failed) and `outcomes`
 *
 * TRANSLATE AGAIN (lane CTA, DEC-978, DEC-979) — a body with `again` keeps every step above and adds
 * four, so that a text that stands is replaced only by a better one:
 *   2b what stands     the server's reading of each item's text, its status, its writer and its English,
 *                      and the language's AI approval; the items a press may not take are left, each with
 *                      its reason, and a press with nothing to take spends nothing and asks no model
 *   3  its own dial    machineTranslateAgain, at most TRANSLATE_AGAIN_MAX_ITEMS texts a press
 *   6b the comparison  the reviewer's model reads both texts, unmarked; the kit was read with no keys, so
 *                      no approved text reached the translator
 *   7b still standing  what stands is read again before the first write: an item that moved is left
 * The answer adds `left`. A write over an approved text whose verdict does not approve it stops the
 * press's further writes over approved texts, so at most one text of a press leaves the site.
 *
 * Every per-item reason is a fixed code (INC-447); a writer's or a model's own text is logged with its
 * key, never sent. The writes run as the caller; the server's key is used for the verdict and, in a
 * "translate again" press, for reading what stands (src/server/translation-standing.ts).
 */

const PATH = "/api/translate";

/** Ruling R3 (e): 600 items with 500-character notes fit; defineRoute's 413 beyond. */
const MAX_BODY_BYTES = 1_048_576;

/** The kit's reader takes at most 100 keys (more is `badValue`): a larger request reads it with none. */
const KIT_KEYS_MAX = 100;

/**
 * CHANGE (4) — the writer's refusal by its code (admin_machine_translation and
 * admin_machine_entity_translation on the door shell, DEC-333, F1-3: `code[:detail]`);
 * a step-up stays require_step_up_if_needed's sentence. Any other code is writerFailed.
 */
const WRITER_REASONS: ReadonlyArray<{ code: string; detail?: string; reason: TranslateReason }> = [
  { code: "permissionDenied", reason: "permission" },
  { code: "permissionDenied", detail: "language", reason: "scope" },
  { code: "baseLocked", reason: "baseLocked" },
  { code: "unknownKey", reason: "unknownTarget" },
  { code: "unknownEntity", reason: "unknownTarget" },
  { code: "badValue", detail: "field", reason: "unknownTarget" },
  { code: "required", detail: "value", reason: "emptyValue" },
];

/** F1-7d (INC-1189) — the writer's refusal read by the one reader: its code, then its detail. */
function writerReason(message: string): TranslateReason {
  const { key, tail } = splitRefusal(message.trim());
  if (key === "step-up required") return "stepUp";
  const entry = WRITER_REASONS.find((row) => row.code === key && row.detail === tail);
  return entry?.reason ?? "writerFailed";
}

type Outcome = {
  key: string;
  outcome: VerdictOutcome | "unrecorded";
  codes: string[];
  review: string | null;
};

/** A UI write's own flag from its door's answer (`{ ok, flagged }`, INC-1561); null when it carries none. */
function flagOf(answer: unknown): boolean | null {
  if (answer === null || typeof answer !== "object" || !("flagged" in answer)) return null;
  return typeof answer.flagged === "boolean" ? answer.flagged : null;
}

export const Route = createFileRoute("/api/translate")({
  server: {
    handlers: {
      POST: defineRoute({
        path: PATH,
        auth: { staff: { resource: "translations", action: "machine" } },
        body: TranslateBody,
        limits: { bodyBytes: MAX_BODY_BYTES },
        badShape: ({ path, code }) => {
          const word = issueWord({ path, code });
          return clientError(word.error, word.status);
        },
        handler: async ({ body, supabase, userId }) => {
          if (supabase === null || userId === null) throw new Error("staff client missing");
          const { scope, target, again } = body;
          let items = body.items;

          // ---- THE SCOPE (before any model call or spend) -------------
          // F1-7a (DEC-409) — the browser's reader on the gate (`translation_scope_ok` keeps its
          // body for the SQL callers and is closed to the browser).
          const { data: inScope, error: scopeError } = await supabase.rpc(
            "translation_scope_ok_read",
            { p_lang: target },
          );
          if (scopeError) {
            // A failed gate read: the one read-failure answer (503 when not reached, else 500
            // with its incident), the text in the log only.
            logRouteError(PATH, `translation scope: ${scopeError.message}`);
            return readFailure(PATH, "translation_scope_ok_read", scopeError);
          }
          if (inScope !== true) {
            return clientError("languageNotAssigned", 403);
          }

          // ---- THE KIT, as the caller (the language's guide, terms, keep list, examples) ----------
          // The interface scope reads it with the request's keys (examples from nearby keys); the Data
          // scope and a request of more than 100 items read it with none (DEC-577): an empty list.
          const { data: kitData, error: kitError } = await supabase.rpc(
            "admin_translation_pipeline_kit",
            {
              p_lang: target,
              // A "translate again" press reads it with none: the translator sees no approved text.
              p_keys:
                scope === "ui" && again === null && items.length <= KIT_KEYS_MAX
                  ? items.map((item) => item.key)
                  : [],
            },
          );
          if (kitError) {
            logRouteError(PATH, `translation kit: ${kitError.message}`);
            const { key, tail } = splitRefusal(kitError.message.trim());
            if (key === "badLanguage") return refused("badLanguage", 422);
            if (key === "permissionDenied" && tail === "language") {
              return clientError("languageNotAssigned", 403);
            }
            if (key === "baseLocked") {
              // As the writers answer it today: every item failed, and no model is asked.
              return ok({
                done: 0,
                flagged: 0,
                failed: items.map((item) => ({ key: item.key, reason: "baseLocked" })),
                outcomes: [],
                ...(again === null ? {} : { left: [] }),
              });
            }
            return readFailure(PATH, "admin_translation_pipeline_kit", kitError);
          }
          const kit = kitOf(kitData);
          if (kit === null) {
            return serverError(PATH, new Error("translation kit: unreadable answer"));
          }

          // ---- WHAT STANDS (lane CTA) — read before any spend; the items a press may not take are left
          const left: Left[] = [];
          let standing: StandingAnswer["items"] = [];
          if (again !== null) {
            const read = await readStanding({ scope, lang: target, items });
            if (!read.ok) {
              logRouteError(PATH, `translation standing: ${read.message}`);
              return serverError(PATH, new Error("translation standing: not read"));
            }
            const chosen = choose(items, read.value, again.person);
            left.push(...chosen.left);
            standing = chosen.taken.flatMap((index) => read.value.items[index] ?? []);
            items = chosen.taken.flatMap((index) => items[index] ?? []);
            if (items.length === 0) {
              return ok({ done: 0, flagged: 0, failed: [], outcomes: [], left });
            }
          }

          // ---- THE PRESS DIAL (D1 M5a, INC-951) — one per press, before any model call
          // or write; a spent dial refuses the whole request. The writers' own per-key dial
          // (staff_machine_translation) is sized from this one × TRANSLATE_MAX_ITEMS.
          const dial = again === null ? DIALS.machineTranslatePress : DIALS.machineTranslateAgain;
          let press;
          try {
            press = await spend(dial, userId);
          } catch (error) {
            logRouteError(PATH, `rate limit ${dial.action}: ${errorText(error)}`);
            return refused("upstream unavailable", 503);
          }
          if (!press.allowed) {
            return clientError(
              "rateLimited",
              429,
              press.resetsAt !== null ? { resetsAt: press.resetsAt } : undefined,
            );
          }

          // ---- THE PIPELINE (nothing is written before every chunk has answered) --------------------
          const piped = await translateItems({ target, kit, items, actorId: userId, path: PATH });
          if (piped.kind === "refused") {
            const why = piped.reason === "featureOff" ? "staff" : piped.reason;
            // INC-1361 — a code, never a sentence: the switch's state travels as `why`.
            return piped.reason === "unavailable"
              ? refused("providerUnavailable", 503, { why })
              : clientError("featureOff", 409, { why });
          }
          const failed: { key: string; reason: TranslateReason }[] = [];
          items.forEach((item, index) => {
            const result = piped.results[index];
            if (result === undefined) failed.push({ key: item.key, reason: "providerUnavailable" });
            else if (result.state === "failed")
              failed.push({ key: item.key, reason: result.reason });
          });

          // ---- THE COMPARISON (lane CTA) — a text that stands is replaced only by a better one -------
          const mayWrite = new Set(items.keys());
          if (again !== null) {
            const compared = await compare({
              kit,
              items,
              results: piped.results,
              standing,
              actorId: userId,
              path: PATH,
            });
            const now = await readStanding({ scope, lang: target, items });
            if (!now.ok) {
              // Nothing is written on a guess: every text stands as it stood.
              logRouteError(PATH, `translation standing, read again: ${now.message}`);
              return serverError(PATH, new Error("translation standing: not read"));
            }
            for (const [index, item] of items.entries()) {
              const word = compared[index] ?? null;
              const before = standing[index];
              const result = piped.results[index];
              if (word === "write" && before !== undefined) {
                if (!moved(before, now.value.items[index])) continue;
                left.push({ key: item.key, why: "changed", codes: [], review: null });
              } else if (word === "unread") {
                failed.push({ key: item.key, reason: "providerUnavailable" });
              } else if (word !== null && word !== "write" && result?.state === "ready") {
                left.push({
                  key: item.key,
                  why: word,
                  codes: result.codes,
                  review: result.review,
                });
              }
              mayWrite.delete(index);
            }
          }

          // ---- THE WRITES (the RPC is the single writer), each followed by its verdict --------------
          const outcomes: Outcome[] = [];
          // INC-1561 (DEC-610): each UI write answers its own row's flag; the route reads no second door.
          const flags: (boolean | null)[] = [];
          let done = 0;
          let approvalStopped = false;
          for (const [index, item] of items.entries()) {
            const result = piped.results[index];
            if (result === undefined || result.state !== "ready" || !mayWrite.has(index)) continue;
            // Lane CTA — an approved text is replaced only while the verdict approves its successor.
            const overApproved = standing[index]?.status === "approved";
            if (overApproved && approvalStopped) {
              left.push({ key: item.key, why: "approvalOff", codes: [], review: null });
              continue;
            }
            const { entity } = item;
            const { data: writ, error } =
              scope === "entity" && entity !== null
                ? await supabase.rpc("admin_machine_entity_translation", {
                    p_type: entity.type,
                    p_id: entity.id,
                    p_field: entity.field,
                    p_lang: target,
                    p_value: result.text,
                  })
                : await supabase.rpc("admin_machine_translation", {
                    p_key: item.key,
                    p_lang: target,
                    p_value: result.text,
                  });
            if (error) {
              // The writer's own words stay in the log, beside the key. A refused write gets no verdict.
              logRouteError(PATH, `writer ${item.key}: ${error.message}`);
              failed.push({ key: item.key, reason: writerReason(error.message) });
              continue;
            }
            done += 1;
            if (scope === "ui") flags.push(flagOf(writ));
            const said: VerdictInput = {
              address:
                scope === "entity" && entity !== null
                  ? { scope: "entity", ...entity, lang: target }
                  : { scope: "ui", key: item.key, lang: target },
              value: result.text,
              source: item.source,
              codes: result.codes,
              review: result.review,
              tasks: result.stamps,
              actor: userId,
            };
            let verdict = await recordTranslationVerdict(said);
            // Over an approved text a verdict that did not arrive is asked once more: until it answers,
            // the text is off the site.
            if (!verdict.ok && overApproved) verdict = await recordTranslationVerdict(said);
            if (overApproved && !(verdict.ok && verdict.outcome === "approved")) {
              logRouteError(PATH, `again ${item.key}: an approved text now waits`);
              approvalStopped = true;
            }
            if (!verdict.ok) {
              // The text is written and waits for a person, as before: logged with its key, fails nothing.
              logRouteError(PATH, `verdict ${item.key}: ${verdict.message}`);
            }
            outcomes.push({
              key: item.key,
              outcome: verdict.ok ? verdict.outcome : "unrecorded",
              codes: result.codes,
              review: result.review,
            });
          }

          let flagged: number | null = 0;
          let flagRead: "failed" | undefined;
          // Entity names carry no {placeholders}, so the validator has nothing to flag; the flag is a
          // UI-scope concern only. A write whose answer carries no flag makes the count unknown (INC-885:
          // `flagged: null` with the typed `flagRead: "failed"`, logged, never 0).
          if (scope === "ui" && flags.some((flag) => flag === null)) {
            logRouteError(
              PATH,
              `writer answers without a flag: ${String(flags.filter((flag) => flag === null).length)}`,
            );
            flagged = null;
            flagRead = "failed";
          } else {
            flagged = flags.filter((flag) => flag === true).length;
          }

          return ok({
            done,
            flagged,
            ...(flagRead === undefined ? {} : { flagRead }),
            failed,
            outcomes,
            ...(again === null ? {} : { left }),
          });
        },
      }),
      GET: defineRoute({
        path: PATH,
        auth: { staff: { resource: "translations", action: "manage" } },
        handler: async () => {
          // U4j — the guided "add a language" picker's list. Stage 2, part 3: read from the runtime,
          // never from a provider (no key, no stand-in branch).
          return ok({ languages: pickerLanguages() });
        },
      }),
    },
  },
});
