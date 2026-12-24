import { ownValue } from "@/lib/own-key";
import { escapeHtml, htmlParagraphs, mailClean, type RenderedMail, type Missing } from "./render";

/**
 * Cursor stage 3 x2 (contract 5) — A STAFF REPLY TO A SIGNED-OUT PERSON'S CASE, mailed to their
 * confirmed address: our frame (the reply's subject and opening words, the footer) around the staff
 * member's own letter, escaped. It is no notice: the notice renderer (render.ts) keeps having no
 * member for anyone's words (DEC-656). The keys are exactly:
 *   mail.case.reply.subject   mail.case.reply.body   mail.footer.why
 * A key with no word answers `{ missing: <key> }` and nothing is rendered.
 */
export type CaseReplyInput = {
  language: string;
  dir: "ltr" | "rtl";
  letter: string;
  sender: { name: string };
  footer: { operator: string; address: string };
  words: Readonly<Record<string, string>>;
};

const KEYS = ["mail.case.reply.subject", "mail.case.reply.body", "mail.footer.why"] as const;

/** The first of the mail's keys with no word, or null when the words can frame a reply. */
export function missingCaseReplyWord(words: Readonly<Record<string, string>>): string | null {
  return KEYS.find((key) => (ownValue(words, key) ?? "").trim() === "") ?? null;
}

export function renderCaseReply(input: CaseReplyInput): RenderedMail | Missing {
  const said: string[] = [];
  for (const key of KEYS) {
    const value = ownValue(input.words, key);
    if (typeof value !== "string" || value.trim() === "") return { missing: key };
    said.push(mailClean(value));
  }
  const [subjectWord = "", opening = "", why = ""] = said;
  const subject = subjectWord.replace(/\s*[\r\n]+\s*/g, " ");
  const letter = mailClean(input.letter);
  if (subject === "" || letter === "") return { missing: "mail.case.reply.subject" };
  const identity = [input.sender.name, input.footer.operator, input.footer.address]
    .map(mailClean)
    .filter((line) => line !== "");

  const text = [opening, "", letter, "", "--", why, ...identity].join("\n");
  const dir = input.dir === "rtl" ? "rtl" : "ltr";
  const html =
    `<div lang="${escapeHtml(input.language)}" dir="${dir}">` +
    htmlParagraphs(escapeHtml(opening)) +
    htmlParagraphs(escapeHtml(letter)) +
    `<hr>` +
    `<p>${escapeHtml(why)}</p>` +
    (identity.length > 0 ? `<p>${identity.map((line) => escapeHtml(line)).join("<br>")}</p>` : "") +
    `</div>`;
  return { subject, text, html, headers: {} };
}
