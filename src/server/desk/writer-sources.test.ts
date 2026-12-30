import { afterEach, describe, expect, it, vi } from "vitest";

import { log } from "@/server/log";
import { fakeDesk, type FakeRow } from "@/server/desk/writer-fixture";
import {
  SOURCE_ITEM_MAX,
  SOURCES_CHARS_MAX,
  SOURCES_MAX,
  writerSources,
  type WriterSource,
} from "@/server/desk/writer-sources";

/**
 * Cursor stage 3 x4 (contract 1, DEC-744) — WHAT THE DESK WRITER IS GIVEN, DWR-1 to DWR-6, over
 * the real Guide texts and words, with scratch notes, answers, documents and facts.
 */
afterEach(() => vi.restoreAllMocks());

// a scratch market and a scratch language: the rules under test name neither
const MARKET = "XK";
const LANGUAGE = "zz";

const note = (key: string, body: string, countries: string[] = [], on = true): FakeRow => ({
  key,
  body,
  country_codes: countries,
  is_on: on,
});
const answer = (key: string, language: string, text: string): FakeRow => ({
  key,
  language,
  question: `Question ${key}`,
  answer: text,
  is_on: true,
});
const place = (key: string, markets: string[] = []): FakeRow => ({ key, topic: "t", markets });
const document = (kind: string, country: string | null): FakeRow => ({
  id: `${kind}-${country ?? "all"}`,
  kind,
  country_code: country,
});
const version = (of: string, body: string, over: FakeRow = {}): FakeRow => ({
  id: `${of}-v1`,
  document_id: of,
  version: 1,
  status: "published",
  effective_at: "2000-01-01T00:00:00Z",
  body_en: body,
  body_am: body,
  settings_snapshot: {},
  ...over,
});

const ask = { person: null, language: "en", country: MARKET, answerRead: null };

/** The topic the places stand under: on, for every market. */
const TOPICS: FakeRow[] = [{ key: "t", is_on: true, markets: [] }];

function desk(tables: Record<string, FakeRow[]>, ads: unknown[] = []) {
  return fakeDesk({ help_topics: TOPICS, ...tables }, { desk_writer_facts: () => ({ ads }) });
}

const of = (sources: WriterSource[], kind: WriterSource["kind"]) =>
  sources.filter((source) => source.kind === kind);

describe("DWR — the desk writer's sources", () => {
  it("DWR-1 facts, notes, approved answers, Guide texts and then the legal documents: for each kind the general one and after it the market's own", async () => {
    const tables = {
      desk_notes: [note("opening_hours", "We answer every day.")],
      desk_answers: [answer("renew", "en", "Open your ad and renew it.")],
      desk_answer_places: [place("renew")],
      legal_documents: [
        document("publishing", null),
        document("terms", MARKET),
        document("privacy", null),
        document("terms", null),
      ],
      legal_versions: [
        version("terms-all", "General terms."),
        version(`terms-${MARKET}`, "Market terms."),
        version("privacy-all", "General privacy."),
        version("publishing-all", "General publishing."),
      ],
    };
    const ads = [{ title: "Blue chair", state: "rejected", ends: null, codes: ["severe", "nope"] }];
    const sources = await writerSources(desk(tables, ads).admin, { ...ask, person: "p" });
    expect([...new Set(sources.map((source) => source.kind))]).toEqual([
      "fact",
      "note",
      "answer",
      "guide",
      "legal",
    ]);
    expect(of(sources, "fact")).toEqual([
      {
        kind: "fact",
        key: "ad:1",
        // a severe reason is the one general sentence; a code with no words is left out
        text: "Your ad: Blue chair\nState: Not approved\nReason: This ad does not meet our posting rules.",
      },
    ]);
    expect(of(sources, "answer")).toEqual([
      {
        kind: "answer",
        key: "renew",
        text: "Help question: Question renew\nHelp answer: Open your ad and renew it.",
        ownWords: "Question renew\nOpen your ad and renew it.",
      },
    ]);
    // no other kind carries words of its own
    expect(sources.filter((source) => source.ownWords !== undefined)).toEqual(
      of(sources, "answer"),
    );
    expect(of(sources, "legal").map((source) => source.text)).toEqual([
      "General terms.",
      "Market terms.",
      "General privacy.",
      "General publishing.",
    ]);
    // every Guide source is a page a visitor or a member can open
    expect(of(sources, "guide").length).toBeGreaterThan(0);
    expect(of(sources, "guide").map((source) => source.key)).not.toContainEqual(
      expect.stringMatching(/^(admin|impersonation|prim)\./),
    );
  });

  it("DWR-2 the list ends at its item ceiling and at its character ceiling, whole items only, the later kinds left out first", async () => {
    const short = Array.from({ length: SOURCES_MAX + 5 }, (_, i) => note(`n${i + 1000}`, "Yes."));
    const byCount = await writerSources(desk({ desk_notes: short }).admin, ask);
    expect(byCount).toHaveLength(SOURCES_MAX);
    expect(of(byCount, "note")).toHaveLength(SOURCES_MAX);

    const long = Array.from({ length: 40 }, (_, i) => note(`n${i + 1000}`, "word ".repeat(360)));
    const byChars = await writerSources(desk({ desk_notes: long }).admin, ask);
    const characters = byChars.reduce((sum, source) => sum + source.text.length, 0);
    expect(characters).toBeLessThanOrEqual(SOURCES_CHARS_MAX);
    expect(characters + 1799).toBeGreaterThan(SOURCES_CHARS_MAX);
    expect(of(byChars, "guide")).toEqual([]);

    const split = await writerSources(
      desk({ desk_notes: [note("n", "word ".repeat(400))] }).admin,
      {
        ...ask,
      },
    );
    for (const source of split) expect(source.text.length).toBeLessThanOrEqual(SOURCE_ITEM_MAX);
  });

  it("DWR-3 another market's note and answer and a note switched off are absent, and a market with no document of its own reads the general one alone", async () => {
    const tables = {
      desk_notes: [
        note("here", "For this market.", [MARKET]),
        note("there", "For another market.", ["XZ"]),
        note("off", "Switched off.", [], false),
      ],
      desk_answers: [answer("here", "en", "Yes."), answer("there", "en", "No.")],
      desk_answer_places: [place("here", [MARKET]), place("there", ["XZ"])],
      legal_documents: [document("terms", null), document("terms", "XZ")],
      legal_versions: [version("terms-all", "General."), version("terms-XZ", "Another market.")],
    };
    const sources = await writerSources(desk(tables).admin, ask);
    expect(of(sources, "note").map((source) => source.key)).toEqual(["here"]);
    expect(of(sources, "answer").map((source) => source.key)).toEqual(["here"]);
    expect(of(sources, "legal").map((source) => source.text)).toEqual(["General."]);
  });

  it("DWR-4 a text the letter's language lacks is read in the base language, and a draft or a future version is absent", async () => {
    const tables = {
      desk_answers: [
        answer("both", "en", "Base."),
        answer("both", LANGUAGE, "Own."),
        answer("only", "en", "Only base."),
      ],
      desk_answer_places: [place("both"), place("only")],
      legal_documents: [document("terms", null), document("privacy", null)],
      legal_versions: [
        version("terms-all", "Base terms."),
        version("terms-all", "A draft.", { id: "draft", version: 2, status: "draft" }),
        version("terms-all", "Next year.", {
          id: "later",
          version: 3,
          effective_at: "2999-01-01T00:00:00Z",
        }),
        version("privacy-all", "Base privacy."),
      ],
      legal_version_texts: [{ version_id: "privacy-all-v1", language: LANGUAGE, body: "Own." }],
    };
    const sources = await writerSources(desk(tables).admin, { ...ask, language: LANGUAGE });
    // the letter's own answer is whole; the base one offered in want of it is material alone
    expect(of(sources, "answer")).toEqual([
      {
        kind: "answer",
        key: "both",
        text: "Help question: Question both\nHelp answer: Own.",
        ownWords: "Question both\nOwn.",
      },
      { kind: "answer", key: "only", text: "Question only\nOnly base." },
    ]);
    expect(of(sources, "legal").map((source) => source.text)).toEqual(["Base terms.", "Own."]);
    // the Guide of a language with no catalogue is the base text
    const base = await writerSources(desk({}).admin, ask);
    expect(of(sources, "guide")).toEqual(of(base, "guide"));
  });

  it("DWR-18 the answer the person has read is left out in the letter's language and in the base one, and every other source stays", async () => {
    const tables = {
      desk_notes: [note("n", "A note.")],
      desk_answers: [
        answer("read", "en", "Base."),
        answer("read", LANGUAGE, "Own."),
        answer("base_read", "en", "Only base."),
        answer("kept", "en", "Kept."),
      ],
      desk_answer_places: [place("read"), place("base_read"), place("kept")],
    };
    const keys = async (answerRead: string | null) =>
      (await writerSources(desk(tables).admin, { ...ask, language: LANGUAGE, answerRead }))
        .filter((source) => source.kind === "note" || source.kind === "answer")
        .map((source) => source.key);
    expect(await keys(null)).toEqual(["n", "base_read", "kept", "read"]);
    expect(await keys("read")).toEqual(["n", "base_read", "kept"]);
    expect(await keys("base_read")).toEqual(["n", "kept", "read"]);
  });

  it("DWR-5 every link is its mark, an ad title's phone number too, and a document's token is filled from its version's own snapshot", async () => {
    const tables = {
      desk_notes: [note("site", "Read https://elsewhere.test/page today.")],
      legal_documents: [document("terms", null)],
      legal_versions: [
        version(
          "terms-all",
          "## Ads\n\nAn ad stays {{days}} days. See [our page](https://elsewhere.test/x).",
          { settings_snapshot: { days: 30 } },
        ),
      ],
    };
    const ads = [{ title: "Chair, call 0911 223 344", state: "active", ends: null, codes: [] }];
    const sources = await writerSources(desk(tables, ads).admin, { ...ask, person: "p" });
    expect(of(sources, "note")[0]?.text).toBe("Read [link] today.");
    expect(of(sources, "fact")[0]?.text).toContain("Your ad: Chair, call [phone]");
    expect(of(sources, "legal")[0]?.text).toBe("Ads\nAn ad stays 30 days. See our page [link].");
  });

  it("DWR-6 a paragraph with a token nothing fills is left out, and a cut list is said once a run as counts alone", async () => {
    const tables = {
      legal_documents: [document("terms", null)],
      legal_versions: [
        version("terms-all", "Kept.\n\nWrite to {{unknown}}.\n\n- {{empty}} left\n- stays", {
          settings_snapshot: { empty: null },
        }),
      ],
    };
    const sources = await writerSources(desk(tables).admin, ask);
    expect(of(sources, "legal").map((source) => source.text)).toEqual(["Kept.", "- stays"]);

    const said = vi.spyOn(log, "warn").mockImplementation(() => undefined);
    const run = { cutSaid: false };
    const many = Array.from({ length: SOURCES_MAX + 1 }, (_, i) => note(`n${i + 1000}`, "Secret."));
    await writerSources(desk({ desk_notes: many }).admin, ask, run);
    await writerSources(desk({ desk_notes: many }).admin, ask, run);
    expect(said).toHaveBeenCalledTimes(1);
    expect(said.mock.calls[0]?.[0]).toMatch(
      /^\[desk-writer\] sources kept \d+ of \d+, \d+ characters$/,
    );
  });
});
