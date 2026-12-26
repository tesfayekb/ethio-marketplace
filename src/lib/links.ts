/**
 * DEC-739 — THE LINK RULE of a person's words, as the screens read it: every box a person writes to
 * another person or to the staff in refuses with it before Send. It is the rule of
 * src/server/messages/links.ts (DEC-681), which the server refuses with; LBX-4
 * (src/test/link-boxes.census.test.ts) holds the two equal until the server reads this file.
 *
 * A message may point at a page of this site and at nothing else: a link to anywhere else is how a
 * buyer is led off the site to be cheated. Two questions live here and nowhere else:
 *
 * - `findLinks(text)` — every place in a text that a person's eye, a phone's tap or an auto-linker
 *   would read as a link: a scheme URL (`https://…`, `ftp://…`, `javascript:…`), a `www.` address,
 *   a bare domain on a known top-level name (`example.com/offer`), and a bare IPv4 address, with the
 *   usual disguises undone first (compatibility forms, zero-width and bidi characters, `[.]`,
 *   `(dot)`, `hxxp`, ideographic full stops).
 * - `isOurPage(link)` — whether one such link is a page of this site, judged by the WHATWG URL
 *   parser (never by string prefix): the scheme is http or https, there is no user-info and no
 *   port, and the parsed host is exactly one of `OUR_HOSTS`.
 *
 * `foreignLinks` is the two joined: the links of a text that are not our own pages. The message
 * rules (src/server/messages/rules.ts) refuse a text for which it finds any. Pure: no I/O, no clock,
 * no import. It travels to the browser, so no pattern looks behind itself: an older phone's browser
 * refuses the whole file for one. A pattern takes the character before a link as its first group.
 */

/** The hosts whose pages a message may point at. The parsed host must be exactly one of them. */
export const OUR_HOSTS: readonly string[] = ["ethio.com", "www.ethio.com"];

/**
 * The top-level names a bare domain is recognised on (`example.com`, `shop.et`, `deal.xyz`): the
 * generic names, the names scammers rent for cents, and the country names of the markets and of the
 * places the people who use this site live. A curated list, not the registry's whole one: a word
 * that merely ends a sentence without a space after the full stop (`done.Thanks`) is a sentence,
 * not a link. A link to a name outside the list still has to be written with a scheme or `www.` to
 * be a link, and then it is found by those rules.
 */
const TOP_LEVEL_NAMES: ReadonlySet<string> = new Set([
  // generic
  "com",
  "net",
  "org",
  "info",
  "biz",
  "edu",
  "gov",
  "mil",
  "int",
  "name",
  "pro",
  "mobi",
  "asia",
  "tel",
  "travel",
  "jobs",
  // cheap and widely rented
  "xyz",
  "top",
  "site",
  "online",
  "shop",
  "store",
  "club",
  "live",
  "life",
  "link",
  "click",
  "vip",
  "win",
  "bid",
  "loan",
  "work",
  "world",
  "today",
  "space",
  "website",
  "tech",
  "app",
  "dev",
  "page",
  "cloud",
  "fun",
  "icu",
  "cyou",
  "buzz",
  "rest",
  "cfd",
  "sbs",
  "cc",
  "ws",
  "tk",
  "ml",
  "ga",
  "cf",
  "gq",
  "to",
  "me",
  "co",
  "io",
  "ai",
  "tv",
  "fm",
  "ly",
  "gl",
  "gd",
  "sh",
  "ms",
  "im",
  // the Horn of Africa and its neighbours
  "et",
  "er",
  "so",
  "dj",
  "ke",
  "ug",
  "tz",
  "rw",
  "sd",
  "ss",
  "eg",
  "za",
  "ng",
  "gh",
  // where the people who use this site live
  "us",
  "ca",
  "uk",
  "gb",
  "ie",
  "au",
  "nz",
  "de",
  "fr",
  "it",
  "es",
  "nl",
  "be",
  "ch",
  "at",
  "se",
  "no",
  "dk",
  "fi",
  "pl",
  "ru",
  "ua",
  "tr",
  "il",
  "ae",
  "sa",
  "qa",
  "kw",
  "bh",
  "om",
  "jo",
  "lb",
  "in",
  "cn",
  "jp",
  "kr",
  "sg",
  "my",
  "br",
  "mx",
  "ar",
  "eu",
]);

/** Single code points that are never seen by the eye but split a word for a pattern. */
const INVISIBLE_CODES: ReadonlySet<number> = new Set([
  0x00ad, 0x034f, 0x061c, 0x115f, 0x1160, 0x17b4, 0x17b5, 0x180e, 0x3164, 0xfeff, 0xffa0,
]);

/** Ranges of the same kind: zero-width and direction marks, embeddings and isolates, joiners. */
const INVISIBLE_RANGES: readonly (readonly [number, number])[] = [
  [0x200b, 0x200f],
  [0x202a, 0x202e],
  [0x2060, 0x206f],
];

function isInvisible(code: number): boolean {
  return (
    INVISIBLE_CODES.has(code) || INVISIBLE_RANGES.some(([from, to]) => code >= from && code <= to)
  );
}

/** `text` without its invisible characters. */
function withoutInvisible(text: string): string {
  let seen = "";
  for (const char of text) {
    const code = char.codePointAt(0);
    if (code === undefined || !isInvisible(code)) seen += char;
  }
  return seen;
}

/** The brackets people put around a dot or a colon to dodge a link finder. */
const BRACKETED_DOT = /[[({]\s*(?:\.|dot)\s*[\])}]/giu;
const BRACKETED_COLON = /[[({]\s*:\s*[\])}]/gu;
const DEFANGED_SCHEME = /\bhxxp(s?)\b/giu;

/** Ideographic and halfwidth full stops, which NFKC leaves as the ideographic one. */
const IDEOGRAPHIC_STOP = /。/gu;

/** `https://…`, `ftp://…`, `custom-app://…`, up to the next space or quote. */
const SCHEME_URL = /(^|[^\p{L}\p{N}])([a-z][a-z0-9+.-]{1,31}:\/\/[^\s<>"'`]+)/giu;

/** The schemes that carry a payload without a `//`. */
const PAYLOAD_URL = /(^|[^\p{L}\p{N}])((?:javascript|vbscript|data|file|blob):[^\s<>"'`]+)/giu;

/** `www.anything`, with no top-level name required. */
const WWW_ADDRESS = /(^|[^\p{L}\p{N}@_%-])(www\d{0,3}\.[\p{L}\p{N}][^\s<>"'`]*)/giu;

/**
 * A run of labels joined by dots, then an optional port and an optional path, query or fragment.
 * Group 1 is the character before it, group 2 the host run, group 3 the rest. The run may not be glued to a word on its left, and
 * may not be the domain half of an e-mail address.
 */
const HOST_RUN =
  /(^|[^\p{L}\p{N}@_%-])((?:[\p{L}\p{N}_](?:[\p{L}\p{N}_-]*[\p{L}\p{N}_])?\.)+[\p{L}\p{N}](?:[\p{L}\p{N}-]*[\p{L}\p{N}])?)(?![\p{L}\p{N}@_-])((?::\d{1,5})?(?:[/?#][^\s<>"'`]*)?)/giu;

const IPV4 = /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/u;

/** The text as a link finder must read it: disguises undone, the way a browser or a phone would. */
function undisguise(text: string): string {
  return withoutInvisible(text.normalize("NFKC"))
    .replace(IDEOGRAPHIC_STOP, ".")
    .replace(BRACKETED_DOT, ".")
    .replace(BRACKETED_COLON, ":")
    .replace(DEFANGED_SCHEME, "http$1");
}

function isIpv4(host: string): boolean {
  const parts = IPV4.exec(host);
  if (parts === null) return false;
  return parts.slice(1).every((part) => Number(part) <= 255);
}

function isLinkHost(run: string): boolean {
  if (isIpv4(run)) return true;
  const labels = run.split(".");
  const last = labels[labels.length - 1];
  if (last === undefined) return false;
  return TOP_LEVEL_NAMES.has(last.toLowerCase());
}

/** Blank every span `pattern` finds (its second group), recording each as a link. */
function takeWhole(text: string, pattern: RegExp, links: string[]): string {
  return text.replace(pattern, (_whole: string, before: string, matched: string) => {
    links.push(matched);
    return before + " ".repeat(matched.length);
  });
}

/** Record every host run that sits on a top-level name or is an IPv4 address. */
function takeHostRuns(text: string, links: string[]): void {
  for (const match of text.matchAll(HOST_RUN)) {
    const run = match[2];
    if (run !== undefined && isLinkHost(run)) links.push(run + (match[3] ?? ""));
  }
}

/**
 * Every link in `text`, each as written after the disguises are undone (so `isOurPage` can judge
 * it). A span found by an earlier pattern is blanked before the next runs, so one link is one
 * entry.
 */
export function findLinks(text: string): string[] {
  const links: string[] = [];
  let rest = undisguise(text);
  rest = takeWhole(rest, SCHEME_URL, links);
  rest = takeWhole(rest, PAYLOAD_URL, links);
  rest = takeWhole(rest, WWW_ADDRESS, links);
  takeHostRuns(rest, links);
  return links;
}

/** Whether `link` (as `findLinks` gives it) is a page of this site. */
export function isOurPage(link: string): boolean {
  // The WHATWG parser reads a backslash as a slash, other readers as part of the user-info: a page
  // of this site never has one, so a link with one is not judged ours.
  if (link.includes("\\")) return false;
  const written = /^[a-z][a-z0-9+.-]*:/iu.test(link)
    ? link
    : `https://${link.replace(/^\/\//u, "")}`;
  let parsed: URL;
  try {
    parsed = new URL(written);
  } catch {
    return false;
  }
  if (parsed.protocol !== "https:" && parsed.protocol !== "http:") return false;
  if (parsed.username !== "" || parsed.password !== "" || parsed.port !== "") return false;
  return OUR_HOSTS.includes(parsed.hostname);
}

/** The links of `text` that are not pages of this site. Empty when the text is clean. */
export function foreignLinks(text: string): string[] {
  return findLinks(text).filter((link) => !isOurPage(link));
}

/**
 * DEC-739 (the operator, 26 Dec 2026) — whether a person's words hold a link that leads off this
 * site. Every box a person writes in to another person or to the staff refuses it before Send, in
 * the box, with one sentence. Guard: src/test/link-boxes.census.test.ts.
 */
export function hasForeignLink(text: string): boolean {
  return foreignLinks(text).length > 0;
}
