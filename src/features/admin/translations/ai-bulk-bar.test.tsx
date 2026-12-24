import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import type { ReactNode } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { i18nStandIn } from "@/test/i18n-stand-in";

import type { GuardFn } from "@/features/auth/mfa/use-step-up";
import { doorPermission } from "@/features/permissions/use-may-call";

import { AiBulkBar } from "./ai-bulk-bar";
import { loadFailureReader } from "@/components/shell/failure-reason";
import { NOTE_CHARS_MAX, collectEntities, collectUi } from "./bulk-collect";
import { entityItemOf, nameCatalogueOf } from "./name-context";
import {
  aiTranslate,
  entityRowKey,
  listEntityTranslations,
  listTranslations,
  type EntityTranslationRow,
  type ListedTranslationRow,
} from "./translations-service";

/**
 * DEC-026 — INC-119 CLASS: a count whose SOURCE failed used to render as a
 * quiet "(0)", which reads to an operator as "there is nothing to do". Only a
 * `success` count may be shown as digits or believed when it is zero; every
 * other state renders pending/error and disables the action.
 */
vi.mock("@/i18n", () => ({
  useI18n: () => ({
    // The real catalog interpolates `{count}`; the identity stub keeps the
    // placeholder so the component's own substitution stays observable.
    ...i18nStandIn((key: string) => `${key} ({count})`),
    language: "en",
    setLanguage: () => {},
    publicLanguages: [],
  }),
}));

const reports = vi.hoisted(() => ({ report: vi.fn() }));
vi.mock("@/lib/error-report", () => ({ reportBrowserFailure: reports.report }));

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

// L5 (DEC-041): guard resolves with the action's own result.
const guard: GuardFn = async (action) => action();
/** A count read with no failure to hand (the states that are not `error`). */
const noRead = { error: null, onRetry: () => {} };
const widthBefore = window.innerWidth;
afterEach(() => {
  cleanup();
  Object.defineProperty(window, "innerWidth", { configurable: true, value: widthBefore });
});

describe("AiBulkBar", () => {
  it("renders the digits and no error caption for a success count", () => {
    render(
      <AiBulkBar
        lang="am"
        untranslated={12}
        guard={guard}
        countState="success"
        countRead={noRead}
      />,
      {
        wrapper,
      },
    );

    const start = screen.getByTestId("ai-bulk-start");
    expect(start).toBeEnabled();
    expect(start).toHaveTextContent("12");
    expect(start).toHaveAttribute("data-count-state", "success");
    expect(screen.queryByTestId("ai-bulk-count-error")).toBeNull();
  });

  it("INC-1471 a success state with no count read draws no number and keeps the action off", () => {
    render(
      <AiBulkBar
        lang="am"
        untranslated={undefined}
        guard={guard}
        countState="success"
        countRead={noRead}
      />,
      {
        wrapper,
      },
    );

    const start = screen.getByTestId("ai-bulk-start");
    expect(start).toBeDisabled();
    expect(start).not.toHaveTextContent(/\d/);
  });

  it("never renders a zero for a pending count", () => {
    render(
      <AiBulkBar
        lang="am"
        untranslated={0}
        guard={guard}
        countState="pending"
        countRead={noRead}
      />,
      {
        wrapper,
      },
    );

    const start = screen.getByTestId("ai-bulk-start");
    expect(start).toBeDisabled();
    expect(start).toHaveTextContent("admin.translations.ai.bulkActionUncounted");
    expect(start).not.toHaveTextContent("admin.translations.ai.pending");
    expect(start.textContent ?? "").not.toContain("0");
  });

  for (const countState of ["error"] as const) {
    it(`never renders a zero for a ${countState} count, and says so`, () => {
      render(
        <AiBulkBar
          lang="am"
          untranslated={0}
          guard={guard}
          countState={countState}
          countRead={{ error: new Error("count failed"), onRetry: () => {} }}
        />,
        { wrapper },
      );

      const start = screen.getByTestId("ai-bulk-start");
      expect(start).toBeDisabled();
      expect(start.textContent ?? "").not.toContain("0");
      expect(screen.getByTestId("ai-bulk-count-error")).toBeVisible();
    });
  }

  it("ABB-U1 a failed count read draws the one notice, and Retry calls the count's read once", () => {
    const retry = vi.fn();
    render(
      <AiBulkBar
        lang="am"
        untranslated={0}
        guard={guard}
        countState="error"
        countRead={{ error: new TypeError("TypeError: Failed to fetch"), onRetry: retry }}
      />,
      { wrapper },
    );
    expect(screen.getByTestId("ai-bulk-start")).toBeDisabled();
    expect(screen.getByTestId("ai-bulk-count-error")).toHaveAttribute("role", "alert");
    fireEvent.click(screen.getByTestId("ai-bulk-count-error-retry"));
    expect(retry).toHaveBeenCalledTimes(1);
  });

  it("ABB-U2 a language the count answers no row for draws its caption, never a notice, and the action stays off", () => {
    render(
      <AiBulkBar
        lang="am"
        untranslated={0}
        guard={guard}
        countState="missing"
        countRead={noRead}
      />,
      { wrapper },
    );
    expect(screen.getByTestId("ai-bulk-start")).toBeDisabled();
    const caption = screen.getByTestId("ai-bulk-count-none");
    expect(caption).toHaveTextContent("admin.translations.ai.noStrings");
    expect(caption).not.toHaveAttribute("role");
    expect(screen.queryByTestId("ai-bulk-count-error")).toBeNull();
  });

  it("ABB-U3 the content scope's caption names content, not strings", () => {
    render(
      <AiBulkBar
        lang="am"
        scope="entity"
        untranslated={0}
        guard={guard}
        countState="missing"
        countRead={noRead}
      />,
      { wrapper },
    );
    expect(screen.getByTestId("ai-bulk-count-none")).toHaveTextContent(
      "admin.translations.ai.noContent",
    );
  });

  it("disables the action on a believed zero without claiming an error", () => {
    render(
      <AiBulkBar
        lang="am"
        untranslated={0}
        guard={guard}
        countState="success"
        countRead={noRead}
      />,
      { wrapper },
    );

    expect(screen.getByTestId("ai-bulk-start")).toBeDisabled();
    expect(screen.queryByTestId("ai-bulk-count-error")).toBeNull();
  });
});

describe("the bulk action names only its own running state", () => {
  for (const width of [360, 768, 1280]) {
    for (const [id, countState] of [
      ["ABB-U4", "pending"],
      ["ABB-U5", "error"],
      ["ABB-U6", "missing"],
    ] as const) {
      it(`${id} ${width}px a ${countState} count names the disabled uncounted action, not a run`, () => {
        Object.defineProperty(window, "innerWidth", { configurable: true, value: width });
        render(
          <AiBulkBar
            lang="am"
            untranslated={0}
            guard={guard}
            countState={countState}
            countRead={
              countState === "error"
                ? { error: new TypeError("Failed to fetch"), onRetry: () => {} }
                : noRead
            }
          />,
          { wrapper },
        );
        const start = screen.getByRole("button", {
          name: "admin.translations.ai.bulkActionUncounted ({count})",
        });
        expect(start).toBeDisabled();
        expect(start).not.toHaveTextContent("admin.translations.ai.pending");
      });
    }

    it(`ABB-U7 ${width}px a filtered count pending names the filtered uncounted action, not a run`, async () => {
      Object.defineProperty(window, "innerWidth", { configurable: true, value: width });
      vi.mocked(listTranslations).mockImplementation(() => new Promise(() => {}));
      render(
        <AiBulkBar
          lang="am"
          untranslated={12}
          guard={guard}
          filter="matching"
          countRead={noRead}
        />,
        { wrapper },
      );
      const start = screen.getByRole("button", {
        name: "admin.translations.ai.bulkActionFilteredUncounted ({count})",
      });
      expect(start).toHaveAttribute("data-scope", "filtered");
      expect(start).toBeDisabled();
      expect(start).not.toHaveTextContent("admin.translations.ai.pending");
      await waitFor(() =>
        expect(listTranslations).toHaveBeenCalledWith(
          expect.objectContaining({ search: "matching", limit: 1 }),
        ),
      );
    });

    it(`ABB-U8 ${width}px a known count names the action until the confirmed translate call is running`, async () => {
      Object.defineProperty(window, "innerWidth", { configurable: true, value: width });
      vi.mocked(listTranslations).mockResolvedValue({
        rows: [untranslatedRow("k1")],
        totalCount: 1,
      });
      let finish: ((result: Awaited<ReturnType<typeof aiTranslate>>) => void) | undefined;
      const held = new Promise<Awaited<ReturnType<typeof aiTranslate>>>((resolve) => {
        finish = resolve;
      });
      if (finish === undefined) throw new Error("The held translate call has no resolver");
      vi.mocked(aiTranslate).mockReturnValue(held);
      render(<AiBulkBar lang="am" untranslated={1} guard={guard} countRead={noRead} />, {
        wrapper,
      });
      const start = screen.getByRole("button", {
        name: "admin.translations.ai.bulkAction (1)",
      });
      expect(start).toBeEnabled();
      expect(start).not.toHaveTextContent("admin.translations.ai.pending");
      fireEvent.click(start);
      fireEvent.click(await screen.findByTestId("ai-bulk-confirm-run"));
      await waitFor(() => expect(aiTranslate).toHaveBeenCalled());
      try {
        await waitFor(() => {
          expect(start).toHaveTextContent("admin.translations.ai.pending");
          expect(start).toBeDisabled();
        });
      } finally {
        finish({ done: 1, flagged: 0, failed: [], outcomes: [], unshaped: 0 });
      }
      await screen.findByTestId("ai-bulk-summary");
    });
  }
});

describe("the bar's notices report through the one notice (LS2)", () => {
  it("NRP-1 a count read's server failure is reported once; an offline one is not", async () => {
    await loadFailureReader();
    reports.report.mockClear();
    const server = Object.assign(new Error("upstream unavailable"), { status: 503 });
    const { unmount } = render(
      <AiBulkBar
        lang="am"
        untranslated={0}
        guard={guard}
        countState="error"
        countRead={{ error: server, onRetry: () => {} }}
      />,
      { wrapper },
    );
    await waitFor(() => expect(reports.report).toHaveBeenCalledTimes(1));
    expect(reports.report.mock.calls[0]?.[0]).toMatchObject({ kind: "notice", error: server });
    unmount();
    reports.report.mockClear();
    render(
      <AiBulkBar
        lang="am"
        untranslated={0}
        guard={guard}
        countState="error"
        countRead={{ error: new TypeError("Failed to fetch"), onRetry: () => {} }}
      />,
      { wrapper },
    );
    expect(screen.getByTestId("ai-bulk-count-error")).toBeVisible();
    await loadFailureReader();
    expect(reports.report).not.toHaveBeenCalled();
  });

  it("NRP-2 a run whose flags were not read back draws the flags notice with a typed failure, reported once", async () => {
    await loadFailureReader();
    reports.report.mockClear();
    vi.mocked(listTranslations).mockResolvedValue({
      rows: [untranslatedRow("k1")],
      totalCount: 1,
    });
    vi.mocked(aiTranslate).mockResolvedValue({
      done: 1,
      flagged: null,
      failed: [],
      outcomes: [],
      unshaped: 0,
    });
    render(
      <AiBulkBar
        lang="am"
        untranslated={1}
        guard={guard}
        countState="success"
        countRead={noRead}
      />,
      { wrapper },
    );
    fireEvent.click(screen.getByTestId("ai-bulk-start"));
    fireEvent.click(await screen.findByTestId("ai-bulk-confirm-run"));
    expect(await screen.findByTestId("ai-bulk-flags-unread")).toBeVisible();
    await waitFor(() => expect(reports.report).toHaveBeenCalledTimes(1));
    expect(reports.report.mock.calls[0]?.[0]).toMatchObject({ kind: "notice" });
  });
});

/**
 * BT-U1 — INC-1141 CLASS: the collectors read by KEY. A fake door over a list
 * that changes between two page reads: a row added before the cursor must not
 * make the next page repeat one, a row added after it must be read, and none of
 * the rows that stood from the start may be skipped.
 */
function untranslatedRow(key: string): ListedTranslationRow {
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

describe("the bulk translate's collectors (BT-U1)", () => {
  it("reads the strings by key: a row added mid-run is neither skipped nor read twice", async () => {
    const keys = Array.from({ length: 250 }, (_, i) => `k${String(i).padStart(3, "0")}`);
    const seenAfter: (string | undefined)[] = [];
    let calls = 0;
    vi.mocked(listTranslations).mockImplementation(async (filters) => {
      calls += 1;
      seenAfter.push(filters.after);
      // After the first page: one row appears BEFORE the cursor (an offset
      // read would now repeat the page's last row) and one AFTER it.
      if (calls === 2) {
        keys.push("k0005", "k999");
        keys.sort();
      }
      const rest = keys.filter((key) => filters.after === undefined || key > filters.after);
      const rows = rest.slice(0, filters.limit).map(untranslatedRow);
      return { rows, totalCount: rest.length };
    });

    const items = await collectUi("am", "");
    const read = items.map((item) => item.key);

    expect(new Set(read).size).toBe(read.length);
    for (let i = 0; i < 250; i += 1) expect(read).toContain(`k${String(i).padStart(3, "0")}`);
    expect(read).toContain("k999");
    // Every page after the first carries the previous page's last key.
    expect(seenAfter).toEqual([undefined, "k099", "k199"]);
    expect(vi.mocked(listTranslations).mock.calls.every(([f]) => f.offset === 0)).toBe(true);
  });

  it("reads the content names by their four-part key and stops on a short page", async () => {
    const rows = Array.from({ length: 130 }, (_, i): EntityTranslationRow => {
      const id = `00000000-0000-4000-8000-${String(i).padStart(12, "0")}`;
      return {
        key: entityRowKey("category", id, "name"),
        translationId: null,
        entityType: "category",
        entityId: id,
        field: "name",
        label: `Label ${String(i).padStart(3, "0")}`,
        identifier: null,
        sourceValue: `source ${i}`,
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
    });
    const seenAfter: unknown[] = [];
    vi.mocked(listEntityTranslations).mockImplementation(async (filters) => {
      seenAfter.push(filters.after);
      const start =
        filters.after === undefined
          ? 0
          : rows.findIndex((row) => row.entityId === filters.after?.eid) + 1;
      return { rows: rows.slice(start, start + (filters.limit ?? 25)), totalCount: 130 - start };
    });

    const items = await collectEntities(
      "am",
      "",
      async () => (made) => entityItemOf(made, nameCatalogueOf({}), NOTE_CHARS_MAX),
    );

    expect(items).toHaveLength(130);
    expect(new Set(items.map((item) => item.id)).size).toBe(130);
    expect(seenAfter).toEqual([
      undefined,
      {
        etype: "category",
        elabel: "Label 099",
        eid: "00000000-0000-4000-8000-000000000099",
        efield: "name",
      },
    ]);
  });

  it("stops with the page's own failure and returns no partial work", async () => {
    let calls = 0;
    vi.mocked(listTranslations).mockImplementation(async () => {
      calls += 1;
      if (calls === 2) throw new Error("page two failed");
      return {
        rows: Array.from({ length: 100 }, (_, i) => untranslatedRow(`k${i}`)),
        totalCount: 300,
      };
    });

    await expect(collectUi("am", "")).rejects.toThrow("page two failed");
    expect(calls).toBe(2);
  });
});
