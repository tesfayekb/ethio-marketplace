export const SMOKE_LINES: number;
export const WRANGLER_ERRORS: number;
export const WRANGLER_TAIL: number;
export const LINE_CHARS: number;
export function smokeSection(text: string | null): string[];
export function wranglerSection(name: string, text: string): string[];
export function parityEvidence(
  smoke: string | null,
  wrangler: readonly { name: string; text: string }[],
): string[];
