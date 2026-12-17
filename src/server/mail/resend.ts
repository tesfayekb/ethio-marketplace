import { z } from "zod";

import { mailStandIn } from "@/server/mail/stand-in";
import { isDeadline, upstream } from "@/server/upstream";

/**
 * Stage 3 a2 (DEC-700, contract 8) — THE MAIL ADAPTER, the one file that names the provider's host
 * and the secret `RESEND_API_KEY` (CF-NSEND-1). A new provider is one more adapter file behind the
 * same typed outcomes; nothing else in the repository knows who carries the mail.
 *
 * One POST to the provider's send address through `upstream` (label `resend`, a deadline), with the
 * outbox row's id as the `Idempotency-Key`, so a try the provider already took is never sent twice.
 * Every answer is mapped to a typed `MailOutcome`; the provider's own words (its body, its error
 * message) are never logged, stored or returned — only a closed list of code words that pass the
 * outbox's `last_failure` CHECK (`^[a-z][A-Za-z0-9]{0,39}$`).
 *
 * Provider pages read on 17 Dec 2026 (the fixtures of resend.test.ts are their documented bodies):
 *   https://resend.com/docs/api-reference/emails/send-email   (the body's keys, the answer `{id}`)
 *   https://resend.com/docs/api-reference/errors              (the status of each error)
 *   https://raw.githubusercontent.com/resend/resend-openapi/main/resend.yaml  (the field names)
 */
const SEND_URL = "https://api.resend.com/emails";
const DEADLINE_MS = 10_000;

export const MAIL_FAILURES = [
  "timeout",
  "unavailable",
  "rateLimited",
  "refused",
  "unusableAnswer",
] as const;
export type MailFailure = (typeof MAIL_FAILURES)[number];

/**
 * Every outcome the adapter can answer, in one closed list. `not_configured` (no key) and
 * `not_authorised` (the provider refused the key or the sender's domain: a configuration fault, not
 * a verdict on one mail) say nothing about a row; the job decides each kind in one exhaustive
 * switch and its test walks this list (INC-1662).
 */
export const MAIL_OUTCOME_KINDS = [
  "sent",
  "retry",
  "failed",
  "not_configured",
  "not_authorised",
] as const;

export type MailOutcome =
  | { kind: "sent"; providerId: string }
  | { kind: "retry"; why: MailFailure }
  | { kind: "failed"; why: MailFailure }
  | { kind: "not_configured" }
  | { kind: "not_authorised" };

export type Mail = {
  /** One bare address. */
  to: string;
  /** `Name <address>` or a bare address (see `fromLine`). */
  from: string;
  replyTo: string | null;
  subject: string;
  text: string;
  html: string;
  headers: Readonly<Record<string, string>>;
  /** The outbox row's id: the provider treats a repeat of it as the same send. */
  idempotencyKey: string;
};

/** The outbox column's own bound for a provider id. */
const PROVIDER_ID_MAX = 100;
const sendAnswer = z.object({ id: z.string().min(1).max(PROVIDER_ID_MAX) });

function apiKey(): string {
  return (process.env["RESEND_API_KEY"] ?? "").trim();
}

/** Asked first by the job, and it reads no network: is there a key to send with? */
export function mailConfigured(): boolean {
  return apiKey() !== "";
}

/** `Name <address>`; the name loses every control character and bracket, so a stored name never reshapes the line. */
export function fromLine(name: string | null, address: string): string {
  const clean = (name ?? "")
    .replace(/[\p{Cc}<>"]/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
  return clean === "" ? address : `"${clean}" <${address}>`;
}

/** E2E only: nothing is sent; a recipient's first word picks the outcome so a test reaches each one. */
function standIn(mail: Mail): MailOutcome {
  const first = mail.to.trim().toLowerCase();
  if (first.startsWith("retry.")) return { kind: "retry", why: "unavailable" };
  if (first.startsWith("refuse.")) return { kind: "failed", why: "refused" };
  return { kind: "sent", providerId: `e2e-${mail.idempotencyKey}` };
}

export async function sendMail(mail: Mail): Promise<MailOutcome> {
  const key = apiKey();
  if (key === "") return { kind: "not_configured" };
  if (mailStandIn()) return standIn(mail);

  let response: Response;
  try {
    response = await upstream(
      SEND_URL,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${key}`,
          "Content-Type": "application/json",
          "Idempotency-Key": mail.idempotencyKey,
        },
        body: JSON.stringify({
          from: mail.from,
          to: [mail.to],
          subject: mail.subject,
          text: mail.text,
          html: mail.html,
          headers: mail.headers,
          ...(mail.replyTo === null ? {} : { reply_to: mail.replyTo }),
        }),
      },
      { timeoutMs: DEADLINE_MS, label: "resend" },
    );
  } catch (error) {
    return { kind: "retry", why: isDeadline(error) ? "timeout" : "unavailable" };
  }

  if (response.ok) {
    try {
      const parsed = sendAnswer.safeParse(await response.json());
      return parsed.success
        ? { kind: "sent", providerId: parsed.data.id }
        : { kind: "failed", why: "unusableAnswer" };
    } catch (error) {
      // A deadline while the body was read is a retry (the idempotency key makes it safe); a body
      // that is not JSON is an answer we cannot use.
      return isDeadline(error)
        ? { kind: "retry", why: "timeout" }
        : { kind: "failed", why: "unusableAnswer" };
    }
  }

  // The provider's error body is never read: the status alone decides (its page names each one).
  void response.body?.cancel().catch(() => undefined);
  const status = response.status;
  // 401 (a missing or invalid key) and 403 (a domain not verified, a key without the right): the
  // account, not this mail — the job stops and no row is recorded for it (INC-1662).
  if (status === 401 || status === 403) return { kind: "not_authorised" };
  if (status === 429) return { kind: "retry", why: "rateLimited" };
  // 409: the provider's answer for an idempotency key in flight; 5xx: it is down.
  if (status === 409 || status >= 500) return { kind: "retry", why: "unavailable" };
  if (status >= 400) return { kind: "failed", why: "refused" };
  return { kind: "failed", why: "unusableAnswer" };
}
