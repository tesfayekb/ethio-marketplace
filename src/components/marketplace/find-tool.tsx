import type { ReactElement, ReactNode } from "react";
import { createPortal } from "react-dom";

import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";

/**
 * L5M — A TOOL OF THE FIND BAR'S ONE ROW (Compare, Save, Clear): its icon with one short word, under
 * the icon where the row is narrow and beside it from a wide screen on. An icon alone is not known by
 * everyone (the operator's walk of 29 December). The whole words are its accessible name and its tooltip.
 */
export const FIND_TOOL =
  "h-11 md:pointer-fine:h-9 max-xl:min-w-11 max-xl:flex-col max-xl:gap-0.5 max-xl:px-1.5 max-xl:text-[0.6875rem] max-xl:leading-none";

/**
 * Tools of the on-demand part, drawn in the buttons' own row (find-buttons.tsx keeps the place).
 * While the place is not there yet (null) nothing is drawn: a tool moved from one place to another
 * begins anew and loses what it holds. Without a place at all they stand in a row of their own.
 */
export function InFindRow({
  slot,
  children,
}: {
  slot: HTMLElement | null | undefined;
  children: ReactNode;
}) {
  if (slot === null) return null;
  return slot === undefined ? (
    <div className="mt-2 flex min-w-0 flex-wrap items-center gap-2 empty:hidden">{children}</div>
  ) : (
    createPortal(children, slot)
  );
}

export function FindTool({ label, children }: { label: string; children: ReactElement }) {
  return (
    <TooltipProvider delayDuration={150}>
      <Tooltip>
        <TooltipTrigger asChild>{children}</TooltipTrigger>
        <TooltipContent>{label}</TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}
