import { z } from "zod";

import type { SupabaseClient } from "@supabase/supabase-js";

import type { Database } from "@/integrations/supabase/types";
import {
  clientAborted,
  clientError,
  serverError,
  stepUpRequired,
  upstreamUnavailable,
  verdict,
} from "@/server/answer";
import type { Dial } from "@/lib/dials";
import { spend as spendDial } from "@/server/dials";
import { addressKey } from "@/server/visitor-key";
import { spendVisitor, visitorRefusal } from "@/server/visitor-spend";
import {
  anonymousClient,
  callerHasPermission,
  refuseUserClient,
  userClientFromRequest,
} from "@/server/supabase/user-client";

/**
 * Foundations turn 2 (DEC-237) — THE ONE ROUTE BOUNDARY (B4). Every server
 * endpoint crosses this boundary, in this order, and nowhere else
 * (Foundations turn 3, INC-865: the caller before the read):
 *
 *   1  the outer catch      → serverError (a generic body, the stack in the log)
 *   2  the byte ceiling     → 413 by Content-Length alone; nothing is read
 *   3  the caller           → anon / optional / user / staff (the permission
 *                             AS THE CALLER, my_permission_answer — the door's
 *                             own core and rule, answered 403 or 428)
 *   3b the beforeParse dials → the denial-of-service choice, spent before
 *                             any byte of the body is read
 *   4  the content type     → 415 before the body is read (a `raw` spec asks
 *                             for none: its body is the caller's own text)
 *   4b the bounded read     → the counting reader, only when a body, form or
 *                             raw is declared; over the ceiling → 413
 *   5  the shape            → params, query, body through their schemas;
 *                             a failure is the route's declared badShape answer;
 *                             a `raw` body is decoded strictly (400 invalidEncoding)
 *   6  the afterParse dials → spend (src/server/dials.ts) after the parse (the default)
 *   7  the handler          → typed ctx in, an answer.ts Response out
 *
 * No byte of a body is buffered for a caller the route has not accepted
 * (ASVS V13.1). A spent dial answers the 429 clientError, or — with
 * `refuseAs` — the posting contract's 200 verdict.
 *
 * OWASP ASVS 5.0 V5/V13/V7; the API Top 10 API1/API4/API8. The primitives
 * (user-client.ts, answer.ts, upstream.ts, catalog-find.server.ts's address
 * reader) stay the one implementation of their concerns — composed, not
 * copied.
 */

export type RouteAuth =
  | "none"
  | "anon"
  | "optional"
  | "user"
  | { staff: { resource: string; action: string } };

type RateBase = {
  /** Foundations turn 8 — a registry dial (src/lib/dials.ts): action, limit, window. */
  dial: Dial;
  /**
   * Whom the dial counts: the signed-in `user`; the network `address` (a limit that protects a
   * write); or the `visitor` (Stage 5 R5T, DEC-880) — the caller's pass when the request carries
   * one, else the address: a limit on what a visitor reads (src/server/visitor-key.ts).
   */
  key: "user" | "address" | "visitor";
  /**
   * Stage 5 (R5T) — with `key: "visitor"` only: a caller without a pass who is over the limit is
   * asked for the robot check (429 `robotCheck` with the site key) instead of refused, when the
   * caller's screen draws the box and the check is on (`spendVisitor`, src/server/visitor-spend.ts).
   */
  challenge?: true;
  /**
   * Foundations turn 3 — a spent dial answers the posting verdict at 200
   * (`{field, reason: reason ?? "rateLimited", detail: resetsAt}`) instead of
   * the 429 clientError.
   */
  refuseAs?: { verdict: { field: string; reason?: string } };
};
/** afterParse (the default) or beforeParse — the denial-of-service choice. */
export type RateSpec = RateBase &
  (
    | {
        when?: "afterParse";
        /**
         * Stage 5 (C5W, INC-2010) — the requests this dial counts, by the parsed query: a route whose
         * shortcut reads (the matches under a search box) must not spend its main reads' dial declares
         * one entry for each.
         */
        only?: (query: Record<string, unknown>) => boolean;
      }
    // INC-2028: before the parse there is no query to choose by, so a dial spent there names no choice
    | { when: "beforeParse"; only?: never }
  );

export type RouteContext<B = unknown, P = unknown, Q = unknown> = {
  request: Request;
  path: string;
  params: P;
  query: Q;
  body: B;
  form: FormData | null;
  /** The body's own text, strictly decoded, for a spec that declares `raw`; null for every other. */
  raw: string | null;
  userId: string | null;
  /** The caller's client (RLS as the caller); null for an anonymous route. */
  supabase: SupabaseClient<Database> | null;
  /** The service client, loaded lazily — only after the caller is verified. */
  service: () => Promise<SupabaseClient<Database>>;
  /** The request's incident id. */
  incident: string;
};

export type RouteSpec<B = unknown, P = unknown, Q = unknown> = {
  path: string;
  auth: RouteAuth;
  params?: z.ZodTypeAny;
  query?: z.ZodTypeAny;
  /** The body's shape; the handler's `body` is this schema's output type. */
  body?: z.ZodType<B>;
  form?: { maxBytes: number };
  /**
   * Stage 3 a2 (ruling 2) — the body as the caller sent it, for a body whose signature is over its
   * own text (a provider's signed report). It stands alone (never with `body` or `form`), its
   * ceiling is `limits.bodyBytes` (required with it), no content type is asked of the caller, and
   * the handler's `raw` is the bytes decoded strictly (invalid UTF-8 answers 400 `invalidEncoding`).
   * The handler parses `raw` itself, after it has checked what the signature covers.
   */
  raw?: true;
  /**
   * `tooLarge` (Foundations turn 12): the word of BOTH 413 answers — by header
   * (step 2) and by the counting reader (step 4b); default `payloadTooLarge`.
   */
  limits?: { bodyBytes?: number; tooLarge?: string };
  /** verdict (the posting contract, default) or clientError (the readers'). */
  badShape?:
    | "verdict"
    | "clientError"
    | ((issue: { part: "params" | "query" | "body"; path: string; code: string }) => Response);
  rate?: RateSpec[];
  handler: (ctx: RouteContext<B, P, Q>) => Promise<Response>;
};

const DEFAULT_BODY_BYTES = 65_536;

/** Step 2 — the byte ceiling by header alone: true when Content-Length is over. */
function overByHeader(request: Request, ceiling: number): boolean {
  const declared = request.headers.get("content-length");
  return declared !== null && Number(declared) > ceiling;
}

/** Step 4b — the counting read. Returns the body's bytes, or null when over. */
async function readBounded(request: Request, ceiling: number): Promise<Uint8Array | null> {
  if (request.body === null) return new Uint8Array(0);
  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let total = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    total += value.byteLength;
    if (total > ceiling) {
      await reader.cancel().catch(() => undefined);
      return null;
    }
    chunks.push(value);
  }
  const bytes = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) {
    bytes.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return bytes;
}

/** A query string as an object; repeated keys are arrays only for array fields. */
function queryObject(url: URL, schema: z.ZodTypeAny): Record<string, unknown> {
  const shape =
    schema instanceof z.ZodObject
      ? (schema.shape as Record<string, z.ZodTypeAny>)
      : ({} as Record<string, z.ZodTypeAny>);
  const out: Record<string, unknown> = {};
  for (const key of new Set(url.searchParams.keys())) {
    const field = shape[key];
    const isArray =
      field !== undefined &&
      (field instanceof z.ZodArray ||
        (field instanceof z.ZodOptional && field.unwrap() instanceof z.ZodArray));
    out[key] = isArray ? url.searchParams.getAll(key) : url.searchParams.get(key);
  }
  return out;
}

function badShapeAnswer(
  mode: NonNullable<RouteSpec["badShape"]>,
  issues: readonly z.core.$ZodIssue[],
  part: "params" | "query" | "body",
): Response {
  const first = issues[0];
  if (typeof mode === "function") {
    return mode({ part, path: first?.path.join(".") ?? "", code: first?.code ?? "badShape" });
  }
  if (mode === "clientError") return clientError("badShape", 400);
  return verdict([
    {
      field: first !== undefined ? first.path.join(".") : "",
      reason: "badShape",
      detail: first?.code,
    },
  ]);
}

/** A body that is not JSON at all: the same badShape answer, no schema issue. */
function malformedJsonAnswer(mode: NonNullable<RouteSpec["badShape"]>): Response {
  if (typeof mode === "function") return mode({ part: "body", path: "", code: "invalid_json" });
  if (mode === "clientError") return clientError("badShape", 400);
  return verdict([{ field: "", reason: "badShape", detail: "invalid_json" }]);
}

export function defineRoute<B = unknown, P = unknown, Q = unknown>(
  spec: RouteSpec<B, P, Q>,
): (args: { request: Request; params: unknown }) => Promise<Response> {
  // A raw spec names its one ceiling in `limits.bodyBytes` and reads the body through no other part.
  if (spec.raw === true) {
    if (spec.body !== undefined || spec.form !== undefined)
      throw new Error(`defineRoute ${spec.path}: raw stands alone, without body or form`);
    if (spec.limits?.bodyBytes === undefined)
      throw new Error(`defineRoute ${spec.path}: raw needs limits.bodyBytes`);
  }
  const ceiling = spec.form?.maxBytes ?? spec.limits?.bodyBytes ?? DEFAULT_BODY_BYTES;
  const tooLarge = spec.limits?.tooLarge ?? "payloadTooLarge";
  const badShape = spec.badShape ?? "verdict";

  return async ({ request, params: rawParams }) => {
    const incident = crypto.randomUUID();
    try {
      // (2) the byte ceiling by header — nothing is read.
      const needsBody = spec.body !== undefined || spec.form !== undefined || spec.raw === true;
      if (needsBody && overByHeader(request, ceiling)) {
        return clientError(tooLarge, 413);
      }

      // (3) the caller.
      let userId: string | null = null;
      let supabase: SupabaseClient<Database> | null = null;
      const staff = typeof spec.auth === "object" ? spec.auth.staff : null;
      const mode = staff !== null ? "user" : spec.auth;
      if (mode === "none") {
        // No identity, environment check or Authorization read; service stays lazy.
      } else if (mode === "anon") {
        supabase = anonymousClient();
        if (supabase === null) {
          const refused = refuseUserClient(spec.path, {
            supabase: null,
            userId: null,
            reason: "serverEnv",
            message: "supabase server env missing",
          });
          if (refused !== null) return refused;
        }
      } else if (mode === "user" || (mode === "optional" && request.headers.has("Authorization"))) {
        const caller = await userClientFromRequest(request);
        const refused = refuseUserClient(spec.path, caller);
        if (refused !== null) return refused;
        userId = caller.userId;
        supabase = caller.supabase;
      } else {
        supabase = anonymousClient();
      }
      if (staff !== null && supabase !== null && userId !== null) {
        // Foundations turn 11 / DEC-465 — the one staff check (user-client.ts), answered as a door
        // answers: a refusal of the permission is 403, a session that has not used its second
        // factor is the one step-up answer (428). An error throws.
        const answer = await callerHasPermission(supabase, `${staff.resource}:${staff.action}`);
        if (answer === "denied") return clientError("forbidden", 403);
        if (answer !== "allowed") return stepUpRequired(answer === "stepUpNoFactor");
      }

      // (3b) the dials a route declares before the parse (the denial-of-service choice).
      const spend = async (entry: RateSpec): Promise<Response | null> => {
        try {
          const spent =
            entry.key === "visitor"
              ? await spendVisitor(request, entry.dial, { challenge: entry.challenge === true })
              : {
                  ...(await spendDial(
                    entry.dial,
                    entry.key === "user" ? (userId ?? "anonymous") : addressKey(request),
                  )),
                  challenge: null,
                };
          if (!spent.allowed) {
            if (entry.refuseAs !== undefined) {
              return verdict([
                {
                  field: entry.refuseAs.verdict.field,
                  reason: entry.refuseAs.verdict.reason ?? "rateLimited",
                  detail: spent.resetsAt ?? undefined,
                },
              ]);
            }
            return visitorRefusal(spent);
          }
          return null;
        } catch {
          return upstreamUnavailable(spec.path, `rate limit ${entry.dial.action}`, 0);
        }
      };
      for (const entry of spec.rate ?? []) {
        if ((entry.when ?? "afterParse") === "beforeParse") {
          const refused = await spend(entry);
          if (refused !== null) return refused;
        }
      }

      // (4) the content type — before the body is read.
      const contentType = request.headers.get("content-type") ?? "";
      if (spec.body !== undefined && !contentType.toLowerCase().startsWith("application/json")) {
        return clientError("unsupportedMediaType", 415);
      }
      if (spec.form !== undefined && !contentType.toLowerCase().startsWith("multipart/form-data")) {
        return clientError("unsupportedMediaType", 415);
      }

      // (4b) the bounded read — only now, for an accepted caller.
      let bytes: Uint8Array | null = null;
      if (needsBody) {
        bytes = await readBounded(request, ceiling);
        if (bytes === null) return clientError(tooLarge, 413);
      }

      // (5) the shape.
      let params: P = undefined as P;
      if (spec.params !== undefined) {
        const parsed = spec.params.safeParse(rawParams ?? {});
        if (!parsed.success) return badShapeAnswer(badShape, parsed.error.issues, "params");
        params = parsed.data as P;
      }
      let query: Q = undefined as Q;
      if (spec.query !== undefined) {
        const parsed = spec.query.safeParse(queryObject(new URL(request.url), spec.query));
        if (!parsed.success) return badShapeAnswer(badShape, parsed.error.issues, "query");
        query = parsed.data as Q;
      }
      let body: B = undefined as B;
      if (spec.body !== undefined) {
        // Foundations turn 12 — RFC 8259 §8.1: a JSON body is UTF-8; invalid
        // bytes are refused by name, never turned into U+FFFD.
        let text: string;
        try {
          text = new TextDecoder("utf-8", { fatal: true }).decode(bytes ?? new Uint8Array(0));
        } catch {
          return clientError("invalidEncoding", 400);
        }
        let raw: unknown;
        try {
          raw = JSON.parse(text);
        } catch {
          return malformedJsonAnswer(badShape);
        }
        const parsed = spec.body.safeParse(raw);
        if (!parsed.success) return badShapeAnswer(badShape, parsed.error.issues, "body");
        body = parsed.data as B;
      }
      let form: FormData | null = null;
      if (spec.form !== undefined) {
        // The counting reader already consumed the stream; parse the bytes.
        // An ArrayBuffer copy, not a Blob: every runtime's Request reads it whole.
        const owned = new Uint8Array(bytes?.byteLength ?? 0);
        if (bytes !== null) owned.set(bytes);
        const rebuilt = new Request(request.url, {
          method: request.method,
          headers: request.headers,
          body: owned.buffer,
        });
        try {
          form = await rebuilt.formData();
        } catch {
          // Foundations turn 4 — an unreadable multipart body is the route's
          // badShape answer (`{field:"body"}`, the upload's contract), not a 500.
          if (typeof badShape === "function") {
            return badShape({ part: "body", path: "body", code: "badShape" });
          }
          if (badShape === "clientError") return clientError("badShape", 400);
          return verdict([{ field: "body", reason: "badShape" }]);
        }
      }
      let raw: string | null = null;
      if (spec.raw === true) {
        // Stage 3 a2 (ruling 2) — the body's own text, strictly decoded and handed on unparsed.
        // `ignoreBOM` keeps a leading byte-order mark in the text: a signature covers every byte.
        try {
          raw = new TextDecoder("utf-8", { fatal: true, ignoreBOM: true }).decode(
            bytes ?? new Uint8Array(0),
          );
        } catch {
          return clientError("invalidEncoding", 400);
        }
      }

      // (6) the afterParse dials — the default.
      for (const entry of spec.rate ?? []) {
        if (
          (entry.when ?? "afterParse") === "afterParse" &&
          (entry.only === undefined || entry.only((query ?? {}) as Record<string, unknown>))
        ) {
          const refused = await spend(entry);
          if (refused !== null) return refused;
        }
      }

      // (7) the handler.
      return await spec.handler({
        request,
        path: spec.path,
        params,
        query,
        body,
        form,
        raw,
        userId,
        supabase,
        service: async () => {
          const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
          return supabaseAdmin;
        },
        incident,
      });
    } catch (error) {
      // (1) the outer catch; a client that left is not a server error (INC-871).
      return clientAborted(request) ?? serverError(spec.path, error);
    }
  };
}
