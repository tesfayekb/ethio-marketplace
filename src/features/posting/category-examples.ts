import { useCallback, useEffect, useState } from "react";

import { routeFailure, callRoute } from "@/lib/route-client";

/**
 * THE LINE OF EXAMPLES UNDER A CATEGORY'S NAME (lane LWM): two to four answers of the category's
 * leading question, as the market in hand offers them (`GET /api/categories/examples`). One read for
 * the category step; a category without a line shows its name alone.
 */
export interface ExampleLabel {
  labelEn: string;
  labelAm: string | null;
}
export type ExampleLines = Readonly<Record<string, readonly ExampleLabel[]>>;

const NONE: ExampleLines = {};

function shapeLines(raw: unknown): ExampleLines | null {
  if (raw === null || typeof raw !== "object" || Array.isArray(raw)) return null;
  const out: Record<string, ExampleLabel[]> = {};
  for (const [id, entries] of Object.entries(raw as Record<string, unknown>)) {
    if (!Array.isArray(entries)) return null;
    const labels = entries.flatMap((entry: unknown): ExampleLabel[] => {
      const row = entry as { label_en?: unknown; label_am?: unknown } | null;
      return typeof row?.label_en === "string" && row.label_en !== ""
        ? [
            {
              labelEn: row.label_en,
              labelAm: typeof row.label_am === "string" ? row.label_am : null,
            },
          ]
        : [];
    });
    if (labels.length > 0) out[id] = labels;
  }
  return out;
}

export async function readCategoryExamples(market: string | null): Promise<ExampleLines> {
  const answer = await callRoute(
    `/api/categories/examples${market === null ? "" : `?market=${market}`}`,
    { auth: "none" },
  );
  if (answer.kind !== "answered" || !answer.ok) throw await routeFailure(answer);
  const lines = shapeLines((answer.payload ?? {})["lines"]);
  if (lines === null) throw await routeFailure(answer);
  return lines;
}

/** The lines for one market (null: every market's); `undefined` waits for the form to know its market. */
export function useCategoryExamples(market: string | null | undefined): {
  lines: ExampleLines;
  /** What failed, for the failure notice; null otherwise. */
  failure: unknown;
  retry: () => void;
} {
  const [held, setHeld] = useState<{ market: string | null; lines: ExampleLines } | null>(null);
  const [failure, setFailure] = useState<unknown>(null);
  const [attempt, setAttempt] = useState(0);
  const retry = useCallback(() => setAttempt((n) => n + 1), []);
  useEffect(() => {
    if (market === undefined) return;
    let cancelled = false;
    setFailure(null);
    readCategoryExamples(market).then(
      (lines) => {
        if (!cancelled) setHeld({ market, lines });
      },
      (reason: unknown) => {
        console.error("[category-examples] read failed", market ?? "every market");
        if (!cancelled) setFailure(reason);
      },
    );
    return () => {
      cancelled = true;
    };
  }, [market, attempt]);
  return { lines: held !== null && held.market === market ? held.lines : NONE, failure, retry };
}
