import { cn } from "@/lib/utils";

export interface FilterChoice {
  value: string;
  label: string;
}

/** The same pill look and test-id contract for filters and Field answers. */
export function choicePillClass(chosen: boolean) {
  return cn(
    "inline-flex h-11 md:pointer-fine:h-10 min-w-0 cursor-pointer items-center gap-1.5 rounded-full border px-3.5 text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
    chosen
      ? "border-primary bg-primary font-semibold text-primary-foreground shadow-tile-on"
      : "border-input bg-card font-medium text-foreground shadow-xs hover:bg-accent",
  );
}

export function choicePillTestId(testid: string, value: string) {
  return `${testid}-${value === "" ? "all" : value}`;
}
