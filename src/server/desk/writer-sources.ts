import { z } from "zod";

import { parseLegal, legalInline, unknownTokens } from "@/features/legal/legal-markdown";
import type { LegalFacts, LegalInline } from "@/features/legal/legal-markdown";
import { legalTextFor } from "@/features/legal/legal-reader";
import { STATUS_WORD } from "@/features/my-listings/my-listing";
import { GENERAL_REASON, sellerWords } from "@/features/screening/seller-words";
import { shippedCatalogues } from "@/i18n/compiled-catalog";
import { FALLBACK_LANGUAGE } from "@/lib/locale";
import { ownValue } from "@/lib/own-key";
import { readAllPages } from "@/lib/read-all-pages";
import { markLinks, placed } from "@/server/desk/assistant";
import { WRITE_RECORD_MAX } from "@/server/desk/desk-tasks";
import type { Admin } from "@/server/jobs/job-core";
import { log } from "@/server/log";
import { cleanForJudge, forJudge, MARKS } from "@/server/screening/clean";

/**
 * Cursor stage 3 x4 (contract 1, DEC-738, DEC-744) — WHAT THE DESK WRITER MAY BE GIVEN, built here
 * and nowhere else (CF-DWR-4): one numbered list of plain texts, in this order: the person's own ad
 * facts, the notes, the approved answers with a place on the Help page, the public pages' Guide
 * texts and the legal documents in force. Nothing of the admin, nothing not public, nothing of
 * another person. Every link is its mark. An item holds at most SOURCE_ITEM_MAX characters; the list
 * ends at SOURCES_MAX items or SOURCES_CHARS_MAX characters, whole items only, so the later kinds
 * are left out first. A read failure THROWS.
 * Cursor stage 3 x6 (contract 1): an approved answer in the letter's own language also carries its
 * own words as stored, which no model writes and which are the reply when the model names it.
 */
export const SOURCE_ITEM_MAX = 2000;
export const SOURCES_MAX = 300;
export const SOURCES_CHARS_MAX = 60_000;

export type SourceKind = "fact" | "note" | "answer" | "guide" | "legal";
export type WriterSource = {
  kind: SourceKind;
  key: string;
  text: string;
  /** Present on a whole Help answer alone: the words sent as they stand. */
  ownWords?: string;
};

/** The pages a visitor or a member can open: the first segment of a Guide key. */
export const GUIDE_PAGES_ALLOWED: readonly string[] = [
  "account",
  "accountMessages",
  "accountNotifications",
  "accountRequests",
  "adPage",
  "auth",
  "compare",
  "contact",
  "feed",
  "myListing",
  "myListings",
  "notifications",
  "post",
  "saved",
  "savedSearches",
  "sellerMessages",
  "sellerPage",
  "sellerSettings",
  "sellerShop",
  "settings",
];
/** Never a source: the admin's pages, a staff member's stand-in view, the Guide panel's own labels. */
export const GUIDE_PAGES_REFUSED: readonly string[] = ["admin", "impersonation", "prim"];
export const GUIDE_KEY = /^([A-Za-z]+)\.guide\./;

/** The legal documents the writer reads, in this order. */
const LEGAL_KINDS = ["terms", "privacy", "publishing"];

/** A text as a source holds it: cleaned, its lines kept, every link its mark. */
function sourceText(value: string): string {
  return markLinks(cleanForJudge(value, SOURCES_CHARS_MAX, { lines: true })).trim();
}

/** A text in pieces of at most `max` characters, cut at a line or a space where there is one. */
export function pieces(value: string, max: number = SOURCE_ITEM_MAX): string[] {
  const out: string[] = [];
  let rest = value.trim();
  while (rest.length > max) {
    const head = rest.slice(0, max + 1);
    const at = Math.max(head.lastIndexOf("\n"), head.lastIndexOf(" "));
    const cut = at > 0 ? at : max;
    out.push(rest.slice(0, cut).trim());
    rest = rest.slice(cut).trim();
  }
  if (rest !== "") out.push(rest);
  return out;
}

function sources(kind: SourceKind, key: string, value: string): WriterSource[] {
  return pieces(sourceText(value)).map((text) => ({ kind, key, text }));
}

const Facts = z.object({
  ads: z.array(
    z.object({
      title: z.string().nullable(),
      state: z.string(),
      ends: z.string().nullable(),
      codes: z.array(z.string()),
    }),
  ),
});

type Words = Readonly<Record<string, string>>;

/** The reasons in the words the seller's page draws; a code with no words is left out. */
function reasons(codes: string[], words: Words): string[] {
  const keys = codes.map((code) =>
    code === "severe" ? GENERAL_REASON : (sellerWords(code)?.reason ?? null),
  );
  return [...new Set(keys)].flatMap((key) => {
    const text = key === null ? undefined : ownValue(words, key);
    return text === undefined ? [] : [text];
  });
}

async function factSources(admin: Admin, person: string, words: Words): Promise<WriterSource[]> {
  const { data, error } = await admin.rpc("desk_writer_facts", { p_person: person });
  if (error) throw new Error(`desk_writer_facts: ${error.message}`);
  const parsed = Facts.safeParse(data);
  if (!parsed.success) throw new Error("desk_writer_facts: answer out of shape");
  return parsed.data.ads.flatMap((ad, index) => {
    const stateKey = ownValue(STATUS_WORD, ad.state);
    const state = stateKey === undefined ? undefined : ownValue(words, stateKey);
    const lines = [
      // the title is the person's own words: no contact of theirs goes along
      `Your ad: ${forJudge(ad.title ?? "", 120)}`,
      ...(state === undefined ? [] : [`State: ${state}`]),
      ...(ad.ends === null ? [] : [`Ends: ${ad.ends.slice(0, 10)}`]),
      ...reasons(ad.codes, words).map((reason) => `Reason: ${reason}`),
    ];
    return sources("fact", `ad:${index + 1}`, lines.join("\n"));
  });
}

const Note = z.object({ key: z.string(), body: z.string(), country_codes: z.array(z.string()) });

function forMarket(countries: string[], country: string | null): boolean {
  return countries.length === 0 || (country !== null && countries.includes(country));
}

async function noteSources(admin: Admin, country: string | null): Promise<WriterSource[]> {
  const rows = await readAllPages(
    (after, limit) => {
      const page = admin
        .from("desk_notes")
        .select("key, body, country_codes")
        .eq("is_on", true)
        .order("key", { ascending: true })
        .limit(limit);
      return after === null ? page : page.gt("key", after);
    },
    (row) => row.key,
  );
  const parsed = z.array(Note).safeParse(rows);
  if (!parsed.success) throw new Error("desk_notes: answer out of shape");
  return parsed.data
    .filter(({ country_codes }) => forMarket(country_codes, country))
    .flatMap((note) => sources("note", note.key, note.body));
}

const Answer = z.object({ key: z.string(), question: z.string(), answer: z.string() });

/**
 * A whole Help answer: its question and answer exactly as stored, with no link mark (staff approved
 * these words), or the answer alone when both pass what the record keeps. Each piece carries them.
 */
function wholeAnswer({ key, question, answer }: z.infer<typeof Answer>): WriterSource[] {
  const both = `${question}\n${answer}`;
  // counted in characters, as the database counts them
  const ownWords = [...both].length > WRITE_RECORD_MAX ? answer : both;
  return sources("answer", key, `Help question: ${question}\nHelp answer: ${answer}`).map(
    (source) => ({ ...source, ownWords }),
  );
}

/** The approved answers that are on, in one language. */
async function answersIn(admin: Admin, language: string) {
  const rows = await readAllPages(
    (after, limit) => {
      const page = admin
        .from("desk_answers")
        .select("key, question, answer")
        .eq("language", language)
        .eq("is_on", true)
        .order("key", { ascending: true })
        .limit(limit);
      return after === null ? page : page.gt("key", after);
    },
    (row) => row.key,
  );
  const parsed = z.array(Answer).safeParse(rows);
  if (!parsed.success) throw new Error("desk_answers: answer out of shape");
  return parsed.data;
}

async function answerSources(
  admin: Admin,
  language: string,
  country: string | null,
  answerRead: string | null,
): Promise<WriterSource[]> {
  const keys = await placed(admin, country, answerRead);
  if (keys.size === 0) return [];
  const own = await answersIn(admin, language);
  const said = new Set(own.map((row) => row.key));
  // a base answer offered for want of the letter's own is material the model writes from
  const base =
    language === FALLBACK_LANGUAGE
      ? []
      : (await answersIn(admin, FALLBACK_LANGUAGE)).filter((row) => !said.has(row.key));
  return [...own, ...base]
    .filter((row) => keys.has(row.key))
    .sort((a, b) => (a.key < b.key ? -1 : 1))
    .flatMap((row) =>
      said.has(row.key)
        ? wholeAnswer(row)
        : sources("answer", row.key, `${row.question}\n${row.answer}`),
    );
}

/**
 * One source for each allowed page of the Guide, its texts in `words` (the base text where the
 * letter's language has none). A key of a page on neither list is left out (CF-DWR-1 fails it).
 */
export function guideSources(base: Words, words: Words): WriterSource[] {
  const pages = new Map<string, string[]>();
  for (const [key, text] of Object.entries(base)) {
    const page = GUIDE_KEY.exec(key)?.[1];
    if (page === undefined || !GUIDE_PAGES_ALLOWED.includes(page)) continue;
    pages.set(page, [...(pages.get(page) ?? []), ownValue(words, key) ?? text]);
  }
  return [...pages].flatMap(([page, lines]) => sources("guide", `${page}.guide`, lines.join("\n")));
}

/** A filled text without its markup; a link to elsewhere is its mark. */
function plain(parts: LegalInline[]): string {
  return parts
    .map((part) => {
      if (part.type === "bold") return plain(part.children);
      if (part.type !== "link") return part.text;
      const label = plain(part.children);
      const bare = part.href.replace(/^mailto:/, "") === label;
      return bare || !/^https?:/i.test(part.href) ? label : `${label} ${MARKS.link}`;
    })
    .join("");
}

/** The paragraphs of a document, its tokens filled; one with an unfilled token is left out. */
export function legalParagraphs(text: string, facts: LegalFacts): string[] {
  const unfilled = (line: string) =>
    unknownTokens(line, facts).length > 0 ||
    [...line.matchAll(/\{\{([a-z_]+)\}\}/g)].some((token) => {
      const fact = ownValue(facts, token[1] ?? "");
      return fact === null || fact === "";
    });
  const fill = (line: string) => (unfilled(line) ? [] : [plain(legalInline(line, facts))]);
  const out: string[] = [];
  let heading: string[] = [];
  for (const block of parseLegal(text)) {
    if (block.type === "heading") {
      heading = fill(block.text);
      continue;
    }
    const lines =
      block.type === "paragraph"
        ? fill(block.text)
        : block.type === "list"
          ? block.items.flatMap(fill).map((item) => `- ${item}`)
          : block.rows.flatMap((row) => fill([...block.headers, ...row].join(" | ")));
    if (lines.length === 0) continue;
    out.push([...heading, ...lines].join("\n"));
    heading = [];
  }
  return out;
}

const Version = z.object({
  id: z.string(),
  version: z.number(),
  body_en: z.string(),
  body_am: z.string(),
  settings_snapshot: z.record(z.string(), z.union([z.string(), z.number(), z.null()])).nullable(),
});
const Id = z.object({ id: z.string() }).nullable();
const Body = z.object({ body: z.string() }).nullable();

/**
 * The document's version in force for one market (null: the general one), by the rule of
 * `legal_in_force`: published, effective now, the highest version. Null when none is.
 */
async function inForce(admin: Admin, kind: string, country: string | null) {
  const documents = admin.from("legal_documents").select("id").eq("kind", kind);
  const document = await (
    country === null ? documents.is("country_code", null) : documents.eq("country_code", country)
  ).maybeSingle();
  if (document.error) throw new Error(`legal_documents: ${document.error.message}`);
  const found = Id.safeParse(document.data);
  if (!found.success) throw new Error("legal_documents: answer out of shape");
  if (found.data === null) return null;
  const versions = await admin
    .from("legal_versions")
    .select("id, version, body_en, body_am, settings_snapshot")
    .eq("document_id", found.data.id)
    .eq("status", "published")
    .lte("effective_at", new Date().toISOString())
    .order("version", { ascending: false })
    .limit(1)
    .maybeSingle();
  if (versions.error) throw new Error(`legal_versions: ${versions.error.message}`);
  const version = Version.nullable().safeParse(versions.data);
  if (!version.success) throw new Error("legal_versions: answer out of shape");
  return version.data;
}

async function legalSources(
  admin: Admin,
  language: string,
  country: string | null,
): Promise<WriterSource[]> {
  const out: WriterSource[] = [];
  for (const kind of LEGAL_KINDS) {
    // the general document and after it the market's own, never one in place of the other
    for (const market of country === null ? [null] : [null, country]) {
      const version = await inForce(admin, kind, market);
      if (version === null) continue;
      const other = await admin
        .from("legal_version_texts")
        .select("body")
        .eq("version_id", version.id)
        .eq("language", language)
        .maybeSingle();
      if (other.error) throw new Error(`legal_version_texts: ${other.error.message}`);
      const body = Body.safeParse(other.data);
      if (!body.success) throw new Error("legal_version_texts: answer out of shape");
      const texts: Record<string, string> =
        body.data === null ? {} : { [language]: body.data.body };
      const { text } = legalTextFor({ ...version, texts }, language);
      legalParagraphs(text, version.settings_snapshot ?? {}).forEach((paragraph, index) => {
        const key = `${kind}:${market ?? "all"}:${version.version}:${index + 1}`;
        out.push(...sources("legal", key, paragraph));
      });
    }
  }
  return out;
}

/** The list within its two ceilings, whole items only; a cut is said once a run, as counts. */
export function withinCeilings(all: WriterSource[], run: { cutSaid: boolean }): WriterSource[] {
  const kept: WriterSource[] = [];
  let characters = 0;
  for (const source of all) {
    if (kept.length === SOURCES_MAX || characters + source.text.length > SOURCES_CHARS_MAX) break;
    kept.push(source);
    characters += source.text.length;
  }
  if (kept.length < all.length && !run.cutSaid) {
    log.warn(
      `[desk-writer] sources kept ${kept.length} of ${all.length}, ${characters} characters`,
    );
    run.cutSaid = true;
  }
  return kept;
}

export async function writerSources(
  admin: Admin,
  ask: {
    person: string | null;
    language: string;
    country: string | null;
    /** The Help answer a request was written from; null for a practice question. */
    answerRead: string | null;
  },
  run: { cutSaid: boolean } = { cutSaid: false },
): Promise<WriterSource[]> {
  const shipped = await shippedCatalogues();
  const base = shipped[FALLBACK_LANGUAGE];
  return withinCeilings(
    [
      ...(ask.person === null ? [] : await factSources(admin, ask.person, base)),
      ...(await noteSources(admin, ask.country)),
      ...(await answerSources(admin, ask.language, ask.country, ask.answerRead)),
      ...guideSources(base, ownValue(shipped, ask.language) ?? base),
      ...(await legalSources(admin, ask.language, ask.country)),
    ],
    run,
  );
}
