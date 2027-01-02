import * as React from "react";

import { cn } from "@/lib/utils";
import { DIALOG_FIELD } from "./dialog-look";

/**
 * BUNDLE 9 B4, turn S6-2 — THE ONE NATIVE SELECT: the only file that draws a `<select>`
 * (CF-LIST-1). Two looks (ruling 2 of the S6 plan):
 *  - control (the default): the shared closed control (THE SIZE RULE: 44 px, 36 px on a fine
 *    pointer from md), pressed in inside a dialog, a sheet or the filter panel (DIALOG_FIELD);
 *  - form: the posting form kit's look, which the step passes whole as its className
 *    (controlClass in features/posting/field.tsx), so the form's selects match its inputs.
 */
const SELECT_LOOK = {
  control: cn(
    "h-11 md:pointer-fine:h-9 min-w-0 max-w-full rounded-md border border-input bg-card px-3 text-sm text-foreground shadow-xs focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50",
    DIALOG_FIELD,
  ),
  form: "",
} as const;
export type SelectLook = keyof typeof SELECT_LOOK;

/** A row's own id says nothing to a person: with no words for it, the line waits as "…". */
const ROW_ID = /^[0-9a-f]{8}-[0-9a-f-]{27}$/i;

/**
 * INC-1810 — THE VALUE IT HOLDS IS WHAT IT SHOWS. A browser draws the first option of a select whose
 * value no option has, so an entry of a market that left the list read "Every market", and a set
 * country read "Not set" while the list of countries could not be read. When the drawn options (read
 * from the element itself, whatever drew them) do not hold the value, it is drawn as one more choice:
 * `heldLabel`, the caller's words for it, or the value itself (an id as "…"). An empty value is the caller's own.
 */
export const NativeSelect = React.forwardRef<
  HTMLSelectElement,
  React.SelectHTMLAttributes<HTMLSelectElement> & { look?: SelectLook; heldLabel?: string }
>(({ className, look = "control", heldLabel, children, ...props }, ref) => {
  const own = React.useRef<HTMLSelectElement | null>(null);
  const hold = React.useCallback(
    (element: HTMLSelectElement | null) => {
      own.current = element;
      if (typeof ref === "function") ref(element);
      else if (ref !== null) ref.current = element;
    },
    [ref],
  );
  const held = typeof props.value === "string" && props.value !== "" ? props.value : null;
  const [unlisted, setUnlisted] = React.useState<string | null>(null);
  React.useLayoutEffect(() => {
    const listed = Array.from(own.current?.options ?? []).some(
      (option) => option.value === held && !("held" in option.dataset),
    );
    setUnlisted(listed ? null : held);
  }, [held, children]);
  return (
    <select ref={hold} className={cn(SELECT_LOOK[look], className)} {...props}>
      {children}
      {held !== null && unlisted === held ? (
        <option value={held} data-held="">
          {heldLabel ?? (ROW_ID.test(held) ? "…" : held)}
        </option>
      ) : null}
    </select>
  );
});
NativeSelect.displayName = "NativeSelect";
