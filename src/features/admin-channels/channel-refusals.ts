import type { MessageKey } from "@/i18n";
import type { DoorFamily } from "@/lib/door-family";
import { ownValue } from "@/lib/own-key";
import { readRefusal, refusalCode, refusalText, type RefusalFamily } from "@/lib/refusal";
import { ADMIN_WHEN, RATE_LIMITED_KEY } from "@/lib/refusal-tail";

/**
 * lovable-lx6 (item 6) — OUR CHANNELS' REFUSALS, worded once for the one reader (DEC-339): a
 * family for the channels' doors with the check route's two answers, and one for the act that
 * keeps a person's ads out of the channels, each typed over its doors. A code whose DETAIL names
 * what is wrong (`badName:taken`) is read by that detail first, then by its code.
 */
const GATE = {
  notSignedIn: "failure.noAccess",
  permissionDenied: "failure.noAccess",
  accountDeactivated: "failure.noAccess",
  stepUpRequired: "failure.stepUp",
  P0009: "failure.stepUp",
  rateLimited: RATE_LIMITED_KEY,
} as const satisfies Record<string, MessageKey>;

const SENTENCES = [[/step[ -]?up/i, "failure.stepUp"]] as const satisfies ReadonlyArray<
  readonly [RegExp, MessageKey]
>;

export const CHANNEL_REFUSALS = {
  when: ADMIN_WHEN,
  words: {
    ...GATE,
    badName: "admin.channels.error.name",
    badValue: "admin.channels.error.value",
    channelNotChecked: "admin.channels.error.notChecked",
    channelNotFound: "admin.channels.error.gone",
    nothingChanged: "admin.inbox.error.nothingChanged",
    providerUnavailable: "admin.channels.error.provider",
  },
  sentences: SENTENCES,
  generic: "common.error",
} as const satisfies DoorFamily<{
  doors: "admin_site_channels" | "admin_site_channel_set" | "admin_site_channel_posts";
  also: { P0009: "raise"; providerUnavailable: "route" };
}>;

export const OBJECTION_REFUSALS = {
  when: ADMIN_WHEN,
  words: {
    ...GATE,
    nothingChanged: "admin.channels.objection.unchanged",
    reasonRequired: "admin.inbox.error.reasonRequired",
    reasonLength: "admin.safety.confirm.reasonLength",
    unknownUser: "failure.gone",
    badValue: "common.error",
  },
  sentences: SENTENCES,
  generic: "common.error",
} as const satisfies DoorFamily<{
  doors: "admin_channel_objection_set";
  also: { P0009: "raise"; reasonLength: "parser" };
}>;

/** A code's words by its detail (`<code>:<detail>`). */
const DETAILS: Readonly<Record<string, MessageKey>> = {
  "badName:taken": "admin.channels.error.taken",
};

/** A reason's own length, as the staff doors take it (`staff_reason`). */
export const CHANNEL_REASON = { min: 10, max: 280 } as const;

export type ChannelRefusal = Readonly<{
  /** The door's code, or null for a failure that names none. */
  code: string | null;
  /** The sentence, in the reader's language; empty for a second sign-in the person cancelled. */
  words: string;
}>;

/** A refused act, read once: its code and its sentence (by its detail where one is worded). */
export function channelRefusal(
  failure: unknown,
  family: RefusalFamily,
  t: (key: MessageKey) => string,
  language: string,
): ChannelRefusal {
  const read = readRefusal(failure, family);
  const code = refusalCode(failure);
  const tail = read.tail?.trim();
  const detail =
    code === null || tail === undefined || tail === ""
      ? undefined
      : ownValue(DETAILS, `${code}:${tail}`);
  return {
    code,
    words:
      read.silent || detail === undefined
        ? refusalText(read, t, { min: CHANNEL_REASON.min, max: CHANNEL_REASON.max }, language)
        : t(detail),
  };
}
