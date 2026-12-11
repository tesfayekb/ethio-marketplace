/**
 * The server's language gate and the last good list it keeps (INC-1576).
 *
 * The root's server function reads the published languages on every document with a short deadline. One slow
 * answer of a loaded backend used to leave the document with the base language only. The last good list is kept
 * for `GATE_MEMORY_MS` and answers a read that fails or times out, with one quiet line; with nothing kept, the
 * `[ssr-error]` lines stay as they were. Pure: the caller passes the read and the logger in, so nothing under
 * `src/server/` is imported here.
 */
export type GateLanguage = { code: string; rtl: boolean };

export const GATE_MEMORY_MS = 5 * 60 * 1000;

type Kept = { rows: GateLanguage[]; at: number };
let kept: Kept | null = null;

/** Keeps a good read's rows with the time they were read. */
export function keepGateList(rows: GateLanguage[], now: number): void {
  kept = { rows, at: now };
}

/** The kept rows while they are within their life, else null. */
export function gateFallback(now: number): { rows: GateLanguage[]; ageMs: number } | null {
  if (kept === null) return null;
  const ageMs = now - kept.at;
  if (ageMs < 0 || ageMs > GATE_MEMORY_MS) return null;
  return { rows: kept.rows, ageMs };
}

/** Tests only: forget the kept list. */
export function forgetGateList(): void {
  kept = null;
}

export type GateDeps = {
  /** One read of the languages table; rejects on a transport failure or the deadline. */
  read: () => Promise<Response>;
  log: { error: (...args: unknown[]) => void; warn: (...args: unknown[]) => void };
  describe: (error: unknown) => string;
  now?: () => number;
};

/**
 * Reads the gate. A good read is kept and returned. A failed or timed-out read returns the kept list with one
 * `log.warn`, or an empty list with the `[ssr-error]` line it always logged.
 */
export async function readLanguageGate(deps: GateDeps): Promise<GateLanguage[]> {
  const now = deps.now ?? Date.now;
  let failure: string;
  let lines: unknown[];
  try {
    const response = await deps.read();
    if (response.ok) {
      const rows = (await response.json()) as unknown;
      if (Array.isArray(rows)) {
        keepGateList(rows as GateLanguage[], now());
        return rows as GateLanguage[];
      }
      return [];
    }
    failure = String(response.status);
    lines = ["[ssr-error] /__root gate fetch failed", response.status];
  } catch (error) {
    failure = deps.describe(error);
    lines = ["[ssr-error] /__root gate fetch threw", failure];
  }
  const fallback = gateFallback(now());
  if (fallback !== null) {
    deps.log.warn(
      `[ssr-gate] answered from the list kept ${Math.round(fallback.ageMs / 1000)}s ago:`,
      failure,
    );
    return fallback.rows;
  }
  deps.log.error(...lines);
  return [];
}
