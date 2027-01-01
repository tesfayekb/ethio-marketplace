import { readFileSync } from "node:fs";
import { relative } from "node:path";
import { describe, expect, it } from "vitest";

import { TREE_SCAN_MS, walkFiles } from "./kit";
import {
  ONE_READER,
  readsLink,
  REGISTRAR,
  secondReaders,
  secondRegistrar,
  secondSender,
  SENDERS,
  textFindings,
} from "./telegram";

/** cursor-stage3-x3 — CF-TG: the Telegram bot's words, its link and its secrets. */
const tree = () =>
  walkFiles(["src", "scripts"], { ext: ["ts", "tsx"], skipTests: true })
    .map((path) => relative(process.cwd(), path).split("\\").join("/"))
    .filter((file) => !file.startsWith("scripts/conformance/telegram"))
    .map((file) => ({ file, text: readFileSync(file, "utf8") }));

describe("the Telegram bot (CF-TG)", () => {
  it(
    "CF-TG-1 a Telegram text is a fixed sentence, its button the notice's place, and no other fact reaches the adapter",
    () => {
      const files = tree().filter(({ file }) => file.startsWith("src/"));
      expect(files.filter(({ file, text }) => secondSender(file, text)).map((f) => f.file)).toEqual(
        [],
      );
      for (const sender of SENDERS) {
        const text = files.find((entry) => entry.file === sender)?.text ?? "";
        expect(text, sender).toMatch(/sendBotMessage/);
        expect(textFindings(sender, text), sender).toEqual([]);
      }
    },
    TREE_SCAN_MS,
  );

  it("CF-TG-1a planted: a text that carries a fact, a free sentence, a button elsewhere and a second sender are named", () => {
    const planted = "src/server/jobs/telegram-send.ts";
    const good = [
      "const text = ownValue(words, `mail.${row.event}.subject`);",
      'const label = ownValue(words, "mail.open");',
      "const url = openHref(ctx.origin, row.event, stringFacts(row.facts), row.audience);",
      "await ctx.send(row.address, { text, button: { label, url } });",
    ].join("\n");
    expect(textFindings(planted, good)).toEqual([]);
    const fact = good.replace(
      "const text = ownValue(words, `mail.${row.event}.subject`);",
      'const text = `${ownValue(words, "mail.x")} ${row.facts.title}`;',
    );
    expect(textFindings(planted, fact)).toEqual([
      "a notice's facts are read outside its place: row.facts",
      expect.stringMatching(/^the text is no fixed sentence/),
    ]);
    expect(textFindings(planted, good.replace('"mail.open"', "row.title"))).toEqual([
      expect.stringMatching(/^the button's words are not fixed/),
    ]);
    expect(textFindings(planted, good.replace("openHref(", "String("))).toEqual([
      "a notice's facts are read outside its place: row.facts",
      expect.stringMatching(/^the button does not open the notice's place/),
    ]);
    expect(secondSender("src/server/planted.ts", "await sendBotMessage(1, x);")).toBe(true);
    expect(secondSender("src/server/planted.ts", "// sendBotMessage in words\n")).toBe(false);
  });

  it(
    "CF-TG-2 no file of the sign-in, session or identity code reads the link's table or its functions; a planted one is named",
    () => {
      expect(
        tree()
          .filter(({ file, text }) => readsLink(file, text))
          .map((f) => f.file),
      ).toEqual([]);
      expect(readsLink("src/lib/session-planted.ts", 'db.from("telegram_links")')).toBe(true);
      expect(readsLink("src/features/auth/planted.ts", 'rpc("my_telegram")')).toBe(true);
      expect(readsLink("src/features/auth/planted.ts", "const telegram = 1;")).toBe(false);
    },
    TREE_SCAN_MS,
  );

  it(
    "CF-TG-3 the token, the webhook's secret and the provider's host have one reader file each; a planted second is named",
    () => {
      const files = tree();
      expect(files.flatMap(({ file, text }) => secondReaders(file, text))).toEqual([]);
      for (const { needle, reader } of ONE_READER)
        expect(files.find((entry) => entry.file === reader)?.text, reader).toContain(needle);
      expect(secondReaders("scripts/planted.ts", 'process.env["TELEGRAM_BOT_TOKEN"]')).toEqual([
        "scripts/planted.ts names TELEGRAM_BOT_TOKEN",
      ]);
      expect(secondReaders("src/planted.ts", "`https://api.telegram.org/x`")).toHaveLength(1);
    },
    TREE_SCAN_MS,
  );

  it(
    "CF-TG-4 the webhook is registered by webhook-register.ts alone; a planted second caller is named",
    () => {
      const files = tree();
      expect(
        files.filter(({ file, text }) => secondRegistrar(file, text)).map((f) => f.file),
      ).toEqual([]);
      expect(files.find((entry) => entry.file === REGISTRAR)?.text).toMatch(/setBotWebhook\(/);
      const call = 'await setBotWebhook("https://ethio.test/x", "s");';
      expect(secondRegistrar("scripts/notices/planted.ts", call)).toBe(true);
      expect(secondRegistrar("src/routes/api/planted.ts", call)).toBe(true);
      expect(secondRegistrar("src/planted.ts", "// setBotWebhook in words\n")).toBe(false);
    },
    TREE_SCAN_MS,
  );
});
