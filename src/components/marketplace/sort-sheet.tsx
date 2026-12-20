import { PanelBody, PanelHeader } from "@/components/ui/dialog-parts-facade";
import { Field } from "@/components/forms/field";
import { LIST_CHOICE_ON, LIST_ROW, LIST_ROW_WRAP } from "@/components/shell/menu-row";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Sheet, SheetContent, SheetDescription, SheetTitle } from "@/components/ui/sheet";
import { FIND_SORTS, type FindSort } from "@/features/feed/find-spec";
import { useIsMobile } from "@/hooks/use-mobile";
import { useI18n, type MessageKey } from "@/i18n";
import { cn } from "@/lib/utils";

/** Each order's name and its one explaining line. */
export const SORT_WORDS: Record<FindSort, { name: MessageKey; hint: MessageKey }> = {
  best: { name: "find.sort.best", hint: "find.sort.bestHint" },
  new: { name: "find.sort.new", hint: "find.sort.newHint" },
  price_asc: { name: "find.sort.priceAsc", hint: "find.sort.priceAscHint" },
  price_desc: { name: "find.sort.priceDesc", hint: "find.sort.priceDescHint" },
};

/**
 * L5A1 — THE SORT SHEET: the four orders of a list of ads, each with one explaining line. A choice
 * is handed over at once; a pointer's press closes the sheet; the arrow keys move the choice and leave
 * it open, and Enter closes it. Under any order but Recommended one line says that
 * it does not put Premium and Featured ads first. From the bottom on a phone, at the side from md.
 */
export function SortSheet({
  testid,
  open,
  onOpenChange,
  sort,
  onSort,
}: {
  testid: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  sort: FindSort;
  onSort: (sort: FindSort) => void;
}) {
  const { t } = useI18n();
  const isMobile = useIsMobile();
  // The radio group hands a choice over: a press, or the arrow keys, which move the choice.
  const choose = (next: string) => {
    const known = FIND_SORTS.find((entry) => entry === next);
    if (known !== undefined && known !== sort) onSort(known);
  };
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side={isMobile ? "bottom" : "end"}
        bands
        data-testid={`${testid}-panel`}
        closeTestId={`${testid}-close`}
      >
        <PanelHeader>
          <SheetTitle>{t("find.sort.title")}</SheetTitle>
          <SheetDescription>{t("find.sort.description")}</SheetDescription>
        </PanelHeader>
        <PanelBody end>
          <RadioGroup
            value={sort}
            onValueChange={choose}
            aria-label={t("find.sort.title")}
            className="gap-1"
          >
            {FIND_SORTS.map((entry) => (
              <div
                key={entry}
                data-testid={`${testid}-choice-${entry}`}
                className={cn(LIST_ROW, LIST_ROW_WRAP, LIST_CHOICE_ON, "cursor-pointer gap-3")}
                role="presentation"
                onClick={(event) => {
                  // A press on the radio or its words has already reached the group.
                  if (!(event.target instanceof Element && event.target.closest("label, button")))
                    choose(entry);
                  // A pointer's press closes the sheet. The keyboard's does not: the arrow keys
                  // press each radio they reach (detail 0), and must not close under the reader.
                  if (event.detail > 0) onOpenChange(false);
                }}
                onKeyDown={(event) => {
                  if (event.key === "Enter") onOpenChange(false);
                }}
              >
                <Field
                  id={`${testid}-${entry}`}
                  field="sort"
                  label={
                    <span className="flex min-w-0 flex-col">
                      <span className="font-medium break-words">{t(SORT_WORDS[entry].name)}</span>
                      <span className="break-words text-muted-foreground">
                        {t(SORT_WORDS[entry].hint)}
                      </span>
                    </span>
                  }
                  required
                  marked={false}
                  refusal={null}
                  layout="choice"
                >
                  {(control) => <RadioGroupItem {...control} value={entry} />}
                </Field>
              </div>
            ))}
          </RadioGroup>
          {sort === "best" ? null : (
            <p data-testid={`${testid}-no-tiers`} className="mt-3 text-sm text-muted-foreground">
              {t("find.sort.noTiers")}
            </p>
          )}
        </PanelBody>
      </SheetContent>
    </Sheet>
  );
}
