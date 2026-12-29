import type { ReactElement, ReactNode } from "react";
import { createPortal } from "react-dom";

import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";

/**
 * L5K — A SMALL TOOL OF THE FIND BAR'S ONE ROW (Compare, Save this search, Clear search): an icon as
 * tall as its neighbours, its words beside it only where the row is wide enough for all of them.
 * Below that the words are its accessible name, and a mouse reads them in the tooltip.
 */
export const FIND_TOOL =
  "h-11 md:pointer-fine:h-9 max-2xl:w-11 max-2xl:px-0 md:max-2xl:pointer-fine:w-9";
export const FIND_TOOL_WORDS = "max-2xl:sr-only";

/** Tools of the on-demand part, drawn in the buttons' own row (find-buttons.tsx keeps the place). */
export function InFindRow({ slot, children }: { slot: HTMLElement | null; children: ReactNode }) {
  return slot === null ? (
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
