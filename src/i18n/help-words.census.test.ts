import { describe, expect, it } from "vitest";

import { enAdmin } from "./locales/en-admin";
import { enBase } from "./locales/en-base";
import { enGuide } from "./locales/en-guide";
import { enMail } from "./locales/en-mail";
import { enMember } from "./locales/en-member";

/**
 * lovable-lx6 (item 0) — ONE NAME: HELP. The site says "Help", "Help answers", "help request" and
 * "Contact us"; it no longer says Support, FAQ, common questions, case, ticket, letter, approved
 * answer, the Contact page or the inbox for them. This census reads the English words of the
 * Help, requests, notices, Telegram, account, messages, closed-account, view-as, staff Help,
 * permission, AI and mail keys, with their Guides, in every English layer, and names a value that
 * says a retired word. Two values say such a word about another thing and stand by name: a letter
 * of the alphabet, and a conversation's own inbox.
 */
const LAYERS: Readonly<Record<string, Readonly<Record<string, string>>>> = {
  base: enBase,
  member: enMember,
  admin: enAdmin,
  guide: enGuide,
  mail: enMail,
};

const READ = [
  "help.",
  "contact.",
  "requests.",
  "accountRequests.",
  "notices.",
  "telegram.",
  "account.",
  "messages.",
  "auth.deactivated",
  "impersonation.",
  "admin.inbox.",
  "admin.section.inbox",
  "admin.roles.perm.",
  "admin.ai.",
  "admin.safety.notices.event.",
  "mail.",
] as const;

const RETIRED =
  /\b(?:support|faq|tickets?|letters?|cases?|common questions?|write to us|approved answers?|contact page|inbox)\b/i;

/** The values that say a retired word about another thing. */
const OTHER_THING: ReadonlySet<string> = new Set([
  // "at least one Latin letter or digit": a letter of the alphabet.
  "admin.inbox.answers.error.question",
  // "Move to inbox": a conversation's own inbox, in Messages.
  "messages.menu.unarchive",
]);

function residue(layers: Readonly<Record<string, Readonly<Record<string, string>>>>): string[] {
  const found: string[] = [];
  for (const [layer, words] of Object.entries(layers))
    for (const [key, text] of Object.entries(words))
      if (
        READ.some((prefix) => key.startsWith(prefix)) &&
        !OTHER_THING.has(key) &&
        RETIRED.test(text)
      )
        found.push(`${layer} ${key}`);
  return found;
}

describe("Help's one name in the English words (lovable-lx6, item 0)", () => {
  it("LXW-1 no English value of the Help, requests, notices, account, messages, staff Help, permission, AI or mail keys says a retired word, and each named exception still says it", () => {
    expect(residue(LAYERS)).toEqual([]);
    const all: Readonly<Record<string, string>> = Object.assign(
      {},
      ...Object.values(LAYERS),
    ) as Readonly<Record<string, string>>;
    for (const key of OTHER_THING) expect(all[key] ?? "", key).toMatch(RETIRED);
  });

  it("LXW-2 a planted value that says Support, a case, a letter or the FAQ is named, and a key the census does not read is not", () => {
    const planted = {
      member: {
        "contact.planted": "Contact support.",
        "requests.planted": "Your case is closed.",
        "help.planted": "Read the FAQ first.",
        "notices.planted": "ethio.com answered your help request.",
        "post.refusal.aliasRole": "That name looks like a support role.",
      },
      mail: { "mail.planted.subject": "Your letter arrived" },
    };
    expect(residue(planted)).toEqual([
      "member contact.planted",
      "member requests.planted",
      "member help.planted",
      "mail mail.planted.subject",
    ]);
  });
});
