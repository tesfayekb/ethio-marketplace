import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import type { ReactNode } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { i18nStandIn } from "@/test/i18n-stand-in";

import type { GuardFn } from "@/features/auth/mfa/use-step-up";
import { doorPermission } from "@/features/permissions/use-may-call";

import { AiBulkBar } from "./ai-bulk-bar";
import {
  aiTranslate,
  aiTranslateEntities,
  entityRowKey,
  listEntityTranslations,
  listTranslations,
  type AiTranslateResult,
  type EntityTranslationRow,
  type ListedTranslationRow,
  type PressOutcomeEntry,
} from "./translations-service";

/**
 * Lane LTR-4 — what a press says of each text: one line per outcome that happened, added up over
 * the press's chunks, and the held texts by key with why, ten drawn and the rest counted.
 */
vi.mock("@/i18n", () => ({
  useI18n: () => ({
    // A mark answer: the key with its count, so the count each line was handed is observable.
    ...i18nStandIn((key: string) => `${key} ({count})`),
    setLanguage: () => {},
    publicLanguages: [],
  }),
}));
vi.mock("@/lib/error-report", () => ({ reportBrowserFailure: vi.fn() }));
// Lane LRT — the bar follows the doors of the names' context; this file's presses hold them all,
// and the context's reader answers an empty catalogue (its own cases: ai-bulk-bar-context.test.tsx).
vi.mock("@/features/permissions/usePermissions", () => ({
  usePermissions: () => ({
    permissions: [
      doorPermission("admin_list_attributes"),
      doorPermission("admin_list_categories"),
      doorPermission("admin_list_locations"),
    ],
    loading: false,
    error: null,
  }),
}));
vi.mock("./name-catalogue", async () => {
  const { entityItemOf: make, nameCatalogueOf: index } = await import("./name-context");
  const empty = index({});
  return {
    readNameItems: async () => ({
      kind: "ready",
      make: (row: Parameters<typeof make>[0]) => make(row, empty, 500),
    }),
  };
});
vi.mock("./translations-service", async (importOriginal) => ({
  ...(await importOriginal<typeof import("./translations-service")>()),
  listTranslations: vi.fn(),
  listEntityTranslations: vi.fn(),
  aiTranslate: vi.fn(),
  aiTranslateEntities: vi.fn(),
}));

function wrapper({ children }: { children: ReactNode }) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
}
const guard: GuardFn = async (action) => action();
const noRead = { error: null, onRetry: () => {} };
const WIDTHS = [360, 768, 1280] as const;
const widthBefore = window.innerWidth;

function uiRow(key: string): ListedTranslationRow {
  return {
    key,
    langCode: "am",
    value: null,
    sourceValue: `source ${key}`,
    status: "untranslated",
    machine: false,
    flagged: false,
    flagNote: null,
    updatedBy: null,
    updatedAt: "2026-11-23T00:00:00Z",
    approvedBy: null,
    approvedAt: null,
    orphaned: false,
    context: "",
    mark: "none",
    reasons: null,
  };
}

function entityRow(index: number): EntityTranslationRow {
  const id = `00000000-0000-4000-8000-${String(index).padStart(12, "0")}`;
  return {
    key: entityRowKey("category", id, "name"),
    translationId: null,
    entityType: "category",
    entityId: id,
    field: "name",
    label: `Label ${index}`,
    identifier: null,
    sourceValue: `source ${index}`,
    value: null,
    status: "untranslated",
    machine: false,
    flagged: false,
    flagNote: null,
    updatedBy: null,
    updatedAt: null,
    approvedBy: null,
    approvedAt: null,
    mark: "none",
    reasons: null,
  };
}

/** The interface texts k000… as the collector pages them by key. */
function uiTexts(count: number) {
  const keys = Array.from({ length: count }, (_, i) => `k${String(i).padStart(3, "0")}`);
  vi.mocked(listTranslations).mockImplementation(async (filters) => {
    const rest = keys.filter((key) => filters.after === undefined || key > filters.after);
    return { rows: rest.slice(0, filters.limit).map(uiRow), totalCount: rest.length };
  });
}

function answer(outcomes: PressOutcomeEntry[], unshaped = 0): AiTranslateResult {
  return { done: outcomes.length, flagged: 0, failed: [], outcomes, unshaped };
}

const entry = (
  key: string,
  outcome: PressOutcomeEntry["outcome"],
  codes: PressOutcomeEntry["codes"] = [],
  review: PressOutcomeEntry["review"] = null,
): PressOutcomeEntry => ({ key, outcome, codes, review });

async function press(scope: "ui" | "entity" = "ui") {
  render(<AiBulkBar lang="am" untranslated={1} guard={guard} countRead={noRead} scope={scope} />, {
    wrapper,
  });
  fireEvent.click(screen.getByTestId("ai-bulk-start"));
  fireEvent.click(await screen.findByTestId("ai-bulk-confirm-run"));
  return screen.findByTestId("ai-bulk-summary");
}

function outcomeLines(summary: HTMLElement) {
  return within(summary)
    .queryAllByTestId("ai-bulk-outcome")
    .map((line) => [line.getAttribute("data-outcome"), line.textContent]);
}

beforeEach(() => {
  vi.mocked(aiTranslate).mockReset();
  vi.mocked(aiTranslateEntities).mockReset();
});
afterEach(() => {
  cleanup();
  Object.defineProperty(window, "innerWidth", { configurable: true, value: widthBefore });
});

describe("what a press says of each text (lane LTR-4)", () => {
  for (const width of WIDTHS) {
    for (const scope of ["ui", "entity"] as const) {
      it(`ABB-O1 ${width}px ${scope}: each outcome that happened is one line with its count, in the list's order uf:A14.22`, async () => {
        Object.defineProperty(window, "innerWidth", { configurable: true, value: width });
        const outcomes = [
          entry("a", "approved"),
          entry("b", "approved"),
          entry("c", "passed"),
          entry("d", "held", ["markup"]),
          entry("e", "stale"),
          entry("f", "gone"),
          entry("g", "unrecorded"),
        ];
        if (scope === "ui") {
          uiTexts(7);
          vi.mocked(aiTranslate).mockResolvedValueOnce(answer(outcomes));
        } else {
          vi.mocked(listEntityTranslations).mockResolvedValue({
            rows: Array.from({ length: 7 }, (_, i) => entityRow(i)),
            totalCount: 7,
          });
          vi.mocked(aiTranslateEntities).mockResolvedValueOnce(answer(outcomes));
        }
        const summary = await press(scope);
        expect(outcomeLines(summary)).toEqual([
          ["approved", "admin.translations.ai.outcome.approved (2)"],
          ["passed", "admin.translations.ai.outcome.passed (1)"],
          ["held", "admin.translations.ai.outcome.held (1)"],
          ["stale", "admin.translations.ai.outcome.stale (1)"],
          ["gone", "admin.translations.ai.outcome.gone (1)"],
          ["unrecorded", "admin.translations.ai.outcome.unrecorded (1)"],
        ]);
      });
    }

    it(`ABB-O2 ${width}px a press of several chunks adds its outcomes up uf:A14.22`, async () => {
      Object.defineProperty(window, "innerWidth", { configurable: true, value: width });
      uiTexts(150);
      vi.mocked(aiTranslate)
        .mockResolvedValueOnce(answer([entry("k000", "approved"), entry("k001", "held", ["link"])]))
        .mockResolvedValueOnce(
          answer([entry("k100", "approved"), entry("k101", "held", ["edges"])]),
        );
      const summary = await press();
      expect(aiTranslate).toHaveBeenCalledTimes(2);
      expect(outcomeLines(summary)).toEqual([
        ["approved", "admin.translations.ai.outcome.approved (2)"],
        ["held", "admin.translations.ai.outcome.held (2)"],
      ]);
      expect(
        within(summary)
          .getAllByTestId("ai-bulk-held-text")
          .map((text) => text.getAttribute("data-key")),
      ).toEqual(["k001", "k101"]);
    });

    it(`ABB-O3 ${width}px each held text says why by its key, ten drawn and the rest counted uf:A14.23`, async () => {
      Object.defineProperty(window, "innerWidth", { configurable: true, value: width });
      uiTexts(12);
      const held = [
        entry("k000", "held", ["markup", "numbers"], "ok"),
        entry("k001", "held", [], "tone"),
        entry("k002", "held", ["outside"], null),
        entry("k003", "held", [], "outside"),
        ...Array.from({ length: 8 }, (_, i) => entry(`k${String(i + 4).padStart(3, "0")}`, "held")),
      ];
      vi.mocked(aiTranslate).mockResolvedValueOnce(answer(held));
      const summary = await press();
      const texts = within(summary).getAllByTestId("ai-bulk-held-text");
      expect(texts).toHaveLength(10);
      const [first, second, third, fourth] = texts;
      if (!first || !second || !third || !fourth) throw new Error("The held texts are not drawn");
      const firstCodes = within(first).getAllByTestId("ai-bulk-held-reasons-code");
      expect(firstCodes.map((line) => line.getAttribute("data-code"))).toEqual([
        "markup",
        "numbers",
      ]);
      expect(firstCodes[0]).toHaveTextContent("admin.translations.mark.code.markup");
      expect(firstCodes[1]).toHaveTextContent("admin.translations.mark.code.numbers");
      expect(within(first).queryByTestId("ai-bulk-held-reasons-review")).toBeNull();
      expect(within(second).getByTestId("ai-bulk-held-reasons-review")).toHaveTextContent(
        "admin.translations.mark.review.tone",
      );
      expect(within(third).getByTestId("ai-bulk-held-reasons-code")).toHaveTextContent(
        "admin.translations.mark.code.outside",
      );
      expect(within(third).getByTestId("ai-bulk-held-reasons-review")).toHaveTextContent(
        "admin.translations.mark.review.none",
      );
      expect(within(fourth).getByTestId("ai-bulk-held-reasons-review")).toHaveTextContent(
        "admin.translations.mark.review.outside",
      );
      expect(within(summary).getByTestId("ai-bulk-held-rest")).toHaveTextContent(
        "admin.translations.ai.heldRest (2)",
      );
    });

    it(`ABB-O4 ${width}px an entry of another shape is not recorded; an answer with no outcomes draws no line and keeps its numbers uf:A14.22`, async () => {
      Object.defineProperty(window, "innerWidth", { configurable: true, value: width });
      uiTexts(3);
      vi.mocked(aiTranslate).mockResolvedValueOnce(answer([entry("k000", "unrecorded")], 2));
      const shaped = await press();
      expect(outcomeLines(shaped)).toEqual([
        ["unrecorded", "admin.translations.ai.outcome.unrecorded (3)"],
      ]);
      cleanup();

      uiTexts(1);
      vi.mocked(aiTranslate).mockResolvedValueOnce({ ...answer([]), done: 1 });
      const bare = await press();
      expect(outcomeLines(bare)).toEqual([]);
      expect(bare).toHaveTextContent("admin.translations.ai.summary");
    });
  }
});
