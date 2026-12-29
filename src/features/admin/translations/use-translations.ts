import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { runLimited } from "@/lib/run-limited";
import { readFailed } from "@/lib/reader-failure";
import { readStaticJson } from "@/lib/static-json";
import { refreshAfterWrite } from "@/lib/refresh-after-write";
import { AUTH_DERIVED_ROOT } from "@/lib/query-keys";

import {
  aiTranslate,
  aiTranslateAgain,
  aiTranslateEntities,
  approveAllEntityTranslations,
  approveAllTranslations,
  deleteLanguage,
  ensurePseudoLanguage,
  fetchAllTranslationRows,
  importTranslations,
  undoImport,
  languageDeletePreview,
  listEntityTranslations,
  listEntityTranslationStats,
  listLanguages,
  listProviderLanguages,
  listTranslationStats,
  listTranslationRevisions,
  listTranslations,
  myTranslatorLanguages,
  saveEntityTranslation,
  saveTranslation,
  setEntityTranslationStatus,
  setLanguageFlags,
  setKeyContext,
  setLanguageOrder,
  setTranslationStatus,
  setTranslatorLanguages,
  syncUiKeys,
  upsertLanguage,
  writePseudoRow,
  type AiEntityItem,
  type AiTranslateItem,
  type EntityTranslationFilters,
  type EntityType,
  type LanguageRow,
  type TranslationFilters,
} from "./translations-service";

/**
 * U1g-3 purge law: every key starts at AUTH_DERIVED_ROOT, so one
 * removeQueries() on sign-out drops the whole console's cache.
 */
export const ADMIN_TRANSLATIONS_KEY = [AUTH_DERIVED_ROOT, "admin", "translations"] as const;
/**
 * Bundle 11, turn G3c (INC-558's class) — the two row reads an editor is seeded
 * from. The writes that change a row's text name them as their mutation key,
 * so an editor's Save waits while the text is being written or re-read
 * (`useSettling`).
 */
export const TRANSLATION_ROWS_KEY = [...ADMIN_TRANSLATIONS_KEY, "rows"] as const;
export const ENTITY_ROWS_KEY = [...ADMIN_TRANSLATIONS_KEY, "entity-rows"] as const;

/**
 * Cursor bundle 6, decision 7 — `cacheOnly` is the shell's crumb: it shows what the page's own read
 * filled and asks nothing itself, so a staff session that has not used its second factor (the page's
 * body is not mounted behind the gate) makes no staff read here and draws no failure.
 */
export function useLanguages(options: { cacheOnly?: boolean } = {}) {
  return useQuery({
    enabled: options.cacheOnly !== true,
    queryKey: [...ADMIN_TRANSLATIONS_KEY, "languages"],
    queryFn: listLanguages,
    staleTime: 30_000,
  });
}

export function useTranslationStats(lang?: string) {
  return useQuery({
    queryKey: [...ADMIN_TRANSLATIONS_KEY, "stats", lang ?? "all"],
    queryFn: () => listTranslationStats(lang),
    staleTime: 15_000,
  });
}

export function useTranslations(filters: TranslationFilters, ready = true) {
  return useQuery({
    enabled: ready,
    queryKey: [...TRANSLATION_ROWS_KEY, filters],
    queryFn: () => listTranslations(filters),
    staleTime: 10_000,
  });
}

/**
 * The caller's OWN translator scope. INFORMED CONTROLS ONLY (law F3): a
 * `translations:manage` holder is scope-EXEMPT server-side and their explicit
 * row set is usually empty, so callers must consult the PERMISSION, never this
 * list, before concluding somebody is unassigned.
 */
export function useMyTranslatorLanguages(enabled: boolean) {
  return useQuery({
    queryKey: [...ADMIN_TRANSLATIONS_KEY, "my-scope"],
    queryFn: myTranslatorLanguages,
    enabled,
    staleTime: 60_000,
  });
}

function useInvalidateTranslations() {
  const queryClient = useQueryClient();
  return () => refreshAfterWrite(queryClient, { queryKey: ADMIN_TRANSLATIONS_KEY });
}

export function useSaveTranslation(lang: string) {
  const invalidate = useInvalidateTranslations();
  return useMutation({
    // INC-558's class — the text an editor is seeded from (useSettling).
    mutationKey: TRANSLATION_ROWS_KEY,
    mutationFn: (input: { key: string; value: string }) => saveTranslation({ lang, ...input }),
    // Refetch is the truth (F4): a refusal never leaves an optimistic value up.
    onSettled: invalidate,
  });
}

export function useTranslationStatusAction(lang: string) {
  const invalidate = useInvalidateTranslations();
  return useMutation({
    mutationFn: (input: { key: string; action: "approve" | "clear" }) =>
      setTranslationStatus({ lang, ...input }),
    onSettled: invalidate,
  });
}

export function useUpsertLanguage() {
  const invalidate = useInvalidateTranslations();
  return useMutation({
    mutationFn: upsertLanguage,
    onSettled: invalidate,
  });
}

export function useSetLanguageFlags() {
  const invalidate = useInvalidateTranslations();
  return useMutation({
    mutationFn: setLanguageFlags,
    onSettled: invalidate,
  });
}

/** U4g — approve every reviewed (machine|edited, unflagged) row of a language. */
export function useApproveAllTranslations(lang: string) {
  const invalidate = useInvalidateTranslations();
  return useMutation({
    mutationFn: () => approveAllTranslations(lang),
    onSettled: invalidate,
  });
}

/** U4k — approve every machine|edited CONTENT NAME of a language. */
export function useApproveAllEntityTranslations(lang: string) {
  const invalidate = useInvalidateTranslations();
  return useMutation({
    mutationFn: () => approveAllEntityTranslations(lang),
    onSettled: invalidate,
  });
}

/** U4g — roster order; the same sort the public switcher reads. */
export function useSetLanguageOrder() {
  const invalidate = useInvalidateTranslations();
  return useMutation({
    mutationFn: (codes: string[]) => setLanguageOrder(codes),
    onSettled: invalidate,
  });
}

export function useSyncUiKeys() {
  const invalidate = useInvalidateTranslations();
  return useMutation({
    mutationFn: syncUiKeys,
    onSettled: invalidate,
  });
}

export function useSetTranslatorLanguages(userId: string) {
  const invalidate = useInvalidateTranslations();
  return useMutation({
    mutationFn: (langs: string[]) => setTranslatorLanguages({ userId, langs }),
    onSettled: invalidate,
  });
}

/**
 * U4c — AI translation. One mutation for both surfaces (per-row and bulk); the
 * caller does the chunking so it can report progress honestly.
 */
export function useAiTranslate(lang: string) {
  const invalidate = useInvalidateTranslations();
  return useMutation({
    // INC-558's class — the AI writes the text an editor is seeded from (useSettling).
    mutationKey: TRANSLATION_ROWS_KEY,
    mutationFn: (items: AiTranslateItem[]) => aiTranslate({ lang, items }),
    onSettled: invalidate,
  });
}

/**
 * U4d — the DATA scope. Entity rows share ADMIN_TRANSLATIONS_KEY, so one
 * invalidation refreshes both scopes and the coverage meters together.
 */
export function useEntityTranslations(filters: EntityTranslationFilters, enabled: boolean) {
  return useQuery({
    queryKey: [...ENTITY_ROWS_KEY, filters],
    queryFn: () => listEntityTranslations(filters),
    enabled,
    staleTime: 10_000,
  });
}

export function useSaveEntityTranslation(lang: string) {
  const invalidate = useInvalidateTranslations();
  return useMutation({
    // INC-558's class — the text an editor is seeded from (useSettling).
    mutationKey: ENTITY_ROWS_KEY,
    mutationFn: (input: { type: EntityType; id: string; field: string; value: string }) =>
      saveEntityTranslation({ lang, ...input }),
    onSettled: invalidate,
  });
}

export function useEntityTranslationStatusAction(lang: string) {
  const invalidate = useInvalidateTranslations();
  return useMutation({
    mutationFn: (input: {
      type: EntityType;
      id: string;
      field: string;
      action: "approve" | "clear";
    }) => setEntityTranslationStatus({ lang, ...input }),
    onSettled: invalidate,
  });
}

/**
 * U4e — one key's revision history, newest first. Fetched only while the
 * drawer is open (`enabled`), and invalidated with every translation mutation
 * because the mutations ARE what history records — including a restore.
 */
export function useTranslationRevisions(input: { key: string; lang: string }, enabled: boolean) {
  return useQuery({
    queryKey: [...ADMIN_TRANSLATIONS_KEY, "revisions", input.lang, input.key],
    queryFn: () => listTranslationRevisions(input),
    enabled,
    staleTime: 0,
  });
}

/**
 * U4j — the DATA coverage meter, per language (or all languages when `lang`
 * is omitted). Shares ADMIN_TRANSLATIONS_KEY, so every translation mutation
 * refreshes it alongside the interface meter.
 */
export function useEntityTranslationStats(lang?: string) {
  return useQuery({
    queryKey: [...ADMIN_TRANSLATIONS_KEY, "entity-stats", lang ?? "all"],
    queryFn: () => listEntityTranslationStats(lang),
    staleTime: 15_000,
  });
}

/** U4j — data-layer AI. One mutation for the per-row and bulk surfaces. */
export function useAiTranslateEntities(lang: string) {
  const invalidate = useInvalidateTranslations();
  return useMutation({
    // INC-558's class — the AI writes the text an editor is seeded from (useSettling).
    mutationKey: ENTITY_ROWS_KEY,
    mutationFn: (items: AiEntityItem[]) => aiTranslateEntities({ lang, items }),
    onSettled: invalidate,
  });
}

/** Lane LRT — a "translate again" press of either scope; the rows and the meters are read again after it. */
export function useAiTranslateAgain(lang: string, scope: "ui" | "entity") {
  const invalidate = useInvalidateTranslations();
  return useMutation({
    // INC-558's class — the AI writes the text an editor is seeded from (useSettling).
    mutationKey: scope === "entity" ? ENTITY_ROWS_KEY : TRANSLATION_ROWS_KEY,
    mutationFn: (input: Omit<Parameters<typeof aiTranslateAgain>[0], "lang">) =>
      aiTranslateAgain({ lang, ...input }),
    onSettled: invalidate,
  });
}

/**
 * U4j — the provider's supported target list for the guided language picker.
 * Fetched only while the picker is open (`enabled`); a failure surfaces so the
 * operator can fall back to the manual form (F4), never a silent empty list.
 */
export function useProviderLanguages(enabled: boolean) {
  return useQuery({
    queryKey: [...ADMIN_TRANSLATIONS_KEY, "provider-languages"],
    queryFn: listProviderLanguages,
    enabled,
    staleTime: 60 * 60_000,
  });
}

/* ========================= U4i — CONTEXT · IMPORT · PSEUDO · USED-ON ======== */

/** U4i ① — write the key's translator note (manage-gated server-side). */
export function useSetKeyContext() {
  const invalidate = useInvalidateTranslations();
  return useMutation({
    mutationFn: (input: { key: string; context: string }) => setKeyContext(input),
    onSettled: invalidate,
  });
}

/** U4i ⑤ — post the FILE; the server parses, writes EDITED and audits each. */
export function useImportTranslations(lang: string) {
  const invalidate = useInvalidateTranslations();
  return useMutation({
    mutationFn: (text: string) => importTranslations({ lang, text }),
    onSettled: invalidate,
  });
}

/**
 * U4i-7 — UNDO AN IMPORT (INC-125). The batch id comes from the import's own
 * summary; the server decides what is still restorable.
 */
export function useUndoImport(lang: string) {
  const invalidate = useInvalidateTranslations();
  return useMutation({
    mutationFn: (batchId: string) => undoImport({ lang, batchId }),
    onSettled: invalidate,
  });
}

/** U4i ⑦ — what one pseudo run did: every key it read is written or named as failed. */
export type PseudoSummary = {
  written: number;
  failed: number;
  total: number;
  failedKeys: string[];
};

/**
 * U4i ⑦ — generate the pseudo catalog.
 *
 * INC-1137 (the app-fixes turn, part F) — the run is driven by the BASE
 * language's keys, never by the target's rows: the target's own list holds only
 * the rows it already owns, so a pseudo language just created had none and the
 * run wrote nothing while reporting a result. The base code is the roster's one
 * `isBase` row (zero or several refuse before anything is written). Its live
 * keys are read once through the data-API reader (`fetchAllTranslationRows`,
 * keyset by key), then each is written by `admin_machine_translation`, which
 * creates the target's row. A per-row refusal and an empty source are counted
 * and their keys named, never only counted (F4).
 */
/** INC-1612 — the pseudo generator's writes in flight at once (ESTIMATE, ruling 1 of LS2F). */
export const PSEUDO_IN_FLIGHT = 6;

export function usePseudoGenerate() {
  const invalidate = useInvalidateTranslations();
  return useMutation({
    mutationFn: async (input: {
      roster: readonly LanguageRow[];
      transform: (source: string) => string;
      onProgress?: (done: number, total: number) => void;
    }): Promise<PseudoSummary> => {
      const bases = input.roster.filter((language) => language.isBase);
      const base = bases.length === 1 ? bases[0] : undefined;
      if (base === undefined) throw new Error(`noSingleBase: ${bases.length}`);
      await ensurePseudoLanguage();

      const keys = (await fetchAllTranslationRows(base.code)).filter((row) => !row.orphaned);
      const total = keys.length;
      let written = 0;
      // Indexes of the failed rows: the named keys keep the base's order whatever finishes first.
      const failed: number[] = [];

      // INC-1612 — six writes in flight (the door's hourly dial leaves room); each row's refusal
      // is caught here and named, so the others go on (F4).
      await runLimited(keys, PSEUDO_IN_FLIGHT, async (row, index) => {
        const source = row.value ?? "";
        if (source === "") {
          failed.push(index);
        } else {
          try {
            await writePseudoRow({ key: row.key, value: input.transform(source) });
            written += 1;
          } catch {
            // A single refused row must not lose the other 400 (F4: named).
            failed.push(index);
          }
        }
        input.onProgress?.(written + failed.length, total);
      });

      const failedKeys = [...failed].sort((a, b) => a - b).map((index) => keys[index]?.key ?? "");
      return { written, failed: failedKeys.length, total, failedKeys };
    },
    onSettled: invalidate,
  });
}

/** The usage map's shape: `{ keys?: { [key]: string[] } }` (scripts/i18n-usage-map.ts). */
export function isUsageMap(value: unknown): value is { keys?: Record<string, string[]> } {
  if (typeof value !== "object" || value === null || Array.isArray(value)) return false;
  if (!("keys" in value) || value.keys === undefined) return true;
  const keys: unknown = value.keys;
  if (typeof keys !== "object" || keys === null || Array.isArray(keys)) return false;
  return Object.values(keys).every(
    (places) => Array.isArray(places) && places.every((place) => typeof place === "string"),
  );
}

/**
 * U4i ② — the build-time "used on" map, served as a static asset
 * (`/i18n-usage.json`, written by scripts/i18n-usage-map.ts). No RPC, no auth:
 * it is derived from the public source tree and contains no data.
 *
 * A fetch failure leaves the chips absent rather than claiming a key is unused
 * — `undefined` and "nowhere" are different answers (E6). INC-1304 — the read
 * runs under its class's deadline (src/lib/call-deadline.ts), never unbounded.
 */
export function useUsageMap() {
  return useQuery({
    queryKey: ["i18n-usage-map"],
    queryFn: async (): Promise<Record<string, string[]>> => {
      // INC-1142 — the static file through the route mechanism: its deadline, its shape, a guard.
      const answer = await readStaticJson("/i18n-usage.json", isUsageMap);
      if (answer.kind === "unreachable")
        throw readFailed(
          new TypeError(
            answer.reason === "timeout"
              ? "usage map: past the read class's deadline"
              : `usage map: ${answer.reason}`,
          ),
        );
      if (answer.payload === null) throw readFailed("usage map", answer.status);
      return answer.payload.keys ?? {};
    },
    staleTime: 60 * 60_000,
    retry: 1,
  });
}

/* ===================== U4i-4 — LANGUAGE DELETION =========================== */

/**
 * U4i-4 (b) — the confirm dialog's LIVE counts. Fetched only while the dialog
 * is open (`enabled`) and never cached: a stale count under a destructive
 * button is worse than no count at all. A failure surfaces (F4).
 */
export function useLanguageDeletePreview(code: string, enabled: boolean) {
  return useQuery({
    queryKey: [...ADMIN_TRANSLATIONS_KEY, "delete-preview", code],
    queryFn: () => languageDeletePreview(code),
    enabled,
    staleTime: 0,
    gcTime: 0,
  });
}

/** U4i-4 (b) — the destructive writer. The roster refetches on settle. */
export function useDeleteLanguage() {
  const invalidate = useInvalidateTranslations();
  return useMutation({
    mutationFn: (code: string) => deleteLanguage(code),
    onSettled: invalidate,
  });
}
