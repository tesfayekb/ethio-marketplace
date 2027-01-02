import { createHash, randomUUID } from "node:crypto";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { errorText } from "@/lib/error-text";

/**
 * Cursor stage 3 x2 (contract 5, DEC-463) — THE CONTACT INTAKE'S TWO ROUTES, CTI-1 to CTI-8. The
 * service client, the dials, the caller, the words and the provider are counted fakes: what each
 * route asks, in which order, and what it sends are judged here. Every address and id is made at
 * run time.
 */
const state = {
  rpc: [] as Array<{ name: string; args: Record<string, unknown> }>,
  open: { case: randomUUID(), mail: true } as unknown,
  confirmed: true as boolean,
  dials: [] as Array<{ action: string; key: string }>,
  spentOut: new Set<string>(),
  caller: null as string | null,
  mails: [] as Array<Record<string, unknown>>,
  outcome: { kind: "sent", providerId: "p1" } as unknown,
  words: {} as Record<string, string>,
  routeErrors: [] as string[],
};

vi.mock("@/server/supabase/user-client", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/server/supabase/user-client")>()),
  logRouteError: (_path: string, error: unknown) => {
    state.routeErrors.push(errorText(error));
  },
  consumeRate: async (action: string, key: string) => {
    state.dials.push({ action, key });
    return { allowed: !state.spentOut.has(action), resetsAt: "2026-12-24T12:00:00Z", remaining: 0 };
  },
  userClientFromRequest: async () => ({ supabase: {}, userId: state.caller, reason: null }),
}));
vi.mock("@/server/visitor-key", () => ({
  addressKey: () => "hashed:203.0.113.9",
  visitorKey: () => ({ key: "hashed:203.0.113.9", pass: false }),
  subjectKey: (text: string) => `hashed:${text}`,
}));
vi.mock("@/integrations/supabase/client.server", () => ({
  supabaseAdmin: {
    rpc: async (name: string, args: Record<string, unknown>) => {
      state.rpc.push({ name, args });
      if (name === "case_contact_open") return { data: state.open, error: null };
      if (name === "case_address_confirm") return { data: state.confirmed, error: null };
      return { data: true, error: null };
    },
    from: (table: string) => ({
      select: () => ({
        eq: async () => ({
          data:
            table === "notice_channels"
              ? [{ stream: "transactional" }]
              : [{ from_name: "ethio.com", from_address: "no-reply@ethio.test", reply_to: null }],
          error: null,
        }),
      }),
    }),
  },
}));
vi.mock("@/server/jobs/notice-send", () => ({
  noticeDoors: () => ({
    footer: async () => ({ operator: "Scratch Operator", address: "1 Scratch Road" }),
  }),
}));
vi.mock("@/server/mail/mail-words", () => ({
  wordsReader: () => ({
    language: async (code: string) => ({ code, dir: "ltr", words: state.words }),
  }),
}));
vi.mock("@/server/mail/resend", () => ({
  mailConfigured: () => true,
  fromLine: (name: string | null, address: string) => `${name ?? ""} <${address}>`,
  sendMail: async (mail: Record<string, unknown>) => {
    state.mails.push(mail);
    return state.outcome;
  },
}));

const contact = await import("@/routes/api/public/contact");
const confirm = await import("@/routes/api/public/contact.confirm");

type Handler = (ctx: { request: Request; params: unknown }) => Promise<Response>;
const post = (contact.Route.options as { server: { handlers: { POST: Handler } } }).server.handlers;
const link = (confirm.Route.options as { server: { handlers: { GET: Handler; POST: Handler } } })
  .server.handlers;
const SITE = "https://ethio.com";

const EMAIL = ["person", "example.invalid"].join("@");
const SUBJECT = "scratch subject line";
const TEXT = "scratch words only the person wrote";
const send = (over: Record<string, unknown> = {}, headers: Record<string, string> = {}) =>
  post.POST({
    request: new Request(`${SITE}/api/public/contact`, {
      method: "POST",
      headers: { "content-type": "application/json", ...headers },
      body: JSON.stringify({
        subject: SUBJECT,
        text: TEXT,
        email: EMAIL,
        language: "en",
        client: randomUUID(),
        ...over,
      }),
    }),
    params: {},
  });
const opened = () => state.rpc.filter((call) => call.name === "case_contact_open");

beforeEach(() => {
  state.rpc = [];
  state.open = { case: randomUUID(), mail: true };
  state.confirmed = true;
  state.dials = [];
  state.spentOut = new Set();
  state.caller = null;
  state.mails = [];
  state.outcome = { kind: "sent", providerId: "p1" };
  state.words = {
    "mail.case.confirm.subject": "Confirm your address",
    "mail.case.confirm.body": "Open the link to confirm.",
    "mail.open": "Open",
    "mail.footer.why": "You wrote to us.",
  };
  state.routeErrors = [];
});
afterEach(() => vi.restoreAllMocks());

describe("CTI — the contact intake", () => {
  it("CTI-1 a body over the ceiling is refused before it is read: no dial, no case", async () => {
    const request = new Request(`${SITE}/api/public/contact`, {
      method: "POST",
      headers: { "content-type": "application/json", "content-length": "40000" },
      body: "{}",
    });
    const answer = await post.POST({ request, params: {} });
    expect(answer.status).toBe(413);
    expect(request.bodyUsed).toBe(false);
    expect(state.dials).toEqual([]);
    expect(state.rpc).toEqual([]);
  });

  it("CTI-2 each dial is spent only after the body has parsed", async () => {
    for (const over of [
      { subject: "" },
      { subject: "a".repeat(121) },
      { subject: "a\nb" },
      { text: "a".repeat(4001) },
      { email: "not-an-address" },
      { language: "English" },
      { client: "not-an-id" },
      { sender: randomUUID() },
    ]) {
      expect((await send(over)).status).toBe(400);
    }
    expect(state.dials).toEqual([]);
    expect(state.rpc).toEqual([]);
    await send();
    expect(state.dials).toEqual([
      { action: "contact:network", key: "hashed:203.0.113.9" },
      { action: "contact:address", key: `hashed:${EMAIL}` },
    ]);
  });

  it("CTI-3 signed in, it opens a contact case for the caller: no address, no mail, no address dial", async () => {
    state.caller = randomUUID();
    state.open = { case: randomUUID(), mail: false };
    const answer = await send({ email: undefined }, { Authorization: "Bearer scratch" });
    expect(answer.status).toBe(200);
    expect(await answer.json()).toEqual({ ok: true });
    expect(opened()[0]?.args).toMatchObject({
      p_person: state.caller,
      p_email: null,
      p_token_hash: null,
      p_subject: SUBJECT,
      p_text: TEXT,
    });
    expect(state.dials.map((dial) => dial.action)).toEqual(["contact:network"]);
    expect(state.mails).toEqual([]);
  });

  it("CTI-4 signed out, the address is mailed once: our words and a one-time link, never the person's text, the database holding the token's hash", async () => {
    const answer = await send();
    expect(await answer.json()).toEqual({ ok: true, confirmation: "sent" });
    expect(state.mails).toHaveLength(1);
    const mail = state.mails[0] ?? {};
    const all = [mail["subject"], mail["text"], mail["html"]].join("\n");
    expect(mail["to"]).toBe(EMAIL);
    expect(all).not.toContain(SUBJECT);
    expect(all).not.toContain(TEXT);
    const token = /\/help\/confirm\?token=([A-Za-z0-9_-]+)/.exec(String(mail["text"]))?.[1];
    expect(token).toBeDefined();
    expect(String(mail["text"])).toContain(`${SITE}/help/confirm?token=`);
    expect(String(mail["text"])).not.toContain("/api/");
    expect(opened()[0]?.args).toMatchObject({
      p_person: null,
      p_email: EMAIL,
      p_token_hash: createHash("sha256")
        .update(token ?? "")
        .digest("hex"),
    });
    expect(JSON.stringify(state.rpc)).not.toContain(token);
    expect(state.rpc.at(-1)).toEqual({
      name: "case_contact_mailed",
      args: { p_case: (state.open as { case: string }).case, p_sent: true },
    });
  });

  const confirmAt = (method: "GET" | "POST", query: string) =>
    link[method]({
      request: new Request(`${SITE}/api/public/contact/confirm${query}`, { method }),
      params: {},
    });

  it("CTI-5 a good, a used, an ended and a shapeless token are answered with the same words", async () => {
    const good = await confirmAt("POST", "?token=good-token");
    expect(good.status).toBe(200);
    const words = await good.text();
    state.confirmed = false;
    for (const query of ["?token=good-token", "?token=ended-token", "", "?token=a&b=1"]) {
      const answer = await confirmAt("POST", query);
      expect(answer.status).toBe(200);
      expect(await answer.text()).toBe(words);
    }
    expect(state.rpc.map((call) => call.name)).toEqual(Array(3).fill("case_address_confirm"));
    expect(state.rpc[0]?.args).toEqual({
      p_token_hash: createHash("sha256").update("good-token").digest("hex"),
    });
  });

  it("CCN-1 opening the link confirms nothing: GET answers 303 to the page with the token, and to the page alone when there is none", async () => {
    const opened = await confirmAt("GET", "?token=good-token");
    expect(opened.status).toBe(303);
    expect(opened.headers.get("Location")).toBe("/help/confirm?token=good-token");
    for (const query of ["", "?token=a&b=1"]) {
      const answer = await confirmAt("GET", query);
      expect(answer.status).toBe(303);
      expect(answer.headers.get("Location")).toBe("/help/confirm");
    }
    expect(state.rpc).toEqual([]);
    expect(state.dials).toEqual([]);
  });

  it("CCN-2 POST confirms under the contact:confirm dial for one address; a spent dial confirms nothing", async () => {
    expect((await confirmAt("POST", "?token=good-token")).status).toBe(200);
    expect(state.dials).toEqual([{ action: "contact:confirm", key: "hashed:203.0.113.9" }]);
    expect(state.rpc.map((call) => call.name)).toEqual(["case_address_confirm"]);
    state.spentOut.add("contact:confirm");
    expect((await confirmAt("POST", "?token=good-token")).status).toBe(429);
    expect(state.rpc).toHaveLength(1);
  });

  it("LNK-1 a link off the site in the subject or the text is refused linkNotAllowed: nothing is written and no address dial spent; a page of ours passes", async () => {
    const links = [
      "see https://example.org/offer",
      "see www.example.org",
      "see example[.]com",
      "javascript:alert",
      "192.0.2.7/x",
    ];
    for (const bad of links) {
      for (const over of [{ subject: bad }, { text: bad }]) {
        const answer = await send(over);
        expect(answer.status).toBe(422);
        expect(await answer.json()).toEqual({ error: "linkNotAllowed" });
      }
    }
    expect(state.rpc).toEqual([]);
    expect(state.dials.map((dial) => dial.action)).not.toContain("contact:address");
    expect((await send({ text: "my ad at https://ethio.com/l/abcdefghjk" })).status).toBe(200);
    expect(opened()).toHaveLength(1);
  });

  it("CTI-10 the Help page's topic and question travel with the letter; one the page does not show is badValue and nothing is mailed", async () => {
    await send({ topic: "e2e_topic", question: "e2e_question" });
    expect(opened()[0]?.args).toMatchObject({
      p_topic: "e2e_topic",
      p_question: "e2e_question",
    });
    for (const bad of ["topic", "question"] as const) {
      state.open = { bad };
      state.mails = [];
      const answer = await send({ [bad]: "e2e_gone" });
      expect(answer.status).toBe(400);
      expect(await answer.json()).toEqual({ error: `badValue:${bad}` });
      expect(state.mails).toEqual([]);
    }
  });

  it("CTI-6 a second confirmation mail is not sent while a link lives, and the answer is the same", async () => {
    state.open = { case: randomUUID(), mail: false };
    const answer = await send();
    expect(await answer.json()).toEqual({ ok: true, confirmation: "sent" });
    expect(state.mails).toEqual([]);
    expect(state.rpc.map((call) => call.name)).toEqual(["case_contact_open"]);
  });

  it("CTI-7 a mail that did not leave ends its link and is said; with no words nothing is sent", async () => {
    state.outcome = { kind: "retry", why: "unavailable" };
    expect(await (await send()).json()).toEqual({ ok: true, confirmation: "notSent" });
    expect(state.rpc.at(-1)?.args).toMatchObject({ p_sent: false });
    state.words = {};
    state.mails = [];
    expect(await (await send()).json()).toEqual({ ok: true, confirmation: "notSent" });
    expect(state.mails).toEqual([]);
    expect(state.rpc.at(-1)?.args).toMatchObject({ p_sent: false });
  });

  it("CTI-8 signed out without an address is refused, and a spent address dial opens nothing", async () => {
    expect((await send({ email: undefined })).status).toBe(400);
    expect(state.rpc).toEqual([]);
    state.spentOut.add("contact:address");
    const spent = await send();
    expect(spent.status).toBe(429);
    expect(await spent.json()).toMatchObject({ error: "rateLimited" });
    expect(state.rpc).toEqual([]);
    expect(state.mails).toEqual([]);
  });
});
