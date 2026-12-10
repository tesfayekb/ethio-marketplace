import { useQueryClient } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { useState } from "react";

import { stepUpAbortKey } from "@/features/auth/mfa/mfa-service";
import type { GuardFn } from "@/features/auth/mfa/use-step-up";
import { useI18n } from "@/i18n";
import { offered } from "@/i18n/read-with-values";
import { formatCountryName } from "@/lib/reader-locale";
import { refreshAfterWrite } from "@/lib/refresh-after-write";
import { useLanguageName } from "@/features/admin/language-name";

import { SafetyConfirm } from "./safety-confirm";
import {
  SAFETY_TESTS_KEY,
  TEST_SET_LIMITS,
  sealScreeningTestSet,
  startScreeningTest,
  testSetRefusalOf,
  type TestSetTarget,
} from "./safety-service";
import { TEST_SET_ACT_WORDS, TEST_SET_KIND_WORDS } from "./test-set-words";

export type TestSetAct = Readonly<{ verb: "seal" | "run"; target: TestSetTarget }>;

/** Codes after which the list is read again: the set's state moved under the page. */
const REREAD = new Set(["unknownMarket", "badValue", "runOpen", "noDraft", "noActiveSet"]);

/**
 * Lane LQ — SEAL A DRAFT, OR ASK FOR A RUN of the active set: the area's reason-and-confirm piece,
 * the page's second-factor guard, and each refusal in words with a next step that works (the
 * Dials page for an unsealed pass mark; the AI page, when the viewer may open it, for a feature
 * switched off). A cancelled second factor sends and says nothing (`stepUpAbortKey`).
 */
export function TestSetActDialog({
  act,
  guard,
  mayOpenAi,
  onCancel,
  onDone,
}: {
  act: TestSetAct | null;
  guard: GuardFn;
  mayOpenAi: boolean;
  onCancel: () => void;
  onDone: (notice: string) => void;
}) {
  const { t, tv, language } = useI18n();
  const nameOf = useLanguageName();
  const queryClient = useQueryClient();
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  const [code, setCode] = useState<string | null>(null);

  const close = () => {
    setProblem(null);
    setCode(null);
    onCancel();
  };

  const confirm = async (reason: string) => {
    if (act === null) return;
    setBusy(true);
    setProblem(null);
    setCode(null);
    try {
      const input = { ...act.target, reason };
      await guard(() =>
        act.verb === "seal" ? sealScreeningTestSet(input) : startScreeningTest(input),
      );
      await refreshAfterWrite(queryClient, { queryKey: SAFETY_TESTS_KEY });
      onDone(
        t(
          act.verb === "seal" ? "admin.safety.languages.sealed" : "admin.safety.languages.runAsked",
        ),
      );
    } catch (error) {
      const abort = stepUpAbortKey(error);
      if (abort === null) return;
      if (abort !== undefined) {
        setProblem(t(abort));
        return;
      }
      const refusal = testSetRefusalOf(error, act.target.kind);
      if (REREAD.has(refusal.code))
        await refreshAfterWrite(queryClient, { queryKey: SAFETY_TESTS_KEY });
      setCode(refusal.code);
      setProblem(tv(refusal.key, offered({ max: TEST_SET_LIMITS.draftItems })));
    } finally {
      setBusy(false);
    }
  };

  if (act === null) return null;
  const { target } = act;
  const testid = `safety-languages-${act.verb}`;
  const where = `${nameOf(target.language)} · ${formatCountryName(target.country, language)} · ${t(TEST_SET_KIND_WORDS[target.kind])}`;
  return (
    <SafetyConfirm
      testid={testid}
      open
      title={t(
        act.verb === "seal"
          ? "admin.safety.languages.sealTitle"
          : "admin.safety.languages.runTitle",
      )}
      body={
        <>
          <span className="block font-medium text-foreground" data-testid={`${testid}-target`}>
            {where}
          </span>
          <span className="block">
            {t(
              act.verb === "seal"
                ? "admin.safety.languages.sealBody"
                : "admin.safety.languages.runBody",
            )}
          </span>
        </>
      }
      action={t(TEST_SET_ACT_WORDS[act.verb][target.kind])}
      busy={busy}
      refusal={problem}
      onCancel={close}
      onConfirm={(reason) => void confirm(reason)}
    >
      {code === "passMarkUnsealed" ? (
        <Link
          to="/admin/safety/dials"
          data-testid={`${testid}-dials`}
          className="inline-flex min-h-11 items-center text-sm font-medium text-primary underline"
        >
          {t("admin.safety.tests.dialsLink")}
        </Link>
      ) : null}
      {code === "featureOff" && mayOpenAi ? (
        <Link
          to="/admin/ai"
          data-testid={`${testid}-ai`}
          className="inline-flex min-h-11 items-center text-sm font-medium text-primary underline"
        >
          {t("admin.safety.tests.aiLink")}
        </Link>
      ) : null}
    </SafetyConfirm>
  );
}

export default TestSetActDialog;
