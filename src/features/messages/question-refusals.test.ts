import { describe, expect, it } from "vitest";

import { en } from "@/i18n/locales/en";
import type { MessageKey } from "@/i18n";
import { ownValue } from "@/lib/own-key";
import { readFailed } from "@/lib/reader-failure";

import { MESSAGE_REFUSALS, sendRefusal } from "./message-refusals";
import { ANSWER_REFUSALS, answerRefusal, ASK_REFUSALS, askRefusal } from "./question-refusals";

const t = (key: MessageKey) => ownValue(en, key) ?? key;
/** A door's refusal, as `readFailed` types it. */
const refused = (code: string, status = 400) => readFailed(code, status);

describe("a public question's and its answer's refusals (lovable-lx2 part 1, CF-MSG-8)", () => {
  it("QREF-1 every word of the two families is a key the catalogue holds, and each is built from the conversations' own words but for its four sentences", () => {
    for (const family of [ASK_REFUSALS, ANSWER_REFUSALS])
      for (const key of [
        ...Object.values(family.words),
        ...Object.values(family.when),
        family.generic,
      ])
        expect(Object.keys(en)).toContain(key);
    const shared = MESSAGE_REFUSALS.words;
    const own = (family: Readonly<Record<string, string>>) =>
      Object.entries(family)
        .filter(([code, key]) => ownValue(shared, code) !== key)
        .map(([code]) => code)
        .sort();
    expect(own(ASK_REFUSALS.words)).toEqual(["badValue", "blocked", "ownListing"]);
    expect(own(ANSWER_REFUSALS.words)).toEqual(["badValue", "notYourListing", "nothingChanged"]);
    expect(ASK_REFUSALS.generic).not.toBe(MESSAGE_REFUSALS.generic);
    expect(ANSWER_REFUSALS.generic).not.toBe(MESSAGE_REFUSALS.generic);
  });

  it.each([
    ["blocked", "You can't message this seller right now.", "leave"],
    ["ownListing", "This is your own ad.", "leave"],
    ["shopClosed", "This shop is closed and takes no messages.", "leave"],
    ["badValue", "Write a question of up to 1,000 characters.", "mend"],
    ["listingNotAvailable", "This ad is no longer available.", "leave"],
    ["messagingClosed", en["messages.refused.messagingClosed"], "viewAd"],
    ["conversationEnded", "This conversation has ended.", "allMessages"],
    ["frozen", "Your account is on hold, so you can't send messages.", "notifications"],
    ["messagingLimited", "You can't send messages for now.", "notifications"],
    ["noPublicName", "Set a public name before you write.", "setName"],
    ["paused", "Messaging is paused for now. Try again a little later.", "retry"],
    ["accountDeactivated", "Your account is deactivated. Contact support.", "none"],
  ] as const)(
    "QREF-2 a question refused as %s draws its own sentence and its one next step uf:S2.43",
    (code, words, step) => {
      const refusal = askRefusal(refused(code));
      expect(refusal.code).toBe(code);
      expect(refusal.step).toBe(step);
      expect(refusal.words(t, "en")).toBe(words);
    },
  );

  it.each([
    ["nothingChanged", "This question was already answered.", "reload"],
    ["notYourListing", "You can no longer answer for this ad.", "reload"],
    ["badValue", "Write an answer of up to 1,000 characters.", "mend"],
    ["blocked", "You can't write in this conversation.", "allMessages"],
    ["shopClosed", "This shop is closed and takes no messages.", "leave"],
    ["listingNotAvailable", "This ad is no longer available.", "leave"],
    ["messagingClosed", en["messages.refused.messagingClosed"], "viewAd"],
    ["conversationEnded", "This conversation has ended.", "allMessages"],
    ["frozen", "Your account is on hold, so you can't send messages.", "notifications"],
    ["messagingLimited", "You can't send messages for now.", "notifications"],
    ["noPublicName", "Set a public name before you write.", "setName"],
    ["paused", "Messaging is paused for now. Try again a little later.", "retry"],
    ["accountDeactivated", "Your account is deactivated. Contact support.", "none"],
  ] as const)(
    "QREF-3 an answer refused as %s draws its own sentence and its one next step uf:S25.8",
    (code, words, step) => {
      const refusal = answerRefusal(refused(code));
      expect(refusal.code).toBe(code);
      expect(refusal.step).toBe(step);
      expect(refusal.words(t, "en")).toBe(words);
    },
  );

  it("QREF-4 the dial draws the shared rate words with Try again; a limit that names its end says until when; a code neither family words and a call that did not arrive draw the family's own could-not sentence with Try again, never the server's text", () => {
    const until = new Date(Date.now() + 3_600_000).toISOString();
    for (const read of [askRefusal, answerRefusal]) {
      const timed = read(refused(`rateLimited:${until}`, 429));
      expect(timed.code).toBe("rateLimited");
      expect(timed.step).toBe("retry");
      expect(timed.words(t, "en")).not.toContain("{when}");
      expect(read(refused("rateLimited", 429)).words(t, "en")).toBe(
        en["failure.rateLimitedSoon"],
      );
      const limited = read(refused(`messagingLimited:${until}`)).words(t, "en");
      expect(limited).not.toBe(en["messages.refused.messagingLimited"]);
      expect(limited).not.toContain("{when}");
    }
    for (const failure of [
      refused("phoneNumber"),
      refused("linkNotAllowed"),
      readFailed(new TypeError("Failed to fetch")),
    ]) {
      const ask = askRefusal(failure);
      expect([ask.code, ask.step, ask.words(t, "en")]).toEqual([
        null,
        "retry",
        "Your question could not be sent.",
      ]);
      const answer = answerRefusal(failure);
      expect([answer.code, answer.step, answer.words(t, "en")]).toEqual([
        null,
        "retry",
        "Your answer could not be sent.",
      ]);
    }
  });

  it("QREF-5 a closed shop has its own words for a message too, with nothing left to do here (CF-MSG-8) uf:S2.29", () => {
    const refusal = sendRefusal(readFailed("shopClosed", 422, undefined, "route"));
    expect(refusal.code).toBe("shopClosed");
    expect(refusal.step).toBe("leave");
    expect(refusal.words(t, "en")).toBe("This shop is closed and takes no messages.");
  });
});
