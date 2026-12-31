import { useEffect } from "react";

import { resilientLazy } from "@/lib/resilient-lazy";

import type { ShopStepUpProps } from "./shop-step-up";

/** The step's code did not download: the shell's one notice has said so, and the step is over. */
function StepUnreachable({ onClose }: ShopStepUpProps) {
  useEffect(() => {
    onClose();
  }, [onClose]);
  return null;
}

/** Fetched when a person presses Enter code, never on a page's first download. */
export const LazyShopStepUp = resilientLazy(
  () => import("./shop-step-up").then((module) => module.ShopStepUp),
  "the shop's second step",
  StepUnreachable,
);
