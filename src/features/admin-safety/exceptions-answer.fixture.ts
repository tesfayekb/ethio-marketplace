/** Door-shaped scratch answers; evidence and sentences remain plain data. */
export const EVIDENCE = "<b>plain evidence</b>";
export const SENTENCE = "<i>Please review</i>";

export const HELD = {
  listing_id: "held-ad",
  title: "Held listing",
  country: "ZZ",
  held_at: "2026-12-06T00:00:00Z",
  severe: true,
  codes: [
    { code: "child_safety", box: "title", evidence: EVIDENCE },
    { code: "unknown_code", box: null, evidence: null },
  ],
};
export const APPEAL = {
  appeal_id: "person-appeal",
  listing_id: "appeal-ad",
  title: "Appealed listing",
  country: "ZZ",
  level: 1,
  asked_at: "2026-12-06T01:00:00Z",
  sentence: SENTENCE,
  codes: [],
};
