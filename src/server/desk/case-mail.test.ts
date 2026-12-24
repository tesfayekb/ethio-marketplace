import { randomUUID } from "node:crypto";
import { beforeEach, describe, expect, it, vi } from "vitest";

import type { Admin } from "@/server/jobs/job-core";

/**
 * Cursor stage 3 x2 (contract 5, DEC-463) — THE STAFF REPLIES TO A CONFIRMED ADDRESS (CTI-9): the
 * sender, the words and the provider are counted fakes.
 */
const state = vi.hoisted(() => ({
  configured: true,
  mails: [] as Array<Record<string, unknown>>,
  outcomes: [] as string[],
  words: {} as Record<string, string>,
}));
vi.mock("@/server/jobs/notice-send", () => ({
  noticeDoors: () => ({
    footer: async () => ({ operator: "Scratch Operator", address: "1 Scratch Road" }),
  }),
}));
vi.mock("@/server/mail/mail-words", () => ({
  wordsReader: () => ({
    language: async (code: string) => ({ code, dir: "ltr", words: state.words }),
    base: async () => ({ code: "zz", dir: "ltr", words: state.words }),
  }),
}));
vi.mock("@/server/mail/resend", () => ({
  mailConfigured: () => state.configured,
  fromLine: (name: string | null, address: string) => `${name ?? ""} <${address}>`,
  sendMail: async (mail: Record<string, unknown>) => {
    state.mails.push(mail);
    return { kind: state.outcomes.shift() ?? "sent" };
  },
}));

const { caseReplyMailWork } = await import("@/server/desk/case-mail");

const EMAIL = ["person", "example.invalid"].join("@");
function adminOf(rows: unknown[]) {
  const calls: Array<{ name: string; args: Record<string, unknown> }> = [];
  const admin: Admin = {
    rpc: async (name: string, args: Record<string, unknown>) => {
      calls.push({ name, args });
      return { data: name === "case_mail_claim" ? rows : true, error: null };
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
  } as never;
  return {
    admin,
    calls,
    recorded: () => calls.filter((call) => call.name === "case_mail_record"),
  };
}
const reply = (language: string | null, body: string) => ({
  letter: randomUUID(),
  email: EMAIL,
  body,
  language,
});

beforeEach(() => {
  state.configured = true;
  state.mails = [];
  state.outcomes = [];
  state.words = {
    "mail.case.reply.subject": "A reply from support",
    "mail.case.reply.body": "Support wrote:",
    "mail.footer.why": "You wrote to us.",
  };
});

describe("CTI-9 — staff replies by mail", () => {
  it("CTI-9a each reply goes once to the address with the staff member's text, and is recorded as it went", async () => {
    const rows = [reply(null, "Your ad is <renewed> & live."), reply("zz", "Second reply.")];
    state.outcomes = ["sent", "retry"];
    const fake = adminOf(rows);
    expect(await caseReplyMailWork(fake.admin)).toEqual({ sent: 1, unsent: 1 });
    expect(state.mails.map((mail) => [mail["to"], mail["idempotencyKey"]])).toEqual(
      rows.map((row) => [EMAIL, `case-reply:${row.letter}`]),
    );
    expect(state.mails[0]?.["text"]).toContain("Your ad is <renewed> & live.");
    expect(state.mails[0]?.["html"]).toContain("&lt;renewed&gt; &amp; live.");
    expect(fake.recorded().map((call) => call.args)).toEqual([
      { p_letter: rows[0]?.letter, p_sent: true },
      { p_letter: rows[1]?.letter, p_sent: false },
    ]);
  });

  it("CTI-9b with no words or no provider no reply is claimed, so none spends a try", async () => {
    state.words = {};
    const fake = adminOf([reply(null, "A reply.")]);
    expect(await caseReplyMailWork(fake.admin)).toEqual({ sent: 0, unsent: 0 });
    expect(state.mails).toEqual([]);
    expect(fake.calls).toEqual([]);
    state.configured = false;
    const none = adminOf([reply(null, "A reply.")]);
    expect(await caseReplyMailWork(none.admin)).toEqual({ sent: 0, unsent: 0 });
    expect(none.calls).toEqual([]);
  });
});
