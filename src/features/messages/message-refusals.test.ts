import { describe, expect, it } from "vitest";

import { en } from "@/i18n/locales/en";
import type { MessageKey } from "@/i18n";
import { ownValue } from "@/lib/own-key";
import { readFailed } from "@/lib/reader-failure";

import { closedWords, MESSAGE_REFUSALS, sendRefusal } from "./message-refusals";

const t = (key: MessageKey) => ownValue(en, key) ?? key;
/** A send the route refused, as `routeFailure` types it. */
const refused = (code: string, status = 422) => readFailed(code, status, undefined, "route");

describe("the conversations' refusals, worded once (LX1 part 1, CF-MSG-8)", () => {
  it("MREF-1 every word of the family is a key the catalogue holds", () => {
    for (const key of [
      ...Object.values(MESSAGE_REFUSALS.words),
      ...Object.values(MESSAGE_REFUSALS.when),
      MESSAGE_REFUSALS.generic,
    ])
      expect(Object.keys(en)).toContain(key);
  });

  it.each([
    ["blocked", "messages.refused.blocked", "allMessages"],
    ["conversationEnded", "messages.refused.conversationEnded", "allMessages"],
    ["conversationNotFound", "failure.gone", "allMessages"],
    ["frozen", "messages.refused.frozen", "notifications"],
    ["messagingClosed", "messages.refused.messagingClosed", "viewAd"],
    ["messagingLimited", "messages.refused.messagingLimited", "notifications"],
    ["noPublicName", "messages.refused.noPublicName", "setName"],
  ] as const)(
    "MREF-2 %s draws its own sentence and its one next step uf:S24.12",
    (code, key, step) => {
      const refusal = sendRefusal(refused(code, code === "conversationNotFound" ? 404 : 422));
      expect(refusal.code).toBe(code);
      expect(refusal.step).toBe(step);
      expect(refusal.words(t, "en")).toBe(en[key]);
    },
  );

  it("MREF-3 a limit that names its end says until when; an end already past reads the plain words uf:S24.12", () => {
    const until = new Date(Date.now() + 3 * 86_400_000).toISOString();
    const words = sendRefusal(refused(`messagingLimited:${until}`)).words(t, "en");
    expect(words).not.toBe(en["messages.refused.messagingLimited"]);
    expect(words).not.toContain("{when}");
    expect(
      words.startsWith(en["messages.refused.messagingLimitedWhen"].split("{when}")[0] ?? ""),
    ).toBe(true);
    const past = sendRefusal(refused("messagingLimited:2020-01-01T00:00:00.000Z"));
    expect(past.words(t, "en")).toBe(en["messages.refused.messagingLimited"]);
    expect(past.step).toBe("notifications");
  });

  it("MREF-4 the dial draws the shared rate words with its time, and offers Try again uf:S24.12", () => {
    const until = new Date(Date.now() + 3_600_000).toISOString();
    const timed = sendRefusal(refused(`rateLimited:${until}`, 429));
    expect(timed.code).toBe("rateLimited");
    expect(timed.step).toBe("retry");
    expect(timed.words(t, "en")).not.toContain("{when}");
    expect(timed.words(t, "en")).not.toBe(en["failure.rateLimitedSoon"]);
    expect(sendRefusal(refused("rateLimited", 429)).words(t, "en")).toBe(
      en["failure.rateLimitedSoon"],
    );
  });

  it("MREF-5 a code the family has no words for, and a failure that names none, draw the generic with Try again, never the server's text", () => {
    for (const failure of [
      refused("ownListing"),
      refused("phoneNumber"),
      readFailed(new TypeError("Failed to fetch")),
      readFailed("route 503", 503),
    ]) {
      const refusal = sendRefusal(failure);
      expect(refusal.code).toBeNull();
      expect(refusal.step).toBe("retry");
      expect(refusal.words(t, "en")).toBe(en["messages.refused.generic"]);
    }
  });

  it.each([
    ["listingNotAvailable", "This ad is no longer available.", "leave"],
    ["paused", "Messaging is paused for now. Try again a little later.", "retry"],
    ["accountDeactivated", "Your account is deactivated. Contact support.", "none"],
    ["badValue", "Write a message of up to 1,000 characters.", "mend"],
    [
      "linkNotAllowed",
      "Links to other sites can't be sent. Take the link out and send again.",
      "mend",
    ],
    ["cardNumber", "Card numbers can't be sent. Take the number out and send again.", "mend"],
    [
      "bankAccount",
      "Bank account numbers can't be sent. Take the number out and send again.",
      "mend",
    ],
    ["secretCode", "Never send a code or a password. Take it out and send again.", "mend"],
  ] as const)(
    "MREF-6 %s draws its own sentence and its one next step (LX1 part 2) uf:S2.29",
    (code, words, step) => {
      const refusal = sendRefusal(refused(code));
      expect(refusal.step).toBe(step);
      expect(refusal.words(t, "en")).toBe(words);
    },
  );

  it("MREF-7 a closed conversation says why in the words a refused send draws; a text rule's code, an unknown one and none draw no sentence of the family uf:S24.14", () => {
    for (const [code, words] of [
      ["conversationEnded", "This conversation has ended."],
      ["blocked", "You can't write in this conversation."],
      ["frozen", "Your account is on hold, so you can't send messages."],
      ["messagingLimited", "You can't send messages for now."],
      ["noPublicName", "Set a public name before you write."],
      ["listingNotAvailable", "This ad is no longer available."],
      ["paused", "Messaging is paused for now. Try again a little later."],
      ["accountDeactivated", "Your account is deactivated. Contact support."],
      ["messagingClosed", en["messages.refused.messagingClosed"]],
    ] as const)
      expect(closedWords(code, t, "en")).toBe(words);
    for (const code of [
      "badValue",
      "linkNotAllowed",
      "acceptanceRequired",
      "somethingNew",
      undefined,
    ])
      expect(closedWords(code, t, "en")).toBeNull();
  });
});
