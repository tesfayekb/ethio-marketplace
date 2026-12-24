import { ownValue } from "@/lib/own-key";

/**
 * Stage 3 a2 (DEC-656, DEC-700, contract 9) — THE ONE RENDERER of a notice's mail, for every event
 * and every language. A plain module: it imports nothing that reads the database or the
 * environment, and its input has NO member for a person's or a message's text — a mail never
 * carries one (DEC-656 by type; CF-NSEND-3 judges the input type and the imports).
 *
 * The words are handed in (`words`, read by the job from the compiled catalogue's layer overlaid
 * with the database bundle). The keys this file reads are exactly:
 *   mail.<event>.subject   mail.<event>.body   mail.open   mail.footer.why
 *   mail.footer.off        (only when the mail may be muted)
 * A key with no word answers `{ missing: <key> }` and nothing is rendered: a key's name is never
 * sent in a mail. A word may name a fact as a slot `{name}`; the fact's value (a code word or an id,
 * never anyone's words) is written in its place, escaped in the HTML, and a slot with no fact
 * answers `{ missing: "fact.<name>" }` the same way.
 *
 * Output: one table-free HTML block carrying `lang` and `dir`, and a text part that says the same;
 * both carry the one link `links.open` and the footer (the operator's name and postal address as
 * handed, the reason line, and for a mail that may be muted the off link). A mail that may be muted
 * carries the two RFC 8058 headers; a required mail carries neither.
 */
export type MailLinks = {
  open: string;
  /** The off link a person follows; null for a mail that may not be muted. */
  off: string | null;
  /** The POST target a mail client uses (RFC 8058); null for a mail that may not be muted. */
  oneClick: string | null;
};

export type RenderInput = {
  event: string;
  audience: "member" | "staff";
  facts: Readonly<Record<string, string>>;
  language: string;
  dir: "ltr" | "rtl";
  mayMute: boolean;
  links: MailLinks;
  sender: { name: string };
  footer: { operator: string; address: string };
  words: Readonly<Record<string, string>>;
};

export type RenderedMail = {
  subject: string;
  text: string;
  html: string;
  headers: Record<string, string>;
};
export type Missing = { missing: string };

const SLOT = /\{([a-z][A-Za-z0-9_]{0,39})\}/g;
/** An absolute web address with nothing in it that could close an attribute or a header. */
const WEB_ADDRESS = /^https?:\/\/[^\s<>"'\\]+$/;
/** Every control character but a tab, a line feed and a carriage return, and the two Unicode line separators. */
const CONTROL = /(?![\t\n\r])\p{Cc}|[\u2028\u2029]/gu;

export function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

type Word = { ok: true; value: string } | { ok: false; missing: string };

function wordOf(words: RenderInput["words"], key: string): Word {
  const value = ownValue(words, key);
  return typeof value === "string" && value.trim() !== ""
    ? { ok: true, value }
    : { ok: false, missing: key };
}

/**
 * A word with its slots filled from the facts; the first slot with no fact is the missing one.
 * `escape` escapes every character that is not a slot's own markup — the word's text (a translation
 * read from the database) and the facts' values alike — so nothing reaches the HTML as markup.
 */
function filled(word: string, facts: RenderInput["facts"], escape: boolean): Word {
  const part = (text: string) => (escape ? escapeHtml(text) : text);
  const absent: string[] = [];
  let value = "";
  let last = 0;
  for (const match of word.matchAll(SLOT)) {
    const name = match[1] ?? "";
    value += part(word.slice(last, match.index));
    const fact = ownValue(facts, name);
    if (fact === undefined) absent.push(`fact.${name}`);
    else value += part(fact);
    last = match.index + match[0].length;
  }
  value += part(word.slice(last));
  const first = absent[0];
  return first === undefined ? { ok: true, value } : { ok: false, missing: first };
}

/** A mail's text without control characters and without space at its ends. */
export function mailClean(text: string): string {
  return text.replace(CONTROL, "").trim();
}

/** Paragraphs for a blank line, a line break for a single one; every character escaped. */
export function htmlParagraphs(text: string): string {
  return text
    .replace(/\r\n?/g, "\n")
    .split(/\n{2,}/)
    .map((block) => block.trim())
    .filter((block) => block !== "")
    .map((block) => `<p>${block.replace(/\n/g, "<br>")}</p>`)
    .join("");
}

export function renderMail(input: RenderInput): RenderedMail | Missing {
  const { event, facts, words, links, mayMute } = input;
  const subjectWord = wordOf(words, `mail.${event}.subject`);
  if (!subjectWord.ok) return { missing: subjectWord.missing };
  const bodyWord = wordOf(words, `mail.${event}.body`);
  if (!bodyWord.ok) return { missing: bodyWord.missing };
  const openWord = wordOf(words, "mail.open");
  if (!openWord.ok) return { missing: openWord.missing };
  const whyWord = wordOf(words, "mail.footer.why");
  if (!whyWord.ok) return { missing: whyWord.missing };
  const offWord = mayMute ? wordOf(words, "mail.footer.off") : null;
  if (offWord !== null && !offWord.ok) return { missing: offWord.missing };

  if (!WEB_ADDRESS.test(links.open)) return { missing: "links.open" };
  if (mayMute) {
    if (links.off === null || !WEB_ADDRESS.test(links.off)) return { missing: "links.off" };
    if (links.oneClick === null || !WEB_ADDRESS.test(links.oneClick))
      return { missing: "links.oneClick" };
  }

  const subjectText = filled(subjectWord.value, facts, false);
  if (!subjectText.ok) return { missing: subjectText.missing };
  const bodyText = filled(bodyWord.value, facts, false);
  if (!bodyText.ok) return { missing: bodyText.missing };
  const bodyHtml = filled(bodyWord.value, facts, true);
  if (!bodyHtml.ok) return { missing: bodyHtml.missing };

  const clean = mailClean;
  const subject = clean(subjectText.value).replace(/\s*[\r\n]+\s*/g, " ");
  if (subject === "") return { missing: `mail.${event}.subject` };
  const operator = clean(input.footer.operator);
  const address = clean(input.footer.address);
  const senderName = clean(input.sender.name);
  const openLabel = clean(openWord.value);
  const why = clean(whyWord.value);
  const offLabel = offWord === null ? "" : clean(offWord.value);

  const textLines = [
    clean(bodyText.value),
    "",
    `${openLabel}: ${links.open}`,
    "",
    "--",
    why,
    ...[senderName, operator, address].filter((line) => line !== ""),
    ...(mayMute && links.off !== null ? [`${offLabel}: ${links.off}`] : []),
  ];

  const lang = escapeHtml(input.language);
  const dir = input.dir === "rtl" ? "rtl" : "ltr";
  const identity = [senderName, operator, address].filter((line) => line !== "").map(escapeHtml);
  const html =
    `<div lang="${lang}" dir="${dir}">` +
    htmlParagraphs(clean(bodyHtml.value)) +
    `<p><a href="${escapeHtml(links.open)}">${escapeHtml(openLabel)}</a></p>` +
    `<hr>` +
    `<p>${escapeHtml(why)}</p>` +
    (identity.length > 0 ? `<p>${identity.join("<br>")}</p>` : "") +
    (mayMute && links.off !== null
      ? `<p><a href="${escapeHtml(links.off)}">${escapeHtml(offLabel)}</a></p>`
      : "") +
    `</div>`;

  const headers: Record<string, string> =
    mayMute && links.oneClick !== null
      ? {
          "List-Unsubscribe": `<${links.oneClick}>`,
          "List-Unsubscribe-Post": "List-Unsubscribe=One-Click",
        }
      : {};
  return { subject, text: textLines.join("\n"), html, headers };
}
