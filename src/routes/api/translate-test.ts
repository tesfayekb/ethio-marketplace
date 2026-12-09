import { createFileRoute } from "@tanstack/react-router";

import { DIALS } from "@/lib/dials";
import { errorText } from "@/lib/error-text";
import { TRANSLATE_TEST_BODY_BYTES, TranslateTestBody } from "@/lib/schemas/translate-test";
import { UUID_RE } from "@/lib/uuid";
import { clientError, ok, readFailure, refused, serverError } from "@/server/answer";
import { spend } from "@/server/dials";
import { defineRoute } from "@/server/route";
import { logRouteError } from "@/server/supabase/user-client";
import { kitOf } from "@/server/translation-pipeline";
import { readTestChunk, readTestKit, recordTestChunk } from "@/server/translation-test-hand";
import { runTestStep } from "@/server/translation-test-step";

/**
 * Stage 2, part 4 (DEC-575, DEC-582) — A LANGUAGE'S TEST, on the one route boundary and the one audited
 * AI call. `POST /api/translate-test` runs one chunk of 25 texts a call: the first call (no `run`)
 * starts the run through the caller's own door, every call after sends the run back until its state
 * is not `running`. The database draws the sample, counts the answers and applies the bar; this route
 * asks the models and tells the database what it found.
 *
 * POST — the order (the authority answers before any side effect):
 *   1  defineRoute     the byte ceiling, the caller with translations:manage (the permission and the
 *                      second factor as the boundary answers them), JSON, strict UTF-8, the strict body
 *   2  the door        with no `run`: `admin_start_translation_test` as the caller; its refusal is
 *                      answered by the one read-failure answer (its code and detail at the status the
 *                      one table gives it, a step-up the one 428); its `run` is the run. From here
 *                      every refusal carries `run`, so the caller can send the same call again
 *   3  the press dial  as the translate route spends it: a call of the test is a press of 25 texts;
 *                      spent before the first read made with the service key (INC-1548), so a caller
 *                      past its dial makes none, and a call that reads a finished run spends one too
 *   4  the chunk       the hand's read for the run and the caller: `gone`, or a run of another
 *                      language, is 404 unknownRun; `abandoned` is 409 runAbandoned; `passed` and
 *                      `failed` answer 200 with the final state and no model is asked
 *   5  the kit         by the hand, with the chunk's keys (no example is one of the texts asked).
 *                      A holder of translations:manage reads any language's kit by design (DEC-582):
 *                      the permission is the language console's whole authority, and the kit holds
 *                      the console's own words and no other person's data
 *   6  the step        src/server/translation-test-step.ts; its refusals: the gate's, in the translate
 *                      route's forms (409 featureOff with why, 503 providerUnavailable with why),
 *                      `unavailable` is 503 providerUnavailable, `sameModel` is 409 reviewUnavailable;
 *                      nothing was recorded in each case
 *   7  the record      by the hand; a failed record is the route's server error, logged with the run
 *   8  the answer      200: run, state, done, total, counts
 *
 * One call is at most one chunk: the translator, the review, the back-translation beside the
 * comparison with a person's text, then the comparison with the original. The server's key is held by
 * the hand alone, which can only read a chunk and record codes for the run of the staff member who
 * started it.
 */

const PATH = "/api/translate-test";

/** The run a start answered, read by shape: `{ ok: true, run: <uuid> }`. */
function startedRun(data: unknown): string | null {
  if (typeof data !== "object" || data === null || Array.isArray(data)) return null;
  const run: unknown = Object.entries(data).find(([key]) => key === "run")?.[1];
  const flag: unknown = Object.entries(data).find(([key]) => key === "ok")?.[1];
  return flag === true && typeof run === "string" && UUID_RE.test(run) ? run : null;
}

export const Route = createFileRoute("/api/translate-test")({
  server: {
    handlers: {
      POST: defineRoute({
        path: PATH,
        auth: { staff: { resource: "translations", action: "manage" } },
        body: TranslateTestBody,
        limits: { bodyBytes: TRANSLATE_TEST_BODY_BYTES },
        badShape: "clientError",
        handler: async ({ body, supabase, userId }) => {
          if (supabase === null || userId === null) throw new Error("staff client missing");
          const { lang } = body;

          // ---- THE DOOR, as the caller (the first call only) -----------------------------------
          let run = body.run;
          if (run === undefined) {
            const { data, error } = await supabase.rpc("admin_start_translation_test", {
              p_lang: lang,
            });
            if (error) {
              logRouteError(PATH, `start admin_start_translation_test: ${error.message}`);
              return readFailure(PATH, "admin_start_translation_test", error);
            }
            run = startedRun(data) ?? undefined;
            if (run === undefined) {
              return serverError(PATH, new Error("translation test start: unreadable answer"));
            }
          }
          const carried = run;

          // ---- THE PRESS DIAL, as the translate route spends it: a call is a press of 25 texts ------
          let press;
          try {
            press = await spend(DIALS.machineTranslatePress, userId);
          } catch (error) {
            logRouteError(
              PATH,
              `rate limit ${DIALS.machineTranslatePress.action}: ${errorText(error)}`,
            );
            return refused("upstream unavailable", 503, { run: carried });
          }
          if (!press.allowed) {
            return clientError("rateLimited", 429, {
              run: carried,
              ...(press.resetsAt !== null ? { resetsAt: press.resetsAt } : {}),
            });
          }

          // ---- THE CHUNK, by the hand (a run is its starter's business) -----------------------------
          const read = await readTestChunk({ run: carried, actor: userId });
          if (!read.ok) {
            return serverError(
              PATH,
              new Error(`translation test chunk (run ${carried}): ${read.message}`),
            );
          }
          const found = read.value;
          if (found.state === "gone" || found.lang !== lang) {
            return clientError("unknownRun", 404, { run: carried });
          }
          if (found.state === "abandoned")
            return clientError("runAbandoned", 409, { run: carried });
          if (found.state !== "running") {
            return ok({
              run: carried,
              state: found.state,
              done: found.done,
              total: found.total,
              counts: found.counts,
            });
          }
          const chunk = found.chunk ?? [];
          if (chunk.length === 0) {
            return serverError(
              PATH,
              new Error(`translation test chunk (run ${carried}): a running run has no chunk`),
            );
          }

          // ---- THE KIT, by the hand, with the chunk's keys (any language's: DEC-582) -----------------
          const kitRead = await readTestKit({ lang, keys: chunk.map((item) => item.key) });
          if (!kitRead.ok) {
            return serverError(
              PATH,
              new Error(`translation test kit (run ${carried}): ${kitRead.message}`),
            );
          }
          const kit = kitOf(kitRead.value);
          if (kit === null) {
            return serverError(
              PATH,
              new Error(`translation test kit (run ${carried}): unreadable answer`),
            );
          }

          // ---- THE STEP (nothing is recorded before every call has answered) ----------------------
          const step = await runTestStep({
            target: lang,
            kit,
            actorId: userId,
            path: PATH,
            chunk,
          });
          if (step.kind === "refused") {
            const why = step.reason === "featureOff" ? "staff" : step.reason;
            // INC-1361 — a code, never a sentence: the switch's state travels as `why`.
            return step.reason === "unavailable"
              ? refused("providerUnavailable", 503, { why, run: carried })
              : clientError("featureOff", 409, { why, run: carried });
          }
          if (step.kind === "sameModel")
            return clientError("reviewUnavailable", 409, { run: carried });
          if (step.kind === "unavailable")
            return refused("providerUnavailable", 503, { run: carried });

          // ---- THE RECORD, by the hand -----------------------------------------------------------
          const recorded = await recordTestChunk({
            run: carried,
            actor: userId,
            translator: step.stamps.translator,
            reviewer: step.stamps.reviewer,
            tasks: step.stamps.tasks,
            items: step.items,
          });
          if (!recorded.ok) {
            return serverError(
              PATH,
              new Error(`translation test record (run ${carried}): ${recorded.message}`),
            );
          }
          const answer = recorded.value;
          if (answer.state === "gone") return clientError("unknownRun", 404, { run: carried });
          return ok({
            run: carried,
            state: answer.state,
            done: answer.done,
            total: answer.total,
            counts: answer.counts,
          });
        },
      }),
    },
  },
});
