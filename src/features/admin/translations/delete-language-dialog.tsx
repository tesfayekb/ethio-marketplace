import { TriangleAlert } from "lucide-react";
import {
  PanelHeader,
  PanelBody,
  PanelFooter,
  PanelSubject,
} from "@/components/ui/dialog-parts-facade";
import { Field } from "@/components/forms/field";
import { FailureNotice } from "@/components/shell/failure-notice";
import type { FailureReading } from "@/components/shell/failure-reason";
import { useFormGate } from "@/components/forms/use-form-gate";
import { useState } from "react";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Input } from "@/components/ui/input";
import type { GuardFn } from "@/features/auth/mfa/use-step-up";
import { useI18n } from "@/i18n";
import type { MessageKey } from "@/i18n/types";

import {
  serverMessage,
  translationRefusalKey,
  TRANSLATION_REFUSALS,
  type LanguageRow,
} from "./translations-service";
import { useDeleteLanguage, useLanguageDeletePreview } from "./use-translations";

/**
 * U4i-4 (b) — DELETE LANGUAGE (`admin_delete_language`, step-up). INC-123.
 *
 * Destruction gets FRICTION PROPORTIONAL TO ITS BLAST RADIUS: the dialog names
 * what disappears with LIVE counts read from the server (never a client guess),
 * the action stays disabled until the operator TYPES the code, and the write
 * itself passes through StepUpGate. The base language and any published one are
 * refused by `admin_delete_language` itself — the UI's own disabling is
 * convenience only (F3).
 *
 * There is no `<Toaster />` in this app (see ai-bulk-bar), so success is an
 * inline `role="status"` line carrying the server's own per-table counts (F4).
 *
 * Bundle 11 G3d (DEC-170) — the dialog is opened by the roster row's red
 * Delete (RowActions) and is drawn only while it is open; the result line is
 * handed to the roster (`onDeleted`), because the deleted row leaves the list.
 */
/** A preview that answered without its counts: the read already decided it. */
const PREVIEW_EMPTY: FailureReading = {
  kind: "server",
  diagnostic: "answered no counts",
  until: undefined,
};

export function DeleteLanguageDialog({
  row,
  guard,
  onClose,
  onDeleted,
}: {
  row: LanguageRow;
  guard: GuardFn;
  onClose: () => void;
  onDeleted: (summary: string) => void;
}) {
  const { t } = useI18n();
  const [typed, setTyped] = useState("");
  const gate = useFormGate();
  const [errorKey, setErrorKey] = useState<MessageKey | null>(null);
  const [errorDetail, setErrorDetail] = useState<string | null>(null);

  const preview = useLanguageDeletePreview(row.code, true);
  const remove = useDeleteLanguage();

  const armed = typed.trim().toLowerCase() === row.code.toLowerCase();

  const run = () => {
    if (!gate.try() || !armed) return;
    setErrorKey(null);
    setErrorDetail(null);
    void guard(async () => {
      const counts = await remove.mutateAsync(row.code);
      onDeleted(
        t("admin.translations.delete.done")
          .replace("{code}", row.code)
          .replace("{ui}", String(counts.uiRows))
          .replace("{entity}", String(counts.entityRows))
          .replace("{revisions}", String(counts.revisions))
          .replace("{assignments}", String(counts.assignments)),
      );
      onClose();
    }).catch((failure: unknown) => {
      setErrorKey(translationRefusalKey(failure));
      setErrorDetail(serverMessage(failure));
    });
  };

  return (
    <AlertDialog
      open
      onOpenChange={(next) => {
        if (!next) onClose();
      }}
    >
      <AlertDialogContent data-testid={`lang-delete-dialog-${row.code}`} bands size="default">
        <PanelHeader tone={"danger"} icon={<TriangleAlert />}>
          <AlertDialogTitle>
            {t("admin.translations.delete.title")
              .replace("{language}", row.nameNative || row.nameEn)
              .replace("{code}", row.code)}
          </AlertDialogTitle>
          <AlertDialogDescription>{t("admin.translations.delete.body")}</AlertDialogDescription>
        </PanelHeader>
        <PanelBody>
          <PanelSubject title={row.nameNative || row.nameEn} />
          <p data-testid={`lang-delete-counts-${row.code}`} className="text-sm text-foreground">
            {preview.isPending ? (
              t("admin.translations.delete.countsLoading")
            ) : preview.isError || !preview.data ? (
              <FailureNotice
                size="line"
                testid={`lang-delete-counts-error-${row.code}`}
                {...(preview.isError ? { error: preview.error } : { reading: PREVIEW_EMPTY })}
                onRetry={() => void preview.refetch()}
                subject={t("admin.translations.delete.countsError")}
              />
            ) : (
              t("admin.translations.delete.counts")
                .replace("{ui}", String(preview.data.uiRows))
                .replace("{entity}", String(preview.data.entityRows))
                .replace("{revisions}", String(preview.data.revisions))
                .replace("{assignments}", String(preview.data.assignments))
            )}
          </p>
          <Field
            id={`lang-delete-confirm-${row.code}`}
            field="code"
            label={
              <>
                <span>
                  {t("admin.translations.delete.confirmLabel").replace("{code}", row.code)}
                </span>
              </>
            }
            required
            gate={gate}
            blank={typed.trim() === ""}
            refusal={gate.marks.find((mark) => mark.field === "code") ?? null}
            family={TRANSLATION_REFUSALS}
            layout="stack"
          >
            {(control) => (
              <Input
                {...control}
                value={typed}
                data-testid={`lang-delete-confirm-${row.code}`}
                autoComplete="off"
                spellCheck={false}
                onChange={(event) => setTyped(event.target.value)}
              />
            )}
          </Field>
          {errorKey ? (
            <p
              role="alert"
              data-testid={`lang-delete-error-${row.code}`}
              className="text-sm text-destructive"
            >
              {t(errorKey)}
              {errorDetail ? <span className="block text-xs opacity-80">{errorDetail}</span> : null}
            </p>
          ) : null}
        </PanelBody>
        <PanelFooter>
          <AlertDialogCancel>{t("admin.translations.delete.cancel")}</AlertDialogCancel>
          <AlertDialogAction
            // Bundle 11 A3 (G29, the Reject-red class) — the button that
            // confirms a destruction is drawn destructive.
            tone="destructive"
            data-testid={`lang-delete-submit-${row.code}`}
            disabled={!armed || remove.isPending}
            onClick={(event) => {
              // The dialog must stay open while step-up runs; it is closed by
              // the success path alone, so a refusal keeps its own message.
              event.preventDefault();
              run();
            }}
          >
            {remove.isPending
              ? t("admin.translations.delete.pending")
              : t("admin.translations.delete.confirm")}
          </AlertDialogAction>
        </PanelFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

export default DeleteLanguageDialog;
