import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { fromLine, mailConfigured, sendMail, type Mail } from "./resend";

/**
 * Stage 3 a2 (contract 8) — THE MAIL ADAPTER's mapping, one case for each line of the contract.
 *
 * The fixtures are the provider's own documented answers, each named with its page (read 17 Dec 2026):
 *   SEND  https://resend.com/docs/api-reference/emails/send-email — the 200 body `{"id": …}`
 *   ERR   https://resend.com/docs/api-reference/errors — each error's status, type and message
 * The provider's message text is a canary: it must reach no log line and no outcome.
 */
const SEND_OK = JSON.stringify({ id: "49a3999c-0ce1-4ea6-ab68-afcd6dc2e794" });
const ERR = {
  rateLimit: {
    status: 429,
    name: "rate_limit_exceeded",
    message:
      "Too many requests. Please limit the number of requests per second. Or contact support to increase rate limit.",
  },
  dailyQuota: {
    status: 429,
    name: "daily_quota_exceeded",
    message: "You have exceeded your daily email sending quota.",
  },
  appError: { status: 500, name: "application_error", message: "An unexpected error occurred." },
  unavailable: {
    status: 503,
    name: "service_unavailable",
    message: "API is temporarily unavailable",
  },
  inFlight: {
    status: 409,
    name: "concurrent_idempotent_requests",
    message: "There is another request in progress with the same idempotency key.",
  },
  validation: {
    status: 400,
    name: "validation_error",
    message: "An error was found with one or more fields in the request.",
  },
  noKey: { status: 401, name: "missing_api_key", message: "Missing API Key" },
  forbidden: {
    status: 403,
    name: "validation_error",
    message: "The `domain.com` domain is not verified. Please, add and verify your domain.",
  },
  notFound: {
    status: 404,
    name: "not_found",
    message: "The requested endpoint does not exist.",
  },
  missingField: {
    status: 422,
    name: "missing_required_field",
    message: "The request body is missing one or more required fields.",
  },
} as const;

function errorAnswer(entry: { status: number; name: string; message: string }): Response {
  return new Response(JSON.stringify({ name: entry.name, message: entry.message }), {
    status: entry.status,
  });
}

function mail(over: Partial<Mail> = {}): Mail {
  return {
    to: "person@example.test",
    from: '"Desk" <desk@example.test>',
    replyTo: null,
    subject: "A subject",
    text: "A text",
    html: "<p>A text</p>",
    headers: {},
    idempotencyKey: crypto.randomUUID(),
    ...over,
  };
}

let key = "";
let lines: string[] = [];

function stubFetch(handler: (url: string, init: RequestInit) => Promise<Response>) {
  const fetchStub = vi.fn(async (url: string | URL | Request, init?: RequestInit) =>
    handler(String(url), init ?? {}),
  );
  vi.stubGlobal("fetch", fetchStub);
  return fetchStub;
}

beforeEach(() => {
  key = `k-${crypto.randomUUID()}`;
  vi.stubEnv("RESEND_API_KEY", key);
  vi.stubEnv("E2E_FAKE_MAIL", "");
  vi.stubEnv("E2E_FAKE_TRANSLATE", "");
  lines = [];
  for (const level of ["info", "warn", "error"] as const) {
    vi.spyOn(console, level).mockImplementation((...parts: unknown[]) => {
      lines.push(parts.map((part) => String(part)).join(" "));
    });
  }
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("the mail adapter (Stage 3 a2, contract 8)", () => {
  it("MSD-2a a 2xx whose body holds a string id is sent, and the request is the documented one", async () => {
    const sent = mail({ replyTo: "reply@example.test", headers: { "List-Unsubscribe": "<x>" } });
    const fetchStub = stubFetch(async () => new Response(SEND_OK, { status: 200 }));
    expect(await sendMail(sent)).toEqual({
      kind: "sent",
      providerId: "49a3999c-0ce1-4ea6-ab68-afcd6dc2e794",
    });
    expect(fetchStub).toHaveBeenCalledTimes(1);
    const [url, init] = fetchStub.mock.calls[0] ?? [];
    expect(String(url)).toBe("https://api.resend.com/emails");
    expect(init?.method).toBe("POST");
    const headers = new Headers(init?.headers);
    expect(headers.get("authorization")).toBe(`Bearer ${key}`);
    expect(headers.get("idempotency-key")).toBe(sent.idempotencyKey);
    expect(headers.get("content-type")).toBe("application/json");
    expect(init?.signal).toBeInstanceOf(AbortSignal);
    expect(JSON.parse(String(init?.body))).toEqual({
      from: sent.from,
      to: [sent.to],
      subject: sent.subject,
      text: sent.text,
      html: sent.html,
      headers: { "List-Unsubscribe": "<x>" },
      reply_to: "reply@example.test",
    });
  });

  it("MSD-2b a mail with no reply-to carries no reply_to key", async () => {
    const fetchStub = stubFetch(async () => new Response(SEND_OK, { status: 200 }));
    await sendMail(mail());
    expect(Object.keys(JSON.parse(String(fetchStub.mock.calls[0]?.[1]?.body))).sort()).toEqual([
      "from",
      "headers",
      "html",
      "subject",
      "text",
      "to",
    ]);
  });

  it("MSD-2c a 2xx that does not parse to an object with a string id fails as unusableAnswer", async () => {
    for (const body of ["{}", '{"id": 7}', '{"id": ""}', "not json", "null"]) {
      stubFetch(async () => new Response(body, { status: 200 }));
      expect(await sendMail(mail()), body).toEqual({ kind: "failed", why: "unusableAnswer" });
    }
    // An id longer than the outbox column keeps is no id the record can store.
    stubFetch(async () => new Response(JSON.stringify({ id: "x".repeat(101) }), { status: 200 }));
    expect(await sendMail(mail())).toEqual({ kind: "failed", why: "unusableAnswer" });
  });

  it("MSD-2d a 429 retries as rateLimited, for a rate and for a quota alike", async () => {
    for (const entry of [ERR.rateLimit, ERR.dailyQuota]) {
      stubFetch(async () => errorAnswer(entry));
      expect(await sendMail(mail()), entry.name).toEqual({ kind: "retry", why: "rateLimited" });
    }
  });

  it("MSD-2e a 5xx and the provider's in-flight 409 retry as unavailable", async () => {
    for (const entry of [ERR.appError, ERR.unavailable, ERR.inFlight]) {
      stubFetch(async () => errorAnswer(entry));
      expect(await sendMail(mail()), entry.name).toEqual({ kind: "retry", why: "unavailable" });
    }
  });

  it("MSD-2f a thrown fetch retries as unavailable and the deadline as timeout", async () => {
    stubFetch(async () => {
      throw new TypeError("fetch failed");
    });
    expect(await sendMail(mail())).toEqual({ kind: "retry", why: "unavailable" });
    stubFetch(async () => {
      throw new DOMException("the operation timed out", "TimeoutError");
    });
    expect(await sendMail(mail())).toEqual({ kind: "retry", why: "timeout" });
  });

  it("MSD-2g a deadline while the answer's body is read retries as timeout", async () => {
    stubFetch(
      async () =>
        new Response(
          new ReadableStream({
            start(controller) {
              controller.error(new DOMException("the operation timed out", "TimeoutError"));
            },
          }),
          { status: 200 },
        ),
    );
    expect(await sendMail(mail())).toEqual({ kind: "retry", why: "timeout" });
  });

  it("MSD-2h every other 4xx fails as refused", async () => {
    for (const entry of [ERR.validation, ERR.notFound, ERR.missingField]) {
      stubFetch(async () => errorAnswer(entry));
      expect(await sendMail(mail()), `${entry.status} ${entry.name}`).toEqual({
        kind: "failed",
        why: "refused",
      });
    }
  });

  it("MSD-2n a 401 and a 403 are not_authorised: the account's fault, no word about the mail, and nothing the provider said", async () => {
    for (const entry of [ERR.noKey, ERR.forbidden]) {
      stubFetch(async () => errorAnswer(entry));
      const answer = await sendMail(mail());
      expect(answer, `${entry.status} ${entry.name}`).toEqual({ kind: "not_authorised" });
      expect(JSON.stringify(answer)).not.toContain(entry.message);
    }
    expect(lines.join("\n")).not.toContain(key);
  });

  it("MSD-2i no key is not_configured and nothing is fetched, even under the stand-in", async () => {
    const fetchStub = stubFetch(async () => new Response(SEND_OK, { status: 200 }));
    vi.stubEnv("RESEND_API_KEY", "");
    expect(mailConfigured()).toBe(false);
    expect(await sendMail(mail())).toEqual({ kind: "not_configured" });
    vi.stubEnv("RESEND_API_KEY", "   ");
    expect(await sendMail(mail())).toEqual({ kind: "not_configured" });
    vi.stubEnv("RESEND_API_KEY", "");
    vi.stubEnv("E2E_FAKE_MAIL", "1");
    expect(await sendMail(mail())).toEqual({ kind: "not_configured" });
    expect(fetchStub).not.toHaveBeenCalled();
    vi.stubEnv("RESEND_API_KEY", key);
    expect(mailConfigured()).toBe(true);
  });

  it("MSD-2j under the stand-in nothing is sent: sent with e2e-<key>, and a recipient's first word picks retry or refuse", async () => {
    const fetchStub = stubFetch(async () => new Response(SEND_OK, { status: 200 }));
    vi.stubEnv("E2E_FAKE_MAIL", "1");
    const plain = mail();
    expect(await sendMail(plain)).toEqual({
      kind: "sent",
      providerId: `e2e-${plain.idempotencyKey}`,
    });
    expect(await sendMail(mail({ to: "retry.one@example.test" }))).toEqual({
      kind: "retry",
      why: "unavailable",
    });
    expect(await sendMail(mail({ to: "Refuse.one@example.test" }))).toEqual({
      kind: "failed",
      why: "refused",
    });
    expect(fetchStub).not.toHaveBeenCalled();
  });

  it("MSD-2k the stand-in answers only when its flag is set: a recipient's first word is nothing to the real path", async () => {
    const fetchStub = stubFetch(async () => new Response(SEND_OK, { status: 200 }));
    expect(await sendMail(mail({ to: "retry.one@example.test" }))).toEqual({
      kind: "sent",
      providerId: "49a3999c-0ce1-4ea6-ab68-afcd6dc2e794",
    });
    expect(fetchStub).toHaveBeenCalledTimes(1);
  });

  it("MSD-2l the key and the provider's text appear in no log line and no outcome", async () => {
    const seen: unknown[] = [];
    for (const entry of [ERR.rateLimit, ERR.forbidden, ERR.appError, ERR.noKey]) {
      stubFetch(async () => errorAnswer(entry));
      seen.push(await sendMail(mail()));
    }
    stubFetch(async () => new Response(SEND_OK, { status: 200 }));
    seen.push(await sendMail(mail()));
    stubFetch(async () => new Response(`<html>${ERR.forbidden.message}</html>`, { status: 200 }));
    seen.push(await sendMail(mail()));
    const everything = `${lines.join("\n")}\n${JSON.stringify(seen)}`;
    expect(lines.length).toBeGreaterThan(0);
    expect(everything).not.toContain(key);
    for (const entry of Object.values(ERR)) {
      expect(everything).not.toContain(entry.message);
      expect(everything).not.toContain(entry.name);
    }
    expect(everything).not.toContain("person@example.test");
    expect(lines.every((line) => line.startsWith("[upstream] resend "))).toBe(true);
  });

  it("MSD-2m the sender's line carries a name without brackets, quotes or control characters", () => {
    expect(fromLine(null, "desk@example.test")).toBe("desk@example.test");
    expect(fromLine("  ", "desk@example.test")).toBe("desk@example.test");
    expect(fromLine("The Desk", "desk@example.test")).toBe('"The Desk" <desk@example.test>');
    expect(fromLine('Bad <x@y.test>"\r\nBcc: z', "desk@example.test")).toBe(
      '"Bad x@y.test Bcc: z" <desk@example.test>',
    );
  });
});
