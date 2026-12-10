import { TriangleAlert } from "lucide-react";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { PanelBody, PanelFooter, PanelHeader } from "@/components/ui/dialog-parts-facade";
import { useI18n } from "@/i18n";

import type { LanguageRow } from "./translations-service";

/**
 * Lane LTR-3 — the test's confirmation: what a test does and, when one of the language runs,
 * that starting abandons it.
 */
export function LanguageAiConfirm({
  row,
  onClose,
  onConfirm,
}: {
  row: LanguageRow | null;
  onClose: () => void;
  onConfirm: (row: LanguageRow) => void;
}) {
  const { t, tv } = useI18n();
  const running = row?.aiTest?.state === "running";
  return (
    <AlertDialog open={row !== null} onOpenChange={(open) => (open ? undefined : onClose())}>
      <AlertDialogContent data-testid="lang-ai-test-confirm" bands size="narrow">
        <PanelHeader tone="confirm" icon={<TriangleAlert />}>
          <AlertDialogTitle>
            {tv("admin.translations.aiTest.confirmTitle", { language: row?.nameNative ?? "" })}
          </AlertDialogTitle>
          <AlertDialogDescription>
            {t("admin.translations.aiTest.confirmBody")}
          </AlertDialogDescription>
        </PanelHeader>
        <PanelBody>
          {running ? (
            <p data-testid="lang-ai-test-confirm-running" className="text-sm">
              {t("admin.translations.aiTest.confirmRunning")}
            </p>
          ) : null}
        </PanelBody>
        <PanelFooter>
          <AlertDialogCancel>{t("admin.translations.aiTest.confirmCancel")}</AlertDialogCancel>
          <AlertDialogAction
            data-testid="lang-ai-test-confirm-action"
            onClick={() => (row === null ? undefined : onConfirm(row))}
          >
            {t("admin.translations.aiTest.start")}
          </AlertDialogAction>
        </PanelFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
