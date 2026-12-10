import { FileUp } from "lucide-react";
import { useRef, useState } from "react";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { FailureNotice } from "@/components/shell/failure-notice";
import { Button } from "@/components/ui/button";
import { PanelFooter, PanelHeader } from "@/components/ui/dialog-parts-facade";
import type { GuardFn } from "@/features/auth/mfa/use-step-up";
import { useLanguageName } from "@/features/admin/language-name";
import { useI18n } from "@/i18n";
import { offered } from "@/i18n/read-with-values";
import type { MessageKey } from "@/i18n/types";
import { formatNumber } from "@/lib/format";
import { readRefusal } from "@/lib/refusal";

import { readKitFile } from "./kit-file";
import {
  importKitEntries,
  KIT_LIMITS,
  KIT_REFUSALS,
  kitRowReason,
  type KitImportEntry,
  type KitImportResult,
} from "./kit-service";
import { translationRefusalKey } from "./translations-service";

/**
 * Lane LTI (ACT-038) — THE TERM LIST'S FILE IMPORT, in the kit panel beside its other controls,
 * shown by the panel only when `mayCall` of `admin_import_translation_terms` is true. Pick a file;
 * the page reads it once and says how many entries it holds; one confirmation; one call through
 * the panel's step-up guard; then the result, every refused entry by its number with its reason.
 * The door writes and judges every entry; the page refuses before any call only a file it cannot
 * read, a file with no entry, one over the door's limit and one with a line of more than four
 * cells. Every cell is drawn as text; the file's text is dropped once the result is shown.
 */

type Read = { entries: KitImportEntry[] };
type Said =
  | { kind: "result"; result: KitImportResult }
  | { kind: "error"; text: string }
  | { kind: "failed"; failure: unknown };

export function KitImport({
  lang,
  guard,
  disabled,
  onWritten,
}: {
  lang: string;
  guard: GuardFn;
  disabled: boolean;
  onWritten: () => Promise<unknown>;
}) {
  const { t, tv, language } = useI18n();
  const languageName = useLanguageName();
  const num = (value: number) => formatNumber(value, language);
  const input = useRef<HTMLInputElement>(null);
  const inFlight = useRef(false);
  const [read, setRead] = useState<Read | null>(null);
  const [confirming, setConfirming] = useState(false);
  const [sending, setSending] = useState(false);
  const [said, setSaid] = useState<Said | null>(null);

  const onFile = async (file: File) => {
    setRead(null);
    setSaid(null);
    const answer = readKitFile(await file.text());
    if (!answer.ok) {
      setSaid({
        kind: "error",
        text:
          answer.reason === "tooManyCells"
            ? tv("admin.translations.kit.import.tooManyCells", { place: num(answer.place) })
            : answer.reason === "empty"
              ? t("admin.translations.kit.import.empty")
              : t("admin.translations.kit.import.badFile"),
      });
      return;
    }
    if (answer.entries.length > KIT_LIMITS.importRows) {
      setSaid({
        kind: "error",
        text: tv("admin.translations.kit.import.tooMany", {
          count: num(answer.entries.length),
          limit: num(KIT_LIMITS.importRows),
        }),
      });
      return;
    }
    setRead({ entries: answer.entries });
  };

  /** The words of a refusal of the whole call, or null for a failure that is no refusal. */
  const refusalText = (failure: unknown, count: number): string | null | undefined => {
    const refusal = readRefusal(failure, KIT_REFUSALS);
    if (refusal.silent) return undefined;
    if (refusal.branch !== "family" && refusal.branch !== "stepUp") return null;
    const code = refusal.key === KIT_REFUSALS.words.tooManyRows ? "tooManyRows" : null;
    if (code === "tooManyRows")
      return tv("admin.translations.kit.import.tooMany", {
        count: num(count),
        limit: num(KIT_LIMITS.importRows),
      });
    if (refusal.key === KIT_REFUSALS.words.badValue && refusal.tail === "items")
      return t("admin.translations.kit.import.badItems");
    const key: MessageKey | null = translationRefusalKey(failure, KIT_REFUSALS);
    return key === null ? undefined : t(key);
  };

  const send = async () => {
    if (read === null || inFlight.current) return;
    inFlight.current = true;
    setConfirming(false);
    setSending(true);
    setSaid(null);
    const entries = read.entries;
    try {
      const result = await guard(() => importKitEntries(lang, entries));
      setRead(null);
      setSaid({ kind: "result", result });
      await onWritten();
    } catch (failure: unknown) {
      const text = refusalText(failure, entries.length);
      if (text === null) {
        setSaid({ kind: "failed", failure });
        await onWritten().catch(() => undefined);
      } else if (text !== undefined) {
        setRead(null);
        setSaid({ kind: "error", text });
      }
    } finally {
      inFlight.current = false;
      setSending(false);
    }
  };

  const result = said?.kind === "result" ? said.result : null;
  const unlisted = result === null ? 0 : result.refusedCount - result.refused.length;

  return (
    <section className="min-w-0 space-y-2" data-testid="kit-import">
      <div className="flex flex-wrap items-center gap-2">
        <Button
          type="button"
          variant="outline"
          className="min-h-11"
          disabled={disabled || sending}
          data-testid="kit-import-open"
          onClick={() => input.current?.click()}
        >
          <FileUp aria-hidden="true" />
          {sending
            ? t("admin.translations.kit.import.sending")
            : t("admin.translations.kit.import.open")}
        </Button>
        <input
          ref={input}
          type="file"
          accept=".csv,text/csv"
          className="sr-only"
          data-testid="kit-import-input"
          aria-label={t("admin.translations.kit.import.open")}
          onChange={(event) => {
            const file = event.target.files?.[0];
            // Reset first: picking the same file again must fire again.
            event.target.value = "";
            if (file) void onFile(file);
          }}
        />
      </div>
      <p className="text-sm text-muted-foreground">{t("admin.translations.kit.import.help")}</p>
      {read !== null && !sending ? (
        <div className="flex flex-wrap items-center gap-2" data-testid="kit-import-read">
          <p role="status" className="min-w-0 text-sm">
            {tv("admin.translations.kit.import.read", { count: num(read.entries.length) })}
          </p>
          {said?.kind === "failed" ? null : (
            <>
              <Button
                type="button"
                className="min-h-11"
                disabled={disabled}
                data-testid="kit-import-start"
                onClick={() => setConfirming(true)}
              >
                {t("admin.translations.kit.import.confirm")}
              </Button>
              <Button
                type="button"
                variant="outline"
                className="min-h-11"
                data-testid="kit-import-cancel"
                onClick={() => setRead(null)}
              >
                {t("admin.translations.kit.import.cancel")}
              </Button>
            </>
          )}
        </div>
      ) : null}
      {said?.kind === "error" ? (
        <p role="alert" className="text-sm text-destructive" data-testid="kit-import-error">
          {said.text}
        </p>
      ) : null}
      {said?.kind === "failed" ? (
        <div className="space-y-2">
          <FailureNotice
            testid="kit-import-failed"
            size="line"
            subject={t("admin.translations.kit.import.failed")}
            error={said.failure}
          />
          {read !== null && !sending ? (
            <Button
              type="button"
              variant="outline"
              className="min-h-11"
              disabled={disabled}
              data-testid="kit-import-retry"
              onClick={() => setConfirming(true)}
            >
              {t("admin.translations.kit.import.retry")}
            </Button>
          ) : null}
        </div>
      ) : null}
      {result === null ? null : (
        <div className="min-w-0 space-y-1 text-sm" data-testid="kit-import-result">
          <p role="status">
            {tv("admin.translations.kit.import.result", {
              added: num(result.added),
              changed: num(result.changed),
              unchanged: num(result.unchanged),
            })}
          </p>
          {result.refusedCount === 0 ? null : (
            <>
              <p className="font-medium" data-testid="kit-import-refused">
                {tv("admin.translations.kit.import.refused", { count: num(result.refusedCount) })}
              </p>
              <p className="text-muted-foreground">
                {t("admin.translations.kit.import.placeNote")}
              </p>
              <ul className="min-w-0 space-y-1 ps-4">
                {result.refused.map((row) => {
                  const reason = kitRowReason(row.code, row.detail);
                  const limit = reason.limit;
                  return (
                    <li
                      key={row.place}
                      className="min-w-0 break-words"
                      data-testid="kit-import-row"
                      data-place={row.place}
                      data-code={row.code}
                    >
                      {tv("admin.translations.kit.import.row", {
                        place: num(row.place),
                        reason: tv(
                          reason.key,
                          offered(limit === undefined ? {} : { limit: num(limit) }),
                        ),
                      })}
                    </li>
                  );
                })}
              </ul>
              {unlisted > 0 ? (
                <p data-testid="kit-import-more">
                  {tv("admin.translations.kit.import.more", { count: num(unlisted) })}
                </p>
              ) : null}
            </>
          )}
        </div>
      )}
      <AlertDialog
        open={confirming}
        onOpenChange={(open) => (open ? undefined : setConfirming(false))}
      >
        <AlertDialogContent data-testid="kit-import-confirm" bands size="narrow">
          <PanelHeader tone="confirm" icon={<FileUp />}>
            <AlertDialogTitle>
              {tv("admin.translations.kit.import.confirmTitle", { language: languageName(lang) })}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {tv("admin.translations.kit.import.confirmBody", {
                count: num(read?.entries.length ?? 0),
              })}
            </AlertDialogDescription>
          </PanelHeader>
          <PanelFooter>
            <AlertDialogCancel data-testid="kit-import-confirm-cancel">
              {t("admin.translations.kit.import.cancel")}
            </AlertDialogCancel>
            <AlertDialogAction data-testid="kit-import-confirm-action" onClick={() => void send()}>
              {t("admin.translations.kit.import.confirm")}
            </AlertDialogAction>
          </PanelFooter>
        </AlertDialogContent>
      </AlertDialog>
    </section>
  );
}
