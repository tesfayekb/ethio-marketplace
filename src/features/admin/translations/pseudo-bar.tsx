import { TriangleAlert } from "lucide-react";
import { PanelHeader, PanelBody, PanelFooter } from "@/components/ui/dialog-parts-facade";
import { useState } from "react";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import type { GuardFn } from "@/features/auth/mfa/use-step-up";
import { useI18n } from "@/i18n";
import type { MessageKey } from "@/i18n/types";

import { PSEUDO_LANG, pseudoize } from "./pseudo";
import { serverMessage, translationRefusalKey, type LanguageRow } from "./translations-service";
import { usePseudoGenerate } from "./use-translations";

/** INC-1137 — a run names at most this many of the keys it could not write. */
const NAMED_FAILURES = 20;

/**
 * U4i ⑦ — PSEUDO-LOCALIZATION (drawn only for a viewer who may call every door it calls).
 *
 * Turns the whole EN catalog into bracketed, accented, +40% text in the
 * reserved `zxa` language so an operator can see truncation, clipping and
 * missing `t()` calls at 360px without waiting for a real translation.
 *
 * NEVER PUBLISHABLE: `admin_set_language_flags` refuses `enabled_public` for
 * `zxa` by rule (migration 20260901234603). The server is the authority; this
 * button only creates the row admin-only and fills it.
 *
 * Rows are written through `admin_machine_translation` — the same writer the AI
 * route uses — so pseudo text is `machine`, unapproved, placeholder-validated
 * and revertible through History like any other machine row.
 */
export function PseudoBar({
  guard,
  roster,
}: {
  guard: GuardFn;
  /** INC-1137 — the languages roster (absent until it is read); the generator reads its one
      base language's keys. */
  roster: readonly LanguageRow[] | undefined;
}) {
  const { t } = useI18n();
  const generate = usePseudoGenerate();
  const [progress, setProgress] = useState<{ done: number; total: number } | null>(null);
  const [summary, setSummary] = useState<string | null>(null);
  const [failedKeys, setFailedKeys] = useState<string[]>([]);
  const [errorKey, setErrorKey] = useState<MessageKey | null>(null);
  const [errorDetail, setErrorDetail] = useState<string | null>(null);
  const [confirming, setConfirming] = useState(false);

  const run = () => {
    setConfirming(false);
    if (roster === undefined) return;
    setSummary(null);
    setFailedKeys([]);
    setErrorKey(null);
    setErrorDetail(null);
    setProgress({ done: 0, total: 0 });
    void guard(async () => {
      const result = await generate.mutateAsync({
        roster,
        transform: pseudoize,
        onProgress: (done, total) => setProgress({ done, total }),
      });
      setSummary(
        t("admin.translations.pseudo.summary")
          .replace("{written}", String(result.written))
          .replace("{failed}", String(result.failed)),
      );
      setFailedKeys(result.failedKeys.slice(0, NAMED_FAILURES));
    })
      .catch((failure: unknown) => {
        setErrorKey(translationRefusalKey(failure));
        setErrorDetail(serverMessage(failure));
      })
      .finally(() => setProgress(null));
  };

  return (
    <div
      data-testid="strings-pseudo"
      className="flex min-w-0 flex-col gap-2 rounded-md border border-border p-3"
    >
      <p className="text-sm font-medium text-foreground">{t("admin.translations.pseudo.title")}</p>
      <p className="text-xs text-muted-foreground">
        {t("admin.translations.pseudo.note").replace("{code}", PSEUDO_LANG)}
      </p>
      <div className="flex min-w-0 flex-wrap gap-2">
        <Button
          type="button"
          variant="outline"
          className="min-h-11"
          data-testid="pseudo-generate"
          disabled={generate.isPending || roster === undefined}
          onClick={() => setConfirming(true)}
        >
          {generate.isPending
            ? t("admin.translations.pseudo.pending")
            : t("admin.translations.pseudo.run")}
        </Button>
      </div>

      {/* U4i-3 (e): a catalog-wide machine write confirms first, naming zxa. */}
      <AlertDialog open={confirming} onOpenChange={setConfirming}>
        <AlertDialogContent data-testid="pseudo-generate-confirm" bands size="narrow">
          <PanelHeader tone={"confirm"} icon={<TriangleAlert />}>
            <AlertDialogTitle>
              {t("admin.translations.pseudo.confirmTitle").replace("{code}", PSEUDO_LANG)}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {t("admin.translations.pseudo.confirmBody").replaceAll("{code}", PSEUDO_LANG)}
            </AlertDialogDescription>
          </PanelHeader>
          <PanelBody>{null}</PanelBody>
          <PanelFooter>
            <AlertDialogCancel>{t("admin.translations.pseudo.confirmCancel")}</AlertDialogCancel>
            <AlertDialogAction data-testid="pseudo-generate-confirm-action" onClick={run}>
              {t("admin.translations.pseudo.confirmAction")}
            </AlertDialogAction>
          </PanelFooter>
        </AlertDialogContent>
      </AlertDialog>

      {progress && progress.total > 0 ? (
        <p role="status" data-testid="strings-pseudo-progress" className="text-xs text-foreground">
          {t("admin.translations.pseudo.progress")
            .replace("{done}", String(progress.done))
            .replace("{total}", String(progress.total))}
        </p>
      ) : null}
      {summary ? (
        <p role="status" data-testid="strings-pseudo-summary" className="text-sm text-foreground">
          {summary}
        </p>
      ) : null}
      {failedKeys.length > 0 ? (
        <p data-testid="strings-pseudo-failed" className="text-xs text-destructive">
          {t("admin.translations.ai.failedList").replace("{keys}", failedKeys.join(", "))}
        </p>
      ) : null}
      {errorKey ? (
        <p role="alert" data-testid="strings-pseudo-error" className="text-sm text-destructive">
          {t(errorKey)}
          {errorDetail ? <span className="block text-xs opacity-80">{errorDetail}</span> : null}
        </p>
      ) : null}
    </div>
  );
}

export default PseudoBar;
