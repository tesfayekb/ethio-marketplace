import { useId } from "react";

import { FilterRow } from "@/components/shell/filter-row";
import { Switch } from "@/components/ui/switch";
import { useI18n } from "@/i18n";

/**
 * L5A2 — THE AREA LINE of a list of ads: which area the list covers, and the "Only here" switch.
 * With a place the list also shows the areas around it; the switch keeps it to the place alone
 * (the find's `here`). With no place there is no area to say and no line.
 */
export function AreaLine({
  place,
  here,
  onHere,
}: {
  /** The chosen place's name, or null when the list covers everywhere. */
  place: string | null;
  here: boolean;
  onHere: (here: boolean) => void;
}) {
  const { t, tv } = useI18n();
  const id = useId();
  if (place === null) return null;
  return (
    <div
      data-testid="find-area"
      className="mt-2 flex min-w-0 flex-col gap-x-4 text-sm text-muted-foreground md:flex-row md:items-center md:justify-between"
    >
      <p data-testid="find-area-line" className="min-w-0">
        {here ? tv("find.area.only", { place }) : tv("find.area.nearby", { place })}
      </p>
      {/* A list filter, in the filters' own row (DEC-338): its name beside its switch. */}
      <div className="w-full shrink-0 md:w-64">
        <FilterRow label={t("find.area.onlyHere")} htmlFor={id}>
          <Switch id={id} data-testid="find-area-here" checked={here} onCheckedChange={onHere} />
        </FilterRow>
      </div>
    </div>
  );
}
