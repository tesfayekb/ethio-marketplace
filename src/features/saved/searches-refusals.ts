import type { DoorFamily } from "@/lib/door-family";

/**
 * STAGE 5, LANE L5C — THE SAVED SEARCHES' DOORS' WORDS, by code, for the one reader (DEC-339).
 * One family for the button that saves a search and one for the page that keeps them, both in the
 * member layer.
 */
export const SAVE_SEARCH_REFUSALS = {
  words: {
    searchLimit: "savedSearch.limit",
    nameRequired: "savedSearch.nameRequired",
    tooLong: "savedSearch.nameTooLong",
    nothingAsked: "savedSearch.nothingAsked",
    rateLimited: "savedSearch.rateLimited",
  },
  when: { rateLimited: "savedSearch.rateLimitedWhen" },
  generic: "savedSearch.failed",
} as const satisfies DoorFamily<{
  doors: "save_search";
  unreachable: {
    badFind: "the button saves the find the list itself was read with";
    noRate: "the list's own read refuses it first, and a refused list offers no saving";
    badFilterValue: "the list's own read refuses it first, and a refused list offers no saving";
    tooManyFilters: "the address holds eight filters at most";
    unknownFilter: "the list's own read refuses it first, and a refused list offers no saving";
    unknownCurrency: "the list's own read refuses it first, and a refused list offers no saving";
    unknownCategory: "the page of a category that is gone draws no list to save";
    unknownPlace: "the feed clears a place that is gone before it draws the list";
  };
}>;

export const SEARCH_ROW_REFUSALS = {
  words: {
    alertLimit: "savedSearch.alertLimit",
    nameRequired: "savedSearch.nameRequired",
    tooLong: "savedSearch.nameTooLong",
    notYours: "failure.gone",
    rateLimited: "savedSearch.rateLimited",
  },
  when: { rateLimited: "savedSearch.rateLimitedWhen" },
  generic: "savedSearch.changeFailed",
} as const satisfies DoorFamily<{
  doors: "saved_search_set" | "saved_search_opened" | "saved_search_delete";
}>;
