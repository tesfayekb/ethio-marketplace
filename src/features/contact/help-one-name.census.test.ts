import { readFileSync } from "node:fs";

import { describe, expect, it } from "vitest";

import { PANELS } from "@/config/panels";

/**
 * lovable-lx8 (DEC-747, INC-1776) — HON, HELP IS ONE PAGE UNDER ONE NAME. The operator asked on the
 * page "is this a contact us page, or a help page": the Account menu's Help row opened the
 * person's requests, Help's title differed by reader ("New request" when signed in), and "Contact
 * us" stood beside the answers from the first paint. Three rules, read in the sources:
 *
 *   1. the Account row "Help" opens /help, and the person's own requests are a row of their own,
 *      never one among Help's topics (INC-1780);
 *   2. /help's title is `nav.help`, read from no reader's state;
 *   3. "Contact us" is drawn after the answers, and Help draws no form.
 *
 * Each judge is planted with the fault it was written for (HON-4).
 */
const read = (file: string) => readFileSync(file, "utf8");
const PANELS_FILE = "src/config/panels.ts";
const HELP = "src/features/contact/contact-page.tsx";
const ANSWERS = "src/features/contact/common-questions.tsx";
const FOUND = "src/features/contact/help-search-results.tsx";

/** The address the row `ac-help` opens, as the panels' source writes it; null when it has none. */
function helpRowPath(source: string): string | null {
  const row = /id: "ac-help",[\s\S]*?\}/.exec(source)?.[0] ?? "";
  return /\bpath: "([^"]+)"/.exec(row)?.[1] ?? null;
}

/** What Help's title is made of, as its source writes it: every `title=` of its PageHeader. */
function helpTitles(source: string): string[] {
  const header = /<PageHeader[\s\S]*?\/>/.exec(source)?.[0] ?? "";
  return [...header.matchAll(/\btitle=\{([^\n]*)\}\s*$/gm)].map((found) => found[1] ?? "");
}

/** True when Help leads to the person's requests once, after its topics and answers. */
function requestsAfterAnswers(source: string): boolean {
  const links = [...source.matchAll(/to="\/account\/requests"/g)].map((found) => found.index);
  const last = Math.max(source.lastIndexOf("<HelpTopics"), source.lastIndexOf("<CommonQuestions"));
  return links.length === 1 && last >= 0 && (links[0] ?? 0) > last;
}

/** Why Help's own file draws a form, or null: it imports the form, or draws it. */
function formOnHelp(source: string): string | null {
  if (/from "\.\/contact-form"/.test(source)) return "imports the form";
  if (/<ContactForm\b/.test(source)) return "draws the form";
  if (/<MessageComposer\b/.test(source)) return "draws the composer";
  return null;
}

/** True when every `<ContactAsk` of a file comes after the last of the marks its answers leave. */
function askAfter(source: string, answers: readonly string[]): boolean {
  const first = source.indexOf("<ContactAsk");
  const last = Math.max(...answers.map((mark) => source.lastIndexOf(mark)));
  return first >= 0 && last >= 0 && first > last;
}

describe("Help is one page under one name (lovable-lx8, INC-1776)", () => {
  it("HON-1 the Account row Help opens /help, and it is the one row that does; the requests have their own Account row, and Help draws no row for them before its answers uf:S26.7", () => {
    expect(helpRowPath(read(PANELS_FILE))).toBe("/help");
    const rows = Object.values(PANELS).flatMap((panel) => panel.items);
    expect(rows.filter((row) => row.path === "/help").map((row) => row.id)).toEqual(["ac-help"]);
    expect(rows.filter((row) => row.labelKey === "nav.help").map((row) => row.id)).toEqual([
      "ac-help",
    ]);
    expect(rows.filter((row) => row.path === "/account/requests").map((row) => row.id)).toEqual([
      "ac-requests",
    ]);
    expect(requestsAfterAnswers(read(HELP))).toBe(true);
  });

  it("HON-2 Help's title is its one name for every reader: nav.help, with nothing of the session in it uf:S26.8", () => {
    const source = read(HELP);
    expect(helpTitles(source)).toEqual(['t("nav.help")']);
    expect(source).not.toContain("nav.newRequest");
  });

  it("HON-3 Contact us is drawn after the answers: under the topics and an open topic's answers on Help, under an opened answer's own text, under No answer found.; Help draws no form uf:S26.9", () => {
    const help = read(HELP);
    expect(formOnHelp(help)).toBeNull();
    expect(askAfter(help, ["<HelpTopics", "<CommonQuestions", "<HelpSearchResults"])).toBe(true);
    expect(askAfter(read(ANSWERS), ['data-testid="contact-answer"', "{row.answer}"])).toBe(true);
    expect(askAfter(read(FOUND), ['t("help.search.none")'])).toBe(true);
    // The link is drawn in one file, which is where the three above get it.
    for (const file of [HELP, ANSWERS, FOUND]) expect(read(file)).toContain('"./contact-ask"');
  });

  it("HON-4 each judge names the fault it was written for: the row to the requests, the requests among the topics, a title by reader, Contact us before the answers, a form on Help", () => {
    const panels = read(PANELS_FILE);
    expect(helpRowPath(panels.replace('path: "/help" }', 'path: "/account/requests" }'))).toBe(
      "/account/requests",
    );
    const help = read(HELP);
    const among = help.replace(
      "              <HelpTopics topics={topics} />",
      '              <Link to="/account/requests" />\n              <HelpTopics topics={topics} />',
    );
    expect(among).not.toBe(help);
    expect(requestsAfterAnswers(among)).toBe(false);
    const byReader = help.replace(
      'title={t("nav.help")}\n        description',
      'title={t(user === null ? "nav.help" : "nav.newRequest")}\n        description',
    );
    expect(byReader).not.toBe(help);
    expect(helpTitles(byReader)).toEqual(['t(user === null ? "nav.help" : "nav.newRequest")']);
    // Contact us moved above the topics.
    const ask = /\n {10}\{\/\* While the answers[\s\S]*?\n {10}\)\}\n/.exec(help)?.[0] ?? "";
    expect(ask).toContain("<ContactAsk");
    const before = help
      .replace(ask, "\n")
      .replace("          {page.isPending ? (", `${ask}          {page.isPending ? (`);
    expect(before).toContain("<ContactAsk");
    expect(askAfter(before, ["<HelpTopics", "<CommonQuestions", "<HelpSearchResults"])).toBe(false);
    expect(askAfter(help.replace(/<ContactAsk[\s\S]*?\/>/, ""), ["<HelpTopics"])).toBe(false);
    expect(formOnHelp(`${help}\nimport { ContactForm } from "./contact-form";\n`)).toBe(
      "imports the form",
    );
    expect(formOnHelp(help.replace("<ContactAsk", "<ContactForm"))).toBe("draws the form");
  });
});
