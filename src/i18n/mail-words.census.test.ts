import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

import { TREE_SCAN_MS, walkFiles } from "../../scripts/conformance/kit";
import { NOTICE_EVENTS } from "../lib/notice-events";
import { shippedCatalogues, STRINGS_LAYERS } from "./compiled-catalog";
import { enBase } from "./locales/en-base";
import { enMail } from "./locales/en-mail";

/**
 * lovable-lx2 part 2b (decision E, item 11) — THE MAILS' WORDS. The server reads a mail's words
 * from the shipped catalogue by key (src/server/mail/render.ts, case-reply.ts, mail-words.ts):
 * `mail.<event>.subject` and `mail.<event>.body` for every notice event and for the Contact road's
 * two letters, and the three frame words. This census holds that each is there and fits a mail,
 * that the shipped catalogues carry them, and that no page downloads one.
 */
const LETTERS = ["case.confirm", "case.reply"] as const;
const FRAME = ["mail.open", "mail.footer.why", "mail.footer.off"] as const;
/** The Telegram bot's five answers and a channel post's three words (cursor-stage3-x3, ruling 6). */
const OUTSIDE = [
  "mail.bot.linked",
  "mail.bot.start",
  "mail.bot.dead_code",
  "mail.bot.stopped",
  "mail.bot.other",
  "mail.channel.see",
  "mail.channel.sold",
  "mail.channel.gone",
] as const;
const SUBJECT_MAX = 60;

/**
 * The facts an event's mail may name as a slot `{name}`: Stage 5's daily notice of saved searches and
 * ads carries three counts (`saved_news_tell` writes them as text).
 */
const FACTS: Readonly<Record<string, readonly string[]>> = {
  "ads.saved_news": ["count", "ads", "drops"],
};

const WORDS: Readonly<Record<string, string>> = enMail;
const SLOT = /\{([^}]*)\}/g;
const eventOf = (key: string): string =>
  key.replace(/^mail\./, "").replace(/\.(subject|body)$/, "");

describe("the mails' words (lovable-lx2 part 2b, item 11)", () => {
  it("MWC-1 every notice event and both letters of the Contact road have a subject and a body, the frame its three words, and the bot and channels their eight: no key more, none less", () => {
    const wanted = [
      ...[...NOTICE_EVENTS, ...LETTERS].flatMap((event) => [
        `mail.${event}.subject`,
        `mail.${event}.body`,
      ]),
      ...FRAME,
      ...OUTSIDE,
    ];
    expect(Object.keys(WORDS).sort()).toEqual(wanted.slice().sort());
    for (const key of wanted) expect((WORDS[key] ?? "").trim(), key).not.toBe("");
  });

  it("MWC-2 a subject holds at most 60 characters on one line; a body is one or two sentences", () => {
    for (const [key, text] of Object.entries(WORDS)) {
      if (key.endsWith(".subject")) {
        expect([...text].length, key).toBeLessThanOrEqual(SUBJECT_MAX);
        expect(text, key).not.toMatch(/[\r\n]/);
      }
      if (key.endsWith(".body")) {
        const sentences = text.split(/(?<=[.!?])\s+/).filter((part) => part.trim() !== "");
        expect(sentences.length, key).toBeGreaterThanOrEqual(1);
        expect(sentences.length, key).toBeLessThanOrEqual(2);
      }
    }
  });

  it("MWC-3 a word names a fact as a slot only where the event's facts carry it", () => {
    const named = (key: string, text: string) =>
      [...text.matchAll(SLOT)]
        .map((match) => match[1] ?? "")
        .filter((slot) => !(FACTS[eventOf(key)] ?? []).includes(slot))
        .map((slot) => `${key} {${slot}}`);
    expect(named("mail.planted.body", "Your ad {title} is live.")).toEqual([
      "mail.planted.body {title}",
    ]);
    expect(Object.entries(WORDS).flatMap(([key, text]) => named(key, text))).toEqual([]);
  });

  it("MWC-4 the shipped catalogues carry every mail word (the server's one reader of them), and the first paint carries none", async () => {
    expect(STRINGS_LAYERS).toContain("mail");
    const shipped = await shippedCatalogues();
    for (const [key, text] of Object.entries(WORDS)) expect(shipped.en[key], key).toBe(text);
    expect(Object.keys(enBase).filter((key) => key.startsWith("mail."))).toEqual([]);
  });

  it(
    "MWC-5 no page downloads a mail's word: the layer's files are imported by the catalogue's own files alone, and no file a page can reach names a mail key",
    () => {
      const files = walkFiles(["src"], { ext: ["ts", "tsx"], skipTests: true });
      expect(files.length).toBeGreaterThan(0);
      const read = files.map((path) => [path, readFileSync(path, "utf8")] as const);
      const importers = read
        .filter(([, text]) => /locales\/(?:en|am)-mail"|"\.\/(?:en|am)-mail"/.test(text))
        .map(([path]) => path)
        .sort();
      expect(importers).toEqual([
        "src/i18n/compiled-catalog.ts",
        "src/i18n/locales/am-mail.ts",
        "src/i18n/locales/am.ts",
        "src/i18n/locales/en.ts",
      ]);
      // A mail key is named under src/server alone (the renderer and the reply's frame).
      const naming = read
        .filter(
          ([path, text]) =>
            !path.startsWith("src/i18n/") &&
            !path.startsWith("src/server/") &&
            /["'`]mail\.(?:[a-z_]+\.)*(?:subject|body|open|footer)\b/.test(text),
        )
        .map(([path]) => path);
      expect(naming).toEqual([]);
    },
    TREE_SCAN_MS,
  );
});
