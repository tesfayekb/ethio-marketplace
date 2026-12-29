import { storageRead, storageRemove, storageWrite } from "@/components/shell/table-view-store";

import type { AgainPlace } from "./again-run";
import type { EntityAfter } from "./translations-service";

/**
 * Lane LRT, item 2 — WHERE AN UNFINISHED RUN STANDS, KEPT IN THIS BROWSER.
 *
 * Per account, scope and language: the last key asked, how many were asked, the count at the start and
 * whether texts a person wrote were included. Only a run over the whole language is kept: a filtered
 * run's scope holds what a person typed, and typed text is never kept (table-view-store.ts, whose three
 * guarded storage hands this module uses). Read back it is checked; an entry that fails is nothing.
 */
export type AgainScope = "ui" | "entity";
export type AgainAfter = string | EntityAfter;

export interface KeptRun extends AgainPlace<AgainAfter> {
  total: number;
  person: boolean;
}

export const AGAIN_PREFIX = "ethio:translate-again:";
const VERSION = 1;
/** A key or a name's label longer than this was not written here. */
const MAX_TEXT = 400;

const slot = (account: string, scope: AgainScope, lang: string) =>
  `${AGAIN_PREFIX}${account}:${scope}:${lang}`;

const isCount = (value: unknown): value is number =>
  Number.isSafeInteger(value) && Number(value) >= 0;
const isText = (value: unknown): value is string =>
  typeof value === "string" && value.length <= MAX_TEXT;

function afterOf(value: unknown, scope: AgainScope): AgainAfter | null {
  if (scope === "ui") return isText(value) && value !== "" ? value : null;
  if (typeof value !== "object" || value === null) return null;
  const { etype, elabel, eid, efield } = value as Record<string, unknown>;
  if (etype !== "category" && etype !== "location" && etype !== "attribute") return null;
  return isText(elabel) && isText(eid) && isText(efield) ? { etype, elabel, eid, efield } : null;
}

export function readKeptRun(account: string, scope: AgainScope, lang: string): KeptRun | null {
  const raw = storageRead(slot(account, scope, lang));
  if (raw === null) return null;
  let value: unknown;
  try {
    value = JSON.parse(raw);
  } catch {
    // A broken entry is no run: the next one starts from the beginning.
    return null;
  }
  if (typeof value !== "object" || value === null) return null;
  const { v, after, asked, total, person } = value as Record<string, unknown>;
  const at = afterOf(after, scope);
  if (v !== VERSION || at === null || !isCount(asked) || !isCount(total)) return null;
  if (typeof person !== "boolean" || asked === 0 || asked >= total) return null;
  return { after: at, asked, total, person };
}

export function keepRun(account: string, scope: AgainScope, lang: string, run: KeptRun): void {
  storageWrite(slot(account, scope, lang), JSON.stringify({ v: VERSION, ...run }));
}

export function forgetRun(account: string, scope: AgainScope, lang: string): void {
  storageRemove(slot(account, scope, lang));
}
