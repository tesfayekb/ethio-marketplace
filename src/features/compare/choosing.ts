import { useSyncExternalStore, type ComponentType } from "react";

/**
 * STAGE 5, LANE L5K — THE TICKS ON CARDS, the one part of Compare a card's first paint carries:
 * which component draws a tick now, or none. A list's Compare button hands it over when it is
 * pressed and takes it back when the choosing ends, so a card holds nothing else of it.
 */
export type TickProps = { publicId: string; categoryId: string; title: string };

let part: ComponentType<TickProps> | null = null;
const listeners = new Set<() => void>();
const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};

export function drawTicks(next: ComponentType<TickProps> | null): void {
  part = next;
  for (const listener of listeners) listener();
}

export const useTick = () =>
  useSyncExternalStore(
    subscribe,
    () => part,
    () => null,
  );
