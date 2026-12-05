/**
 * THE TRANSLATION TOKEN RULES (pure, no I/O) — PLACEHOLDER PROTECTION (U4g-24 / INC-115).
 *
 * The translate route's pipeline masks each text's `{placeholders}` as `⟦n⟧` markers before a model
 * sees it and restores them after; the stand-in runs the same path. Stage 2, part 3: the Google
 * Translate adapter and its html form (`<span translate="no">` around a marker) are gone, so the
 * markers travel bare.
 *
 * RESTORE IS TOTAL OR NOTHING: each marker must appear EXACTLY once in the answer. A missing or
 * duplicated marker means the model mangled the structure, so the text is returned AS THE MODEL GAVE
 * IT (markers and all) — never guessed at — and the writer's placeholder validator then flags the
 * row. Silence is never an option (law F4).
 */
const TOKEN_RE = /\{[^{}]*\}/g;
const MARKER_RE = /⟦\d+⟧/g;
const SENTINEL_RE = /⟦(\d+)⟧/g;

interface Masked {
  text: string;
  tokens: string[];
}

function maskTokens(source: string): Masked {
  const tokens: string[] = [];
  const text = source.replace(TOKEN_RE, (token) => `⟦${tokens.push(token) - 1}⟧`);
  return { text, tokens };
}

function restoreTokens(translated: string, tokens: string[]): string {
  if (tokens.length === 0) return translated;
  const seen = new Map<number, number>();
  for (const match of translated.matchAll(SENTINEL_RE)) {
    const index = Number(match[1]);
    seen.set(index, (seen.get(index) ?? 0) + 1);
  }
  const intact = tokens.every((_, index) => seen.get(index) === 1) && seen.size === tokens.length;
  // Mangled structure → hand back the model's own text; the validator flags it.
  if (!intact) return translated;
  return translated.replace(
    SENTINEL_RE,
    (whole, digits: string) => tokens[Number(digits)] ?? whole,
  );
}

function fakeTranslate(target: string, source: string): string {
  // FAKE MODE runs the SAME mask → translate → restore path as the model call, so CI proves the
  // protection itself and not just the writer.
  const { text, tokens } = maskTokens(source);
  const restored = restoreTokens(`⟪${target}⟫ ${text}`, tokens);
  // E2EBREAK still drops every placeholder (TR-13) and, since the route masks a text's placeholders
  // before the call (Stage 2, part 3), every `⟦n⟧` marker with the doubled spaces it leaves.
  return source.includes("E2EBREAK")
    ? restored.replace(TOKEN_RE, "").replace(MARKER_RE, "").replace(/\s+/g, " ").trim()
    : restored;
}

export { TOKEN_RE, fakeTranslate, maskTokens, restoreTokens };
