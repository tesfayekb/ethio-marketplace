import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { report, TREE_SCAN_MS, walkFiles } from "./kit";
import {
  addressBreaches,
  ADAPTER_FILE,
  doorCallers,
  providerNamers,
  RENDERER_FILE,
  rendererBreaches,
  SECRET_READERS,
  type Entry,
} from "./mail-sender";

/**
 * Stage 3 a2 (DEC-656, DEC-700) — the notice sender's four rules (CF-NSEND-1…4), each judged on the
 * real tree and each proven on a planted bypass. No allowance line. Rule text: mail-sender.ts.
 * Discovered by test:unit's scripts/**\/*.test.ts and named by wired.test.ts.
 */
const tree: Entry[] = walkFiles(["src"], { ext: ["ts", "tsx"], skipTests: true }).map((file) => ({
  file,
  text: readFileSync(file, "utf8"),
}));
const real = (file: string): Entry => ({ file, text: readFileSync(file, "utf8") });

describe("the notice sender keeps to its mechanisms (Stage 3 a2)", () => {
  it(
    "CF-NSEND-1 only the adapter names the provider's host or its key, and each other secret has its one reader",
    () => {
      const found = providerNamers(tree);
      console.log(`[CF-NSEND-1] files outside a name's one file naming it: ${found.length}`);
      expect(report(found)).toBe("");
      for (const [, reader] of SECRET_READERS)
        expect(
          tree.some((entry) => entry.file === reader),
          reader,
        ).toBe(true);
      const planted = "src/server/second-adapter.ts";
      expect(
        report(
          providerNamers([
            { file: planted, text: 'const key = process.env["RESEND_API_KEY"];\n' },
            { file: planted, text: 'const url = "https://api.resend.com/emails";\n' },
            { file: planted, text: "// RESEND_API_KEY in a comment\nconst fine = 1;\n" },
            { file: ADAPTER_FILE, text: 'const url = "https://api.resend.com/emails";\n' },
          ]),
        ),
      ).toBe(
        [
          `${planted}:1 names RESEND_API_KEY outside ${ADAPTER_FILE}`,
          `${planted}:1 names resend.com outside ${ADAPTER_FILE}`,
        ].join("\n"),
      );
      // A second reader of each of the other two secrets, and one secret read in another's file.
      const hook = "src/server/mail/svix.ts";
      const token = "src/server/mail/link-token.ts";
      expect(
        report(
          providerNamers([
            { file: "src/routes/second-hook.ts", text: 'process.env["RESEND_WEBHOOK_SECRET"];\n' },
            { file: "src/routes/second-link.ts", text: 'process.env["MAIL_LINK_SECRET"];\n' },
            { file: token, text: 'process.env["RESEND_WEBHOOK_SECRET"];\n' },
            { file: hook, text: 'process.env["MAIL_LINK_SECRET"];\n' },
            { file: hook, text: 'process.env["RESEND_WEBHOOK_SECRET"];\n' },
            { file: token, text: 'process.env["MAIL_LINK_SECRET"];\n' },
          ]),
        ),
      ).toBe(
        [
          `src/routes/second-hook.ts:1 names RESEND_WEBHOOK_SECRET outside ${hook}`,
          `src/routes/second-link.ts:1 names MAIL_LINK_SECRET outside ${token}`,
          `${token}:1 names RESEND_WEBHOOK_SECRET outside ${hook}`,
          `${hook}:1 names MAIL_LINK_SECRET outside ${token}`,
        ].join("\n"),
      );
    },
    TREE_SCAN_MS,
  );

  it(
    "CF-NSEND-2 each service-only door has its one caller file",
    () => {
      const found = doorCallers(tree);
      console.log(`[CF-NSEND-2] door names outside their caller: ${found.length}`);
      expect(report(found)).toBe("");
      const planted = "src/server/jobs/other.ts";
      const text = [
        'await admin.rpc("notice_outbox_claim", {});',
        'await admin.rpc("notice_outbox_record", {});',
        'await admin.rpc("notice_delivery_record", {});',
        'await admin.rpc("notice_unsubscribe", {});',
        '// "notice_unsubscribe" in a comment',
      ].join("\n");
      expect(report(doorCallers([{ file: planted, text }]))).toBe(
        [
          `${planted}:1 notice_outbox_claim named outside src/server/jobs/notice-send.ts`,
          `${planted}:2 notice_outbox_record named outside src/server/jobs/notice-send.ts`,
          `${planted}:3 notice_delivery_record named outside src/routes/api/public/mail-events.ts`,
          `${planted}:4 notice_unsubscribe named outside src/routes/api/public/unsubscribe.ts`,
        ].join("\n"),
      );
      expect(
        doorCallers([
          { file: "src/server/jobs/notice-send.ts", text: 'rpc("notice_outbox_claim")' },
          { file: "src/routes/api/public/unsubscribe.ts", text: 'rpc("notice_unsubscribe")' },
          { file: "src/integrations/supabase/types.ts", text: "notice_outbox_claim: {}" },
        ]),
      ).toEqual([]);
    },
    TREE_SCAN_MS,
  );

  it("CF-NSEND-3 the renderer's input has no member for a person's words, and it is a leaf", () => {
    expect(report(rendererBreaches(real(RENDERER_FILE)))).toBe("");
    const planted = (typeText: string, imports = "") => ({
      file: RENDERER_FILE,
      text: `${imports}export type MailLinks = { open: string; text: string };\n${typeText}\n`,
    });
    expect(
      report(
        rendererBreaches(
          planted(
            "export type RenderInput = { event: string; body: string; links: MailLinks; extra: { message: string } };",
          ),
        ),
      ),
    ).toBe(
      [
        `${RENDERER_FILE}:1 RenderInput has a member named text`,
        `${RENDERER_FILE}:2 RenderInput has a member named body`,
        `${RENDERER_FILE}:2 RenderInput has a member named message`,
      ].join("\n"),
    );
    expect(
      report(
        rendererBreaches({
          file: RENDERER_FILE,
          text: [
            'import { getSupabase } from "@/lib/supabase-door";',
            'import { sibling } from "./mail-words";',
            'import { run } from "@/server/route";',
            "export type RenderInput = { event: string };",
            'export const key = process.env["X"];',
          ].join("\n"),
        }),
      ),
    ).toBe(
      [
        `${RENDERER_FILE}:1 the renderer imports @/lib/supabase-door`,
        `${RENDERER_FILE}:2 the renderer imports ./mail-words`,
        `${RENDERER_FILE}:3 the renderer imports @/server/route`,
        `${RENDERER_FILE}:5 the renderer reads the environment`,
      ].join("\n"),
    );
    expect(report(rendererBreaches({ file: RENDERER_FILE, text: "export const x = 1;" }))).toBe(
      `${RENDERER_FILE}:1 no type RenderInput`,
    );
  });

  it(
    "CF-NSEND-4 the job and the two routes never log or answer an address",
    () => {
      const found = addressBreaches(tree);
      console.log(`[CF-NSEND-4] address in a log line or an answer: ${found.length}`);
      expect(report(found)).toBe("");
      const planted = "src/routes/api/public/mail-events.ts";
      const text = [
        "log.info(`[mail-events] delivered ${row.address}`);",
        "run.log(",
        '  "failed",',
        "  recipientAddress,",
        ");",
        "return ok({ address: row.address });",
        'console.warn("to", to_address);',
        'log.info("[mail-events] delivered");',
        "const kept = row.address;",
      ].join("\n");
      expect(report(addressBreaches([{ file: planted, text }]))).toBe(
        [
          `${planted}:1 logs an address: log.info(…)`,
          `${planted}:2 logs an address: run.log(…)`,
          `${planted}:6 answers an address: ok(…)`,
          `${planted}:7 logs an address: console.warn(…)`,
        ].join("\n"),
      );
      expect(
        addressBreaches([{ file: "src/server/mail/other.ts", text: "log.info(row.address)" }]),
      ).toEqual([]);
    },
    TREE_SCAN_MS,
  );
});
