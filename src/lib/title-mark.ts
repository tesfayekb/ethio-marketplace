/**
 * LB (ruling 1, answer 2) — THE TAB TITLE'S MARK: one tiny store between the notices' unseen hook
 * (its only writer) and the one title writer, `applyPageHead` (page-head-client.ts), so the i18n
 * provider imports nothing from a feature. The value is the whole prefix, "(n) ", or null.
 */
let mark: string | null = null;
const listeners = new Set<() => void>();

export function titleMark(): string | null {
  return mark;
}

export function setTitleMark(next: string | null): void {
  if (next === mark) return;
  mark = next;
  for (const listener of listeners) listener();
}

export function subscribeTitleMark(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
