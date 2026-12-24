import { useI18n } from "@/i18n";

/**
 * L5A2 — THE AREA LINE of a list of ads: one sentence saying which area the list covers. With a
 * place the list also shows the areas around it; "Only in <place>" (the find's `here`, a row of
 * the Filters panel and a chip — ruling 4) keeps it to the place alone. With no place there is no
 * area to say and no line.
 */
export function AreaLine({
  place,
  here,
}: {
  /** The chosen place's name, or null when the list covers everywhere. */
  place: string | null;
  here: boolean;
}) {
  const { tv } = useI18n();
  if (place === null) return null;
  return (
    <div data-testid="find-area" className="mt-2 min-w-0 text-sm text-muted-foreground">
      <p data-testid="find-area-line" className="min-w-0">
        {here ? tv("find.area.only", { place }) : tv("find.area.nearby", { place })}
      </p>
    </div>
  );
}
