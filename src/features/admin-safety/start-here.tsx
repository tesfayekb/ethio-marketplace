import { Link } from "@tanstack/react-router";
import { useState } from "react";

import { CARD_SURFACE } from "@/components/layout/surface";
import { NAV_ALERT_FAILED_LABEL } from "@/components/shell/admin-nav-layer";
import { Button } from "@/components/ui/button";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { useMayCall } from "@/features/permissions/use-may-call";
import { useI18n, type MessageKey } from "@/i18n";

import { languageRowsOf, useScreeningTests, type SafetyOverview } from "./safety-service";

type StepState = "done" | "notDone" | "checking" | "failed";

type Step = Readonly<{
  id: "languages" | "pass-marks" | "market";
  words: MessageKey;
  state: StepState;
  to: "/admin/safety/languages" | "/admin/safety/dials" | "/admin/safety-stop";
  linkWords: MessageKey;
  mayLink: boolean;
}>;

const STATE_WORDS: Readonly<Record<StepState, MessageKey>> = {
  done: "admin.safety.start.done",
  notDone: "admin.safety.start.notDone",
  checking: "admin.safety.start.checking",
  failed: NAV_ALERT_FAILED_LABEL,
};

/** INC-1604 — the Overview's first three steps, each read from an existing read (DEC-464). */
export function StartHere({ overview }: { overview: SafetyOverview }) {
  const { t } = useI18n();
  const { mayCall } = useMayCall();
  const mayTests = mayCall({ door: "admin_screening_tests" });
  const tests = useScreeningTests(mayTests);
  const [open, setOpen] = useState(false);
  const languages: StepState = !mayTests
    ? "failed"
    : tests.isLoading
      ? "checking"
      : tests.error || tests.data === undefined
        ? "failed"
        : (() => {
            const rows = languageRowsOf(tests.data);
            return rows.length > 0 && rows.every((row) => row.test?.proven === true)
              ? "done"
              : "notDone";
          })();
  const steps: readonly Step[] = [
    {
      id: "languages",
      words: "admin.safety.start.languages",
      state: languages,
      to: "/admin/safety/languages",
      linkWords: "admin.safety.tabs.languages",
      mayLink: mayTests,
    },
    {
      id: "pass-marks",
      words: "admin.safety.start.passMarks",
      state: overview.passMarksSet ? "done" : "notDone",
      to: "/admin/safety/dials",
      linkWords: "admin.safety.tabs.dials",
      mayLink: mayCall({ door: "admin_screening_dials" }),
    },
    {
      id: "market",
      words: "admin.safety.start.market",
      state: overview.markets.some((market) => market.on) ? "done" : "notDone",
      to: "/admin/safety-stop",
      linkWords: "admin.safety.tabs.stop",
      mayLink: mayCall({ door: "admin_stop_screening" }),
    },
  ];
  const list = (
    <ol className="min-w-0 space-y-2">
      {steps.map((step, index) => (
        <li
          key={step.id}
          data-testid={`safety-overview-start-${step.id}`}
          data-done={step.state === "done" ? "1" : "0"}
          className="grid min-w-0 grid-cols-[auto_minmax(0,1fr)] gap-x-3 text-sm"
        >
          <span aria-hidden="true" className="font-semibold text-muted-foreground">
            {index + 1}
          </span>
          <div className="min-w-0 space-y-1">
            <p className="break-words font-medium text-foreground">{t(step.words)}</p>
            <p className="text-muted-foreground">{t(STATE_WORDS[step.state])}</p>
            {step.mayLink ? (
              <Link
                to={step.to}
                data-testid={`safety-overview-start-${step.id}-link`}
                className="inline-flex min-h-11 items-center text-primary underline"
              >
                {t(step.linkWords)}
              </Link>
            ) : null}
          </div>
        </li>
      ))}
    </ol>
  );
  const allDone = steps.every((step) => step.state === "done");
  return (
    <section
      data-testid="safety-overview-start"
      className={`${CARD_SURFACE} min-w-0 space-y-3 p-4`}
    >
      <h2 className="text-base font-semibold">{t("admin.safety.start.title")}</h2>
      {allDone ? (
        <Collapsible open={open} onOpenChange={setOpen} className="min-w-0 space-y-3">
          <div className="flex min-w-0 flex-wrap items-center gap-2">
            <p data-testid="safety-overview-start-done" className="min-w-0 text-sm">
              {t("admin.safety.start.allDone")}
            </p>
            <CollapsibleTrigger asChild>
              <Button
                type="button"
                variant="ghost"
                size="touch"
                data-testid="safety-overview-start-toggle"
              >
                {t(open ? "admin.safety.start.hide" : "admin.safety.start.show")}
              </Button>
            </CollapsibleTrigger>
          </div>
          <CollapsibleContent>{list}</CollapsibleContent>
        </Collapsible>
      ) : (
        list
      )}
    </section>
  );
}

export default StartHere;
