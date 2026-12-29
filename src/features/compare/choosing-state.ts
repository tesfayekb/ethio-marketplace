import { useSyncExternalStore } from "react";

/**
 * STAGE 5, LANE L5K — WHAT THE LAST PRESS HAS TO SAY, between a card's tick and the bar at the
 * page's foot. On demand, with them.
 */
export type Said =
  | { kind: "full" | "few" }
  /** The ad is of another category than the list's. */
  | { kind: "other"; publicId: string; category: string };

let now: { said: Said | null } = { said: null };
const listeners = new Set<() => void>();
const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};

export function say(said: Said | null): void {
  now = { said };
  for (const listener of listeners) listener();
}
export const useChoosing = () =>
  useSyncExternalStore(
    subscribe,
    () => now,
    () => now,
  );
