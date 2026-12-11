import { Button } from "@/components/ui/button";
import { useI18n } from "@/i18n";

/**
 * Stage 2 C2 (screen law 10) — the line under a translated ad's title: it says the words were
 * translated automatically and keeps the original one tap away. Plain text only: the translation is
 * drawn by the page as text, never as markup.
 */
export function AdTranslationNote({
  showingOriginal,
  onToggle,
}: {
  showingOriginal: boolean;
  onToggle: () => void;
}) {
  const { t } = useI18n();
  return (
    <p
      className="flex flex-wrap items-center gap-x-2 text-sm text-muted-foreground"
      data-testid="ad-translation-note"
    >
      <span>{t("adPage.translation.auto")}</span>
      <span aria-hidden="true">·</span>
      <Button
        variant="link"
        size="touch"
        className="px-0 text-muted-foreground underline"
        data-testid="ad-translation-toggle"
        aria-pressed={showingOriginal}
        onClick={onToggle}
      >
        {t(
          showingOriginal ? "adPage.translation.seeTranslation" : "adPage.translation.seeOriginal",
        )}
      </Button>
    </p>
  );
}
