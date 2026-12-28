import { UUID_RE } from "@/lib/uuid";

/**
 * lovable-lx2 part 2b — THE ADDRESSES OF CONTACT AND MY REQUESTS. A route's `validateSearch` is not
 * split, so this file rides in the entry every page downloads: it checks shape alone and imports
 * nothing but the uuid's shape. A value of another shape is dropped, never guessed.
 */

/** What a link to Contact asks about; a question or a problem when it says nothing. */
export type ContactAbout = "privacy" | "place";

/** A Help topic's key, and an answer's, as their tables hold them (`help_topics.key`). */
const TOPIC = /^[a-z][a-z0-9_]{1,63}$/;

/**
 * lovable-lx8 — the subject's limit, in characters: the one number the address, the form's box and
 * the service's refusal share (src/features/contact/contact-service.ts reads it here).
 */
export const SUBJECT_MAX = 120;

/**
 * A text an address may carry as it is: no control character, no backslash and no scheme's `://`
 * written out. The form's own box still refuses a link off the site by the link rule
 * (src/lib/links.ts), which this file, in the entry, does not carry.
 */
function plain(text: string): boolean {
  if (text.includes("://") || text.includes("\\")) return false;
  for (let i = 0; i < text.length; i += 1) {
    const code = text.charCodeAt(i);
    if (code < 0x20 || code === 0x7f) return false;
  }
  return true;
}

/**
 * lovable-lx6 (item 1) — Help's address: what a link asks about (`?about=`) and the topic whose
 * answers are open (`?topic=`). A topic that is not a key's shape is dropped; whether the key is
 * a topic of this market is the page's read to say.
 */
export function contactSearch(search: Record<string, unknown>): {
  about?: ContactAbout;
  topic?: string;
} {
  const about = search["about"];
  const topic = search["topic"];
  return {
    ...(about === "privacy" || about === "place" ? { about } : {}),
    ...(typeof topic === "string" && TOPIC.test(topic) ? { topic } : {}),
  };
}

/**
 * lovable-lx9 — Help's address with the one answer a link opens (`?question=`, an answer's key).
 * A key alone names it: the page finds its topic in its own read.
 */
export function helpSearch(search: Record<string, unknown>): {
  about?: ContactAbout;
  topic?: string;
  question?: string;
} {
  const question = search["question"];
  return {
    ...contactSearch(search),
    ...(typeof question === "string" && TOPIC.test(question) ? { question } : {}),
  };
}

/**
 * lovable-lx8 (DEC-747) — THE ADDRESS OF "CONTACT US" (/help/contact): what the request is about
 * (`about`), the Help topic the person came from (`topic`), the answer opened last (`question`, an
 * answer's key) and the words of Help's search box as the subject (`s`). Shape alone: a value of
 * another shape is dropped; whether a key is a topic or an answer of this market is the page's
 * read to say. A typed message or an e-mail address never rides here.
 */
export function helpContactSearch(search: Record<string, unknown>): {
  about?: ContactAbout;
  topic?: string;
  question?: string;
  s?: string;
} {
  const said = typeof search["s"] === "string" ? search["s"].trim() : "";
  return {
    ...helpSearch(search),
    ...(said !== "" && [...said].length <= SUBJECT_MAX && plain(said) ? { s: said } : {}),
  };
}

/** The one-time link's token, as the confirmation mail writes it: at most 128 address-safe characters. */
const TOKEN = /^[A-Za-z0-9_-]{1,128}$/;

export function confirmSearch(search: Record<string, unknown>): { token?: string } {
  const token = search["token"];
  return typeof token === "string" && TOKEN.test(token) ? { token } : {};
}

/** The request My requests opens: a request id's shape, or the list alone. */
export function requestsSearch(search: Record<string, unknown>): { r?: string } {
  const r = typeof search["r"] === "string" ? search["r"].trim() : "";
  return UUID_RE.test(r) ? { r: r.toLowerCase() } : {};
}

/**
 * lovable-lx6 (item 0) — AN OLD ADDRESS OF HELP MOVES WHOLE: /contact is /help and
 * /contact/confirm is /help/confirm (lovable-lx8: and /help with `?about=` is /help/contact), with the query and the mark after # exactly as they came
 * (a link in an old mail keeps its token). The page is our own, written here; what follows it is
 * kept only as a query and a mark, and a text holding a control character, a backslash or a
 * scheme's `://` written out (never a query's own escaped value) is dropped, so the address
 * passes the one judge of a navigation target (`safeReturnPath`) as it is.
 */
export function movedAddress(
  to: "/help" | "/help/confirm" | "/help/contact",
  searchStr: string,
  hash: string,
): string {
  const query = searchStr.startsWith("?") && searchStr.length > 1 ? searchStr : "";
  const mark = hash === "" || hash === "#" ? "" : `#${hash.replace(/^#/, "")}`;
  const rest = `${query}${mark}`;
  return plain(rest) ? `${to}${rest}` : to;
}
