import { TriangleAlert } from "lucide-react";
import { useState, type ReactNode } from "react";

import { noteFailure } from "@/components/shell/failure-reason";
import { Button } from "@/components/ui/button";
import { CategoryModal } from "@/components/ui/category-modal";
import { stepUpAbortKey } from "@/features/auth/mfa/mfa-service";
import type { GuardFn } from "@/features/auth/mfa/use-step-up";
import { useI18n, type MessageKey } from "@/i18n";
import { offered } from "@/i18n/read-with-values";
import { readRefusal, refusalText, type RefusalFamily } from "@/lib/refusal";

/**
 * L5B2 (Stage 5) — THE SEARCH CONSOLE'S ONE DIALOG: a title, what the press does in plain words, the
 * fields a rule needs and one submit, behind the page's second sign-in guard. `check` is the form's
 * own judge: `false` when the form gate marked a blank, a key when an answer cannot be sent, null
 * when it can. The door decides again (F3); its refusal is read by the one reader over the dialog's
 * own family and stays here as words. Nothing closes on a failure (F4).
 */
export function SearchDialog({
  testid,
  openedBy,
  title,
  description,
  submitLabel,
  danger = false,
  family,
  values,
  guard,
  check = () => null,
  run,
  onClose,
  children,
}: {
  testid: string;
  openedBy: string;
  title: string;
  description: ReactNode;
  submitLabel: string;
  danger?: boolean;
  family: RefusalFamily;
  /** Numbers a refusal's words name (a bound). */
  values?: Record<string, string | number>;
  guard: GuardFn;
  check?: () => MessageKey | null | false;
  run: () => Promise<void>;
  onClose: () => void;
  children?: ReactNode;
}) {
  const { t, tv, language } = useI18n();
  const [problem, setProblem] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const fail = (error: unknown) => {
    const abort = stepUpAbortKey(error);
    if (abort !== undefined) {
      setProblem(abort === null ? null : t(abort));
      return;
    }
    const read = readRefusal(error, family);
    // D51 (DEC-464) — an unmapped refusal's text goes to the console, never to the words.
    // INC-1946 — every failed save past the second factor is noted once, there.
    noteFailure("[search] save failed", error);
    setProblem(read.silent ? null : refusalText(read, t, values, language));
  };

  const submit = async () => {
    setProblem(null);
    const held = check();
    if (held === false) return;
    if (held !== null) {
      setProblem(values === undefined ? t(held) : tv(held, offered(values)));
      return;
    }
    setBusy(true);
    try {
      await guard(run);
      onClose();
    } catch (error) {
      fail(error);
    } finally {
      setBusy(false);
    }
  };

  return (
    <CategoryModal
      testid={testid}
      openedBy={openedBy}
      title={title}
      description={description}
      onClose={onClose}
      size="narrow"
      {...(danger ? { tone: "danger" as const, icon: <TriangleAlert /> } : {})}
      footer={
        <>
          <Button
            type="button"
            variant="outline"
            size="touch"
            data-testid={`${testid}-cancel`}
            onClick={onClose}
          >
            {t("common.cancel")}
          </Button>
          <Button
            type="button"
            size="touch"
            variant={danger ? "destructive" : "default"}
            data-testid={`${testid}-submit`}
            disabled={busy}
            onClick={() => void submit()}
          >
            {submitLabel}
          </Button>
        </>
      }
    >
      {children}
      {problem === null ? null : (
        <p role="alert" data-testid={`${testid}-error`} className="text-sm text-destructive">
          {problem}
        </p>
      )}
    </CategoryModal>
  );
}
