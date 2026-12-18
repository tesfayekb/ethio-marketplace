import { createHmac, randomBytes } from "node:crypto";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { errorText } from "@/lib/error-text";

/**
 * Stage 3 a2 (contract 11, MSD-6) — THE DELIVERY ROUTE, on the model of jobs.test.ts. The service
 * client is counted, so each refusal is proven to have read, written and called nothing; every
 * secret, id and address is made at run time or is a scratch value.
 */
const state = {
  rpc: [] as Array<{ name: string; args: Record<string, unknown> }>,
  rpcError: null as { message: string } | null,
  routeErrors: [] as string[],
};

vi.mock("@/server/supabase/user-client", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/server/supabase/user-client")>()),
  logRouteError: (_path: string, error: unknown) => {
    state.routeErrors.push(errorText(error));
  },
}));
vi.mock("@/integrations/supabase/client.server", () => ({
  supabaseAdmin: {
    rpc: async (name: string, args: Record<string, unknown>) => {
      state.rpc.push({ name, args });
      return { data: { recorded: true }, error: state.rpcError };
    },
  },
}));

const { Route, MAIL_EVENTS_PATH } = await import("@/routes/api/public/mail-events");

const KEY = randomBytes(24);
const SECRET = `whsec_${KEY.toString("base64")}`;
const now = () => Math.floor(Date.now() / 1000);
const ADDRESS = "person.scratch@example.test";
const SUBJECT = "Subject-canary-of-a-scratch-mail";
const PROVIDER_ID = "7c5d1f9e-scratch-provider-id";
const CREATED_AT = "2026-12-17T10:30:00.123456+00:00";

type Handler = (ctx: { request: Request; params: unknown }) => Promise<Response>;
const POST = (Route.options as { server: { handlers: { POST: Handler } } }).server.handlers.POST;

type Report = Record<string, unknown>;
const report = (type: string, data: Record<string, unknown> = {}, over: Report = {}): Report => ({
  type,
  created_at: CREATED_AT,
  data: { email_id: PROVIDER_ID, to: [ADDRESS], subject: SUBJECT, ...data },
  ...over,
});

function signature(body: string, id: string, timestamp: string, key: Buffer = KEY): string {
  return `v1,${createHmac("sha256", key).update(`${id}.${timestamp}.${body}`).digest("base64")}`;
}

type Send = { body?: string; headers?: Record<string, string>; signed?: boolean; at?: number };
async function send(over: Send = {}): Promise<Response> {
  const body = over.body ?? JSON.stringify(report("email.delivered"));
  const id = `msg_${randomBytes(8).toString("hex")}`;
  const timestamp = String(over.at ?? now());
  const headers: Record<string, string> =
    over.signed === false
      ? {}
      : {
          "svix-id": id,
          "svix-timestamp": timestamp,
          "svix-signature": signature(body, id, timestamp),
        };
  return POST({
    request: new Request(`http://local${MAIL_EVENTS_PATH}`, {
      method: "POST",
      headers: { "content-type": "application/json", ...headers, ...over.headers },
      body,
    }),
    params: {},
  });
}

const lines: string[] = [];
const ours = () => lines.filter((line) => line.includes("[mail-events]"));

async function expectRefused(response: Response): Promise<void> {
  expect(response.status).toBe(401);
  expect(await response.json()).toEqual({ error: "unauthorized" });
  expect(state.rpc).toEqual([]);
}

beforeEach(() => {
  vi.stubEnv("RESEND_WEBHOOK_SECRET", SECRET);
  state.rpc = [];
  state.rpcError = null;
  state.routeErrors = [];
  lines.length = 0;
  for (const level of ["info", "warn", "error"] as const)
    vi.spyOn(console, level).mockImplementation((...parts: unknown[]) => {
      lines.push(parts.map(String).join(" "));
    });
});
afterEach(() => {
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

describe("MSD-6 — the provider's delivery reports (contract 11)", () => {
  it("MSD-6a a delivered report calls the record once with its kind and its instant", async () => {
    const response = await send();
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ ok: true });
    expect(state.rpc).toEqual([
      {
        name: "notice_delivery_record",
        args: {
          p_provider_id: PROVIDER_ID,
          p_kind: "delivered",
          p_at: "2026-12-17T10:30:00.123Z",
        },
      },
    ]);
  });

  it("MSD-6b a permanent bounce is `bounced` and a complaint is `complained`", async () => {
    const bounced = await send({
      body: JSON.stringify(report("email.bounced", { bounce: { type: "Permanent" } })),
    });
    const complained = await send({ body: JSON.stringify(report("email.complained")) });
    expect([bounced.status, complained.status]).toEqual([200, 200]);
    expect(state.rpc.map((call) => [call.name, call.args["p_kind"]])).toEqual([
      ["notice_delivery_record", "bounced"],
      ["notice_delivery_record", "complained"],
    ]);
  });

  it("MSD-6c a temporary bounce and every other type answer 200, write nothing, and name the type", async () => {
    const bodies = [
      report("email.bounced", { bounce: { type: "Transient" } }),
      report("email.bounced", { bounce: {} }),
      report("email.bounced"),
      report("email.sent"),
      report("email.failed"),
      report("email.suppressed"),
      report("Not A Plain Word <script>"),
    ];
    for (const body of bodies) {
      const response = await send({ body: JSON.stringify(body) });
      expect(response.status).toBe(200);
      expect(await response.json()).toEqual({ ok: true });
    }
    expect(state.rpc).toEqual([]);
    expect(ours()).toEqual([
      "[mail-events] ignored email.bounced",
      "[mail-events] ignored email.bounced",
      "[mail-events] ignored email.bounced",
      "[mail-events] ignored email.sent",
      "[mail-events] ignored email.failed",
      "[mail-events] ignored email.suppressed",
      "[mail-events] ignored other",
    ]);
  });

  it("MSD-6d a body out of shape after a good signature answers 200, writes nothing, and says so once", async () => {
    const bodies = [
      "not json at all",
      "[]",
      "null",
      JSON.stringify(report("email.delivered", { email_id: 7 })),
      JSON.stringify(report("email.delivered", { email_id: "" })),
      JSON.stringify(report("email.delivered", {}, { created_at: "yesterday-ish" })),
      JSON.stringify(report("email.delivered", {}, { created_at: "+275760-09-13T00:00:00.000Z" })),
      JSON.stringify({ type: "email.delivered", created_at: CREATED_AT }),
    ];
    for (const body of bodies) {
      const response = await send({ body });
      expect(response.status).toBe(200);
      expect(await response.json()).toEqual({ ok: true });
    }
    expect(state.rpc).toEqual([]);
    expect(ours()).toEqual(bodies.map(() => "[mail-events] unreadable"));
  });

  it("MSD-6e a bad signature, a missing header, a stale time and an altered body are the constant refusal", async () => {
    const body = JSON.stringify(report("email.delivered"));
    const id = "msg_fixed";
    const at = String(now());
    const other = randomBytes(24);
    await expectRefused(await send({ signed: false }));
    await expectRefused(
      await send({
        headers: {
          "svix-id": id,
          "svix-timestamp": at,
          "svix-signature": signature(body, id, at, other),
        },
      }),
    );
    await expectRefused(
      await send({
        headers: {
          "svix-id": id,
          "svix-timestamp": at,
          "svix-signature": signature(body + " ", id, at),
        },
      }),
    );
    const stale = String(now() - 3600);
    await expectRefused(
      await send({
        headers: {
          "svix-id": id,
          "svix-timestamp": stale,
          "svix-signature": signature(body, id, stale),
        },
      }),
    );
    await expectRefused(await send({ headers: { "svix-signature": "" } }));
  });

  it("MSD-6f no secret in the environment is the same constant refusal, even for a well-formed report", async () => {
    vi.stubEnv("RESEND_WEBHOOK_SECRET", "");
    await expectRefused(await send());
  });

  it("MSD-6g a refusal logs its reason word and nothing of the secret, the signature or the body", async () => {
    await send({ signed: false });
    vi.stubEnv("RESEND_WEBHOOK_SECRET", "");
    await send();
    expect(ours()).toEqual([
      "[mail-events] refused headers",
      "[mail-events] refused secret_missing",
    ]);
    const all = lines.join("\n");
    for (const forbidden of [SECRET, KEY.toString("base64"), ADDRESS, SUBJECT, PROVIDER_ID])
      expect(all).not.toContain(forbidden);
  });

  it("MSD-6h a body over the ceiling is the mechanism's own 413, whether declared or streamed, and calls nothing", async () => {
    const padding = "x".repeat(65_537);
    const body = JSON.stringify(report("email.delivered", { padding }));
    const streamed = await send({ body });
    expect(streamed.status).toBe(413);
    expect(await streamed.json()).toEqual({ error: "payloadTooLarge" });
    const declared = await send({ headers: { "content-length": "70000" } });
    expect(declared.status).toBe(413);
    expect(state.rpc).toEqual([]);
    expect(lines.join("\n")).not.toContain(PROVIDER_ID);
  });

  it("MSD-6i a failed write answers a server error (the provider retries), never a success", async () => {
    state.rpcError = { message: "connection refused" };
    const response = await send();
    expect(response.status).toBe(500);
    const text = await response.text();
    expect(text).not.toContain("connection refused");
    expect(state.routeErrors.join("\n")).toContain("notice_delivery_record: connection refused");
    expect(state.routeErrors.join("\n")).not.toContain(ADDRESS);
  });

  it("MSD-6j no line of a delivered or bounced run holds the address, the subject or the provider's id", async () => {
    await send();
    await send({
      body: JSON.stringify(report("email.bounced", { bounce: { type: "Permanent" } })),
    });
    await send({ body: JSON.stringify(report("email.sent")) });
    const all = [...lines, ...state.routeErrors].join("\n");
    for (const forbidden of [ADDRESS, SUBJECT, PROVIDER_ID]) expect(all).not.toContain(forbidden);
  });
});
