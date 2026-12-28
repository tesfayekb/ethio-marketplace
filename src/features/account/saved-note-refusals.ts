import type { DoorFamily } from "@/lib/door-family";

/** Stage 5 (L5C) — the private note of a saved ad (`save_listing_note`), in the page's own words. */
export const SAVED_NOTE_REFUSALS = {
  words: {
    tooLong: "account.saved.note.tooLong",
    notSaved: "account.saved.note.gone",
    rateLimited: "adPage.save.rateLimited",
  },
  when: { rateLimited: "adPage.save.rateLimitedWhen" },
  generic: "account.saved.note.failed",
} as const satisfies DoorFamily<{ doors: "save_listing_note" }>;
