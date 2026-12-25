import { useI18n } from "@/i18n";

/**
 * lovable-lx2 part 1 (DEC-672) — "HOW IT WILL LOOK": the public question as everyone will see it
 * under the ad, before it is sent: the person's public name (nothing in its place while it is not
 * known), the words typed, drawn as text, and the place of the seller's answer.
 */
export function AskPreview({ name, words }: { name: string | null; words: string }) {
  const { t } = useI18n();
  return (
    <section
      aria-labelledby="ask-preview-title"
      data-testid="ask-preview"
      className="min-w-0 space-y-2 rounded-md bg-muted p-3 text-sm"
    >
      <h3 id="ask-preview-title" className="text-xs font-semibold text-muted-foreground">
        {t("messages.ask.preview")}
      </h3>
      <div className="min-w-0 space-y-1">
        {name === null ? null : (
          <p data-testid="ask-preview-name" className="font-medium break-words text-foreground">
            {name}
          </p>
        )}
        <p
          data-testid="ask-preview-words"
          className="break-words whitespace-pre-wrap text-foreground"
        >
          {words}
        </p>
        <p
          data-testid="ask-preview-answer"
          className="border-s-2 border-s-border ps-3 text-muted-foreground"
        >
          {t("messages.ask.previewAnswer")}
        </p>
      </div>
    </section>
  );
}

export default AskPreview;
