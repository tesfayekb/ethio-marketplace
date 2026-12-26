import { Button } from "@/components/ui/button";

/**
 * INC-1757 — WHAT A LIST OPENS ON, SAID ABOVE IT: a list that leaves rows out at first (closed
 * requests, checked decisions) draws the choice in the toolbar's first place, never only inside
 * Filters, so a person sees where the other rows are. Pressed buttons in one row; the page keeps the
 * choice in the address. Guard: list-scope.census.test.ts.
 */
export function ListScope<T extends string>({
  label,
  options,
  value,
  onChange,
  testid,
}: {
  /** The group's accessible name. */
  label: string;
  options: readonly Readonly<{ value: T; label: string }>[];
  value: T;
  onChange: (next: T) => void;
  testid: string;
}) {
  return (
    <div
      role="group"
      aria-label={label}
      data-testid={testid}
      className="flex min-w-0 flex-wrap gap-2"
    >
      {options.map((option) => (
        <Button
          key={option.value}
          type="button"
          size="touch"
          variant={option.value === value ? "default" : "outline"}
          aria-pressed={option.value === value}
          data-testid={`${testid}-${option.value}`}
          onClick={() => onChange(option.value)}
        >
          {option.label}
        </Button>
      ))}
    </div>
  );
}

export default ListScope;
