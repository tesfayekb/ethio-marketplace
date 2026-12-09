import { useCallback, useEffect, useRef, useState } from "react";

import type { GuardFn } from "@/features/auth/mfa/use-step-up";

import { callLanguageTest, type TestCall, type TestStep } from "./language-ai-service";

/**
 * Lane LTR-3 — THE TEST'S LOOP: one call at a time for the whole page; after each answer the
 * progress is shown; it ends when the state is not running and then `onEnded` reads the list again.
 * A refused or failed call keeps the run (Continue). Leaving the page aborts the call in flight and
 * says nothing.
 */
export type LanguageTestRun = {
  lang: string;
  run: string | null;
  /** The last answered step, or null before the first answer. */
  step: TestStep | null;
  calling: boolean;
  /** The last call's failure, as it was thrown or answered; null while none. */
  failure: unknown;
};

export function useLanguageTest(options: { guard: GuardFn; onEnded: () => void }) {
  const [current, setCurrent] = useState<LanguageTestRun | null>(null);
  const busy = useRef(false);
  const controller = useRef<AbortController | null>(null);
  const live = useRef(true);
  const { guard, onEnded } = options;

  useEffect(() => {
    live.current = true;
    return () => {
      live.current = false;
      controller.current?.abort();
    };
  }, []);

  const go = useCallback(
    async (lang: string, first: string | null) => {
      if (busy.current) return;
      busy.current = true;
      const abort = new AbortController();
      controller.current = abort;
      let run = first;
      setCurrent({ lang, run, step: null, calling: true, failure: null });
      try {
        for (;;) {
          const sent = run;
          let answer: TestCall | { kind: "thrown"; failure: unknown };
          try {
            answer = await guard(() => callLanguageTest({ lang, run: sent, signal: abort.signal }));
          } catch (failure) {
            // A step-up the person cancelled, or a guard's own failure: said at the row, run kept.
            answer = { kind: "thrown", failure };
          }
          if (!live.current || answer.kind === "left") return;
          if (answer.kind === "thrown") {
            const failure = answer.failure;
            setCurrent((was) => ({
              lang,
              run: sent,
              step: was?.lang === lang ? was.step : null,
              calling: false,
              failure: failure ?? null,
            }));
            return;
          }
          if (answer.kind === "failed") {
            const kept = answer.run;
            const failure = answer.failure;
            setCurrent((was) => ({
              lang,
              run: kept,
              step: was?.lang === lang ? was.step : null,
              calling: false,
              failure,
            }));
            return;
          }
          const step = answer.step;
          run = step.run;
          setCurrent({ lang, run, step, calling: step.state === "running", failure: null });
          if (step.state !== "running") {
            onEnded();
            return;
          }
        }
      } finally {
        busy.current = false;
      }
    },
    [guard, onEnded],
  );

  const start = useCallback((lang: string) => void go(lang, null), [go]);
  const resume = useCallback((lang: string, run: string) => void go(lang, run), [go]);

  return { current, start, resume };
}
