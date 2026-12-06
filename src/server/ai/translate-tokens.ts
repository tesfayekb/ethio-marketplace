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

/**
 * A TEXT MASKED BY ANOTHER TEXT'S TABLE (Stage 2, part 4, DEC-582). `tokens` is the table `maskTokens`
 * made of an English text. Each table entry n takes the marker n at the first occurrence of its
 * placeholder in `text` that no earlier entry has taken; everything else is left as written, and a
 * placeholder the table does not hold stays as it is. A translation with no code holds exactly its
 * English text's placeholders, so each becomes the marker its English text gave it: a marker then
 * means ONE placeholder in the English text, the translation, the text that came back and the
 * comparison.
 */
function maskByTable(text: string, tokens: readonly string[]): string {
  const taken: { start: number; end: number; n: number }[] = [];
  tokens.forEach((token, n) => {
    if (token === "") return;
    let from = 0;
    for (;;) {
      const start = text.indexOf(token, from);
      if (start < 0) return;
      if (taken.some((span) => span.start === start)) {
        from = start + 1;
        continue;
      }
      taken.push({ start, end: start + token.length, n });
      return;
    }
  });
  taken.sort((a, b) => a.start - b.start);
  let out = "";
  let at = 0;
  for (const span of taken) {
    out += `${text.slice(at, span.start)}⟦${span.n}⟧`;
    at = span.end;
  }
  return out + text.slice(at);
}

/** The stand-in translator's leading mark (`⟪code⟫ `) taken off: a stand-in round trip answers its English. */
function stripFakeMark(text: string): string {
  return text.replace(/^⟪[^⟫]*⟫ /, "");
}

export { TOKEN_RE, fakeTranslate, maskByTable, maskTokens, restoreTokens, stripFakeMark };
