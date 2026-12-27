import { describe, expect, it } from "vitest";

import { en } from "@/i18n/locales/en";
import type { MessageKey } from "@/i18n";
import { ownValue } from "@/lib/own-key";
import { ReaderError } from "@/lib/reader-failure";
import { i18nStandIn } from "@/test/i18n-stand-in";

import { CHANNEL_REFUSALS, OBJECTION_REFUSALS, channelRefusal } from "./channel-refusals";
import { CHECK_WORDS, POST_STATE_WORDS } from "./channel-words";

const { t } = i18nStandIn((key) => ownValue(en, key), "en");
const said = (message: string, family: Parameters<typeof channelRefusal>[1]) =>
  channelRefusal(new ReaderError({ class: "refused", message }), family, t, "en");

describe("our channels' refusals (lovable-lx6 item 6)", () => {
  it("CHR-1 every code of a check and every state of a post has its words, and each family's words stand in the catalog", () => {
    const keys: MessageKey[] = [
      ...Object.values(CHECK_WORDS),
      ...Object.values(POST_STATE_WORDS),
      ...Object.values(CHANNEL_REFUSALS.words),
      ...Object.values(OBJECTION_REFUSALS.words),
    ];
    expect(keys.filter((key) => ownValue(en, key) === undefined)).toEqual([]);
    expect(Object.keys(CHECK_WORDS)).toEqual([
      "notFound",
      "notChannel",
      "notAdmin",
      "cannotPost",
      "cannotEdit",
      "cannotDelete",
    ]);
    expect(Object.keys(POST_STATE_WORDS)).toEqual([
      "queued",
      "posted",
      "marked",
      "removed",
      "skipped",
      "failed",
    ]);
  });

  it("CHR-2 a taken name is said by its detail, a badly shaped one by its code, and each other code of the channels' doors by its own sentence", () => {
    expect(said("badName:taken", CHANNEL_REFUSALS)).toEqual({
      code: "badName",
      words: "This channel name is already on the list.",
    });
    expect(said("badName", CHANNEL_REFUSALS).words).toBe(
      "Use 5 to 32 letters, numbers or underscores, starting with a letter, without @.",
    );
    expect(said("badValue:place", CHANNEL_REFUSALS).words).toBe(
      "Check the market, category, place and language.",
    );
    expect(said("channelNotChecked", CHANNEL_REFUSALS).words).toBe("Check the channel first.");
    expect(said("channelNotFound", CHANNEL_REFUSALS).words).toBe("This channel is no longer here.");
    expect(said("providerUnavailable", CHANNEL_REFUSALS).words).toBe(
      "The channel could not be checked. Try again.",
    );
  });

  it("CHR-3 the posting choice that already stands says so, and a code with no words falls to the general sentence", () => {
    expect(said("nothingChanged", OBJECTION_REFUSALS)).toEqual({
      code: "nothingChanged",
      words: "This is already so. Nothing was changed.",
    });
    expect(said("someLaterCode", OBJECTION_REFUSALS).words).toBe(ownValue(en, "common.error"));
    expect(said("someLaterCode", CHANNEL_REFUSALS).words).toBe(ownValue(en, "common.error"));
  });
});
