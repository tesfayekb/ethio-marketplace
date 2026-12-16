import { CARD_SURFACE } from "@/components/layout/surface";
import { useI18n } from "@/i18n";
import { cn } from "@/lib/utils";

/**
 * INC-1606 — "What this page is for" on the two pages that test the AI (Models and languages, Quality): one block,
 * one place, so the two pages never say it differently. No AI is trained there; what a test set and a run are; what
 * sealed means; a language is proven before its market's automatic decisions.
 */
export function AboutTesting({ testid }: { testid: string }) {
  const { t } = useI18n();
  return (
    <section
      data-testid={testid}
      aria-labelledby={`${testid}-title`}
      className={cn(CARD_SURFACE, "min-w-0 space-y-2 p-4 text-sm")}
    >
      <h2 id={`${testid}-title`} className="font-semibold text-foreground">
        {t("admin.safety.about.title")}
      </h2>
      <ul className="list-disc space-y-1 ps-5 text-muted-foreground">
        <li>{t("admin.safety.about.noTraining")}</li>
        <li>{t("admin.safety.about.testSet")}</li>
        <li>{t("admin.safety.about.sealedBoth")}</li>
      </ul>
    </section>
  );
}
