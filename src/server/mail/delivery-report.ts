import { z } from "zod";

/**
 * Stage 3 a2 (DEC-700, contract 11) — THE PROVIDER'S REPORT, READ. Called only after the report's
 * signature has been verified over its raw text (svix.ts). It reads the four fields the sender
 * records from and nothing else: `type`, the report's own `created_at`, `data.email_id` and, for a
 * bounce, `data.bounce.type`. Every other key the provider sends is dropped unread, which is why
 * this shape is not `.strict()`: the provider owns the payload and adds keys; the route's own
 * input (the signed text) is bounded and strictly decoded by `defineRoute`'s `raw` part.
 *
 *   email.delivered                          → delivered
 *   email.bounced with bounce.type Permanent → bounced
 *   email.complained                         → complained
 *   a Temporary or other bounce, any other type → ignored (the provider keeps retrying a soft bounce
 *     itself; the types the sender does not act on are counted by name in the log, never written)
 *   a body that fails the shape               → unreadable (a retry cannot mend it)
 *
 * The report carries the recipient's address and the subject in other keys; they are never read here.
 */
const report = z.object({
  type: z.string().min(1).max(100),
  created_at: z.string().min(1).max(64),
  data: z.object({
    email_id: z.string().min(1).max(200),
    bounce: z.object({ type: z.string().max(40).optional() }).optional(),
  }),
});

/** What the sender writes; the strings are `notice_delivery_record`'s own words. */
export type RecordedKind = "delivered" | "bounced" | "complained";

export type DeliveryReport =
  | { kind: RecordedKind; emailId: string; at: string }
  | { kind: "ignored"; type: string }
  | { kind: "unreadable" };

const TYPE_WORD = /^[a-z][a-z0-9_.]{0,59}$/;
const FIRST_FIVE_DIGIT_YEAR = Date.UTC(10_000, 0, 1);

/** The provider's type, for a log line only when it is a plain event word; anything else is `other`. */
export function typeWord(type: string): string {
  return TYPE_WORD.test(type) ? type : "other";
}

/** The raw text's report, or `unreadable`: invalid JSON, a missing field or an unreadable timestamp. */
export function readDeliveryReport(raw: string): DeliveryReport {
  let json: unknown;
  try {
    json = JSON.parse(raw);
  } catch {
    return { kind: "unreadable" };
  }
  const parsed = report.safeParse(json);
  if (!parsed.success) return { kind: "unreadable" };
  const { type, created_at: createdAt, data } = parsed.data;
  const instant = Date.parse(createdAt);
  // A four-digit year only: the instant is written as ISO text the database reads as a timestamp.
  if (!Number.isFinite(instant) || instant < 0 || instant >= FIRST_FIVE_DIGIT_YEAR)
    return { kind: "unreadable" };
  const at = new Date(instant).toISOString();
  if (type === "email.delivered") return { kind: "delivered", emailId: data.email_id, at };
  if (type === "email.bounced" && data.bounce?.type === "Permanent")
    return { kind: "bounced", emailId: data.email_id, at };
  if (type === "email.complained") return { kind: "complained", emailId: data.email_id, at };
  return { kind: "ignored", type: typeWord(type) };
}
