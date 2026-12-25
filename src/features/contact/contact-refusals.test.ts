import { describe, expect, it } from "vitest";

import { en } from "@/i18n/locales/en";
import type { MessageKey } from "@/i18n";
import { ownValue } from "@/lib/own-key";
import { readFailed } from "@/lib/reader-failure";

import { contactRefusal, minorAppealRefusal, requestRefusal } from "./contact-refusals";

/**
 * lovable-lx2 part 2b — the refusals of Contact, My requests and the pause's appeal: each code's
 * sentence through the one reader and its one next step, as the screens draw them.
 */
const t = (key: MessageKey) => ownValue(en, key) ?? key;
const refused = (code: string, status = 400) => readFailed(code, status);

describe("the refusals of Contact, My requests and the appeal (lovable-lx2 part 2b)", () => {
  it("CRF-1 a new request: the door's and the route's bad value are mended in the box; the dial offers Try again with its time; an unknown failure says the family's own sentence with Try again uf:S26.6", () => {
    for (const code of ["badValue:subject", "badValue:facts", "badShape"]) {
      const read = contactRefusal(refused(code));
      expect(read.step, code).toBe("mend");
      expect(read.words(t, "en"), code).toBe(
        "Something you wrote was not accepted. Check it and send it again.",
      );
    }
    const dial = contactRefusal(
      refused(`rateLimited:${new Date(Date.now() + 3_600_000).toISOString()}`, 429),
    );
    expect(dial.step).toBe("retry");
    expect(dial.words(t, "en")).toMatch(/^Too many tries in a short time\. Try again in /);
    const lost = contactRefusal(new TypeError("Failed to fetch"));
    expect(lost.code).toBeNull();
    expect(lost.step).toBe("retry");
    expect(lost.words(t, "en")).toBe("Your message could not be sent.");
  });

  it("CRF-2 a letter of a request: a bad value is mended, a request that is not there is gone and leads to My requests uf:S28.3", () => {
    expect(requestRefusal(refused("badValue:text")).step).toBe("mend");
    const gone = requestRefusal(refused("caseNotFound"));
    expect(gone.step).toBe("requests");
    expect(gone.words(t, "en")).toBe(en["failure.gone"]);
    expect(requestRefusal(refused("route 503", 503)).step).toBe("retry");
  });

  it("CRF-3 the appeal: a bad statement says the box's own limits and is mended; the three that mean the standing changed read it again uf:S11.17", () => {
    const bad = minorAppealRefusal(refused("badValue:statement"));
    expect(bad.step).toBe("mend");
    expect(bad.words(t, "en")).toBe("Write 10 to 500 characters.");
    for (const [code, words] of [
      ["alreadyAppealed", "You have already sent your appeal."],
      ["appealWindowClosed", "The time to appeal has passed."],
      ["notRefused", "Your account is not paused any more."],
    ] as const) {
      const read = minorAppealRefusal(refused(code));
      expect(read.step, code).toBe("reload");
      expect(read.words(t, "en"), code).toBe(words);
    }
    const lost = minorAppealRefusal(new TypeError("Failed to fetch"));
    expect(lost.step).toBe("retry");
    expect(lost.words(t, "en")).toBe("Your appeal could not be sent.");
  });
});
