/** L5B2 — the two readers' answers in the doors' own shape, for this folder's tests. No real language or letter pair is named. */
export const RULES_ANSWER = {
  version: 3,
  waiting: 12,
  folds: [
    { from: "ა", to: "ბ", script: "georgian", note: "they sound alike" },
    { from: "ä", to: "a", script: "latin", note: null },
  ],
  names: [
    { id: "00000000-0000-4000-8000-0000000000a1", term: "lift", other: "elevator" },
    { id: "00000000-0000-4000-8000-0000000000a2", term: "torch", other: "flashlight" },
  ],
  numbers: [
    {
      key: "fuzzy_min",
      value: 0.45,
      note: "the least likeness a spelling candidate has",
      least: 0.3,
      most: 1,
      whole: false,
    },
    {
      key: "fuzzy_candidates",
      value: 3,
      note: "the candidates kept for one word",
      least: 1,
      most: 10,
      whole: true,
    },
    {
      key: "e2e_new_number",
      value: 7,
      note: "a number this build has no words for",
      least: 1,
      most: 9,
      whole: true,
    },
  ],
};

export const LANGUAGES_ANSWER = {
  ads: 40,
  languages: [
    {
      code: "xa",
      nameEn: "First",
      nameNative: "Primus",
      public: true,
      mayPrepare: true,
      held: 25,
      ready: 20,
      waiting: 5,
    },
    {
      code: "xb",
      nameEn: "Second",
      nameNative: null,
      public: false,
      mayPrepare: false,
      held: 0,
      ready: 0,
      waiting: 0,
    },
  ],
};
