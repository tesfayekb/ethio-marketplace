/**
 * Lane LWORDS (INC-1630) — the reader door's answer in its own shape, BUILT BY SCRIPT from the
 * field list of `admin_screening_words` as written (supabase/migrations/20261208140300_a2f8c5d1-7b94-4e36-8d0a-6c1e3f9b5a47.sql:44:
 * id, word, country, active, retired_at, created_at; country null for every market). No live answer exists to capture: the list is
 * empty on the live site. The words are plain scratch words, not real ones.
 */
export const WORDS_ANSWER = [
  {
    id: "00000000-0000-4000-8000-0000000000a1",
    word: "scratchword",
    country: null,
    active: true,
    retired_at: null,
    created_at: "2026-12-01T10:00:00+00:00",
  },
  {
    id: "00000000-0000-4000-8000-0000000000a2",
    word: "scratch two",
    country: "ZZ",
    active: false,
    retired_at: "2026-12-05T09:30:00+00:00",
    created_at: "2026-12-02T08:00:00+00:00",
  },
];
