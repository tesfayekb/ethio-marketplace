import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import type { ReactNode } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import type { GuardFn } from "@/features/auth/mfa/use-step-up";
import { doorPermission } from "@/features/permissions/use-may-call";
import { en } from "@/i18n/locales/en";
import { ownValue } from "@/lib/own-key";
import { i18nStandIn } from "@/test/i18n-stand-in";

import type { NameItems, NameReadDeps } from "./name-catalogue";
import {
  aiTranslate,
  aiTranslateEntities,
  entityRowKey,
  entityRowSlug,
  listEntityTranslations,
  listTranslations,
  type AiTranslateResult,
  type EntityTranslationRow,
  type EntityType,
  type ListedTranslationRow,
} from "./translations-service";

/**
 * Lane LRT, item 1 — what a person meets when a name's context is read before a press: the bar and
 * a name row's button say that it is being read and wait, that it could not be read (the one
 * notice, with Retry) or that the role cannot read it — and send nothing in the last two; and an
 * interface text travels with its note and with where it is used.
 */
const seams = vi.hoisted(() => ({
  permissions: [] as string[],
  read: vi.fn(),
}));
vi.mock("@/i18n", async (original) => ({
  ...(await original<typeof import("@/i18n")>()),
  useI18n: () => ({ ...i18nStandIn((key: string) => ownValue(en, key)), language: "en" }),
}));
vi.mock("@tanstack/react-router", () => ({ useNavigate: () => vi.fn(), Link: () => null }));
vi.mock("@/lib/error-report", () => ({ reportBrowserFailure: vi.fn() }));
vi.mock("@/features/permissions/usePermissions", () => ({
  usePermissions: () => ({ permissions: seams.permissions, loading: false, error: null }),
}));
vi.mock("./name-catalogue", () => ({ readNameItems: seams.read }));
vi.mock("./translations-service", async (importOriginal) => ({
  ...(await importOriginal<typeof import("./translations-service")>()),
  listTranslations: vi.fn(),
  listEntityTranslations: vi.fn(),
  aiTranslate: vi.fn(),
  aiTranslateEntities: vi.fn(),
}));

import { AiBulkBar } from "./ai-bulk-bar";
import { EntityEditor } from "./data-scope";
import { entityItemOf, nameCatalogueOf } from "./name-context";
import { StringEditor } from "./strings-page";

const WORDS = {
  reading: "Reading the names' context…",
  failed: "The names' context could not be read, so nothing was sent.",
  refused:
    "Your role cannot read the categories, attributes or locations, so names cannot be sent with their context. Ask an administrator if you need access.",
} as const;
const WIDTHS = [360, 768, 1280] as const;
const widthBefore = window.innerWidth;
const CATEGORIES = doorPermission("admin_list_categories");

function wrapper({ children }: { children: ReactNode }) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
}
const guard: GuardFn = async (action) => action();
const noRead = { error: null, onRetry: () => {} };
const sent: AiTranslateResult = { done: 1, flagged: 0, failed: [], outcomes: [], unshaped: 0 };

const ID = "00000000-0000-4000-8000-000000000001";
const nameRow: EntityTranslationRow = {
  key: entityRowKey("category", ID, "name"),
  translationId: null,
  entityType: "category",
  entityId: ID,
  field: "name",
  label: "Coffee",
  identifier: "coffee",
  sourceValue: "Coffee",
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
const SLUG = entityRowSlug(nameRow);

const textRow: ListedTranslationRow = {
  key: "post.price.label",
  langCode: "sw",
  value: null,
  sourceValue: "Price",
  status: "untranslated",
  machine: false,
  flagged: false,
  flagNote: null,
  updatedBy: null,
  updatedAt: "2026-12-24T00:00:00Z",
  approvedBy: null,
  approvedAt: null,
  orphaned: false,
  context: "The label of the amount box, not a verb.",
  mark: "none",
  reasons: null,
};

/** The context's reader as the screen meets it: it answers by the caller's own door switch. */
const ready: NameItems = {
  kind: "ready",
  make: (row) =>
    entityItemOf(
      row,
      nameCatalogueOf({
        categories: [
          {
            id: "c-food",
            parentId: null,
            nameEn: "Food & Drinks",
            displayOrder: 1,
            secondaryParentNames: [],
          },
          {
            id: ID,
            parentId: "c-food",
            nameEn: "Coffee",
            displayOrder: 1,
            secondaryParentNames: [],
          },
        ],
      }),
      500,
    ),
};
const byDoor = async (_kinds: readonly EntityType[], deps: NameReadDeps): Promise<NameItems> =>
  deps.mayCall({ door: "admin_list_categories" }) ? ready : { kind: "refused" };

function atWidth(width: number) {
  Object.defineProperty(window, "innerWidth", { configurable: true, value: width });
}

function drawBar() {
  render(<AiBulkBar lang="sw" scope="entity" untranslated={1} guard={guard} countRead={noRead} />, {
    wrapper,
  });
}
async function pressBar() {
  fireEvent.click(screen.getByTestId("ai-bulk-start"));
  fireEvent.click(await screen.findByTestId("ai-bulk-confirm-run"));
}
function drawRow() {
  render(
    <EntityEditor
      row={nameRow}
      lang="sw"
      rtl={false}
      mayUpdate={false}
      mayApprove={false}
      mayMachine
      guard={guard}
    />,
    { wrapper },
  );
  return screen.getByRole("button", { name: "AI translate" });
}

beforeEach(() => {
  seams.permissions = [CATEGORIES];
  seams.read.mockReset();
  seams.read.mockImplementation(byDoor);
  vi.mocked(aiTranslate).mockReset();
  vi.mocked(aiTranslateEntities).mockReset();
  vi.mocked(aiTranslate).mockResolvedValue(sent);
  vi.mocked(aiTranslateEntities).mockResolvedValue(sent);
  vi.mocked(listEntityTranslations).mockReset();
  vi.mocked(listEntityTranslations).mockResolvedValue({ rows: [nameRow], totalCount: 1 });
  vi.mocked(listTranslations).mockReset();
  vi.mocked(listTranslations).mockResolvedValue({ rows: [textRow], totalCount: 1 });
});
afterEach(() => {
  cleanup();
  atWidth(widthBefore);
});

describe("the names' context at the bar and in a row's place (lane LRT)", () => {
  for (const width of WIDTHS) {
    it(`NXC-1 ${width}px the bar says the names' context is being read and waits; once read, each name is sent with its note uf:A14.28`, async () => {
      atWidth(width);
      let answer: ((items: NameItems) => void) | undefined;
      seams.read.mockImplementation(
        () =>
          new Promise<NameItems>((resolve) => {
            answer = resolve;
          }),
      );
      drawBar();
      const start = screen.getByTestId("ai-bulk-start");
      // Before the confirm's press nothing of the context is read: the button counts as today.
      expect(start).toBeEnabled();
      expect(seams.read).not.toHaveBeenCalled();
      await pressBar();

      const reading = await screen.findByTestId("ai-bulk-context-reading");
      expect(reading).toHaveAttribute("role", "status");
      expect(reading).toHaveTextContent(WORDS.reading);
      expect(start).toBeDisabled();
      expect(screen.getByTestId("ai-bulk-bar")).toHaveAttribute("data-run-state", "running");
      expect(aiTranslateEntities).not.toHaveBeenCalled();
      // The reader was asked once, for the kinds in hand.
      expect(seams.read).toHaveBeenCalledTimes(1);
      expect(seams.read.mock.calls[0]?.[0]).toEqual(["category"]);

      if (answer === undefined) throw new Error("the context's read was not started");
      answer(ready);
      await screen.findByTestId("ai-bulk-summary");
      expect(screen.queryByTestId("ai-bulk-context-reading")).toBeNull();
      expect(aiTranslateEntities).toHaveBeenCalledTimes(1);
      expect(vi.mocked(aiTranslateEntities).mock.calls[0]?.[0]).toEqual({
        lang: "sw",
        items: [
          {
            key: `category:${ID}:name`,
            source: "Coffee",
            type: "category",
            id: ID,
            field: "name",
            context: "under: Food & Drinks",
          },
        ],
      });
    });

    it(`NXC-2 ${width}px a context that could not be read is the one failure notice with Retry, and nothing is sent until a read answers uf:A14.28`, async () => {
      atWidth(width);
      seams.read.mockRejectedValueOnce(new TypeError("TypeError: Failed to fetch"));
      drawBar();
      await pressBar();

      const notice = await screen.findByTestId("ai-bulk-context-error");
      expect(notice).toHaveAttribute("role", "alert");
      expect(notice).toHaveTextContent(WORDS.failed);
      expect(aiTranslateEntities).not.toHaveBeenCalled();
      expect(screen.queryByTestId("ai-bulk-summary")).toBeNull();
      expect(screen.queryByTestId("ai-bulk-error")).toBeNull();
      expect(screen.queryByTestId("ai-bulk-context-reading")).toBeNull();

      fireEvent.click(screen.getByTestId("ai-bulk-context-error-retry"));
      await screen.findByTestId("ai-bulk-summary");
      expect(seams.read).toHaveBeenCalledTimes(2);
      expect(screen.queryByTestId("ai-bulk-context-error")).toBeNull();
      expect(aiTranslateEntities).toHaveBeenCalledTimes(1);
    });

    it(`NXC-3 ${width}px a role that cannot read the names' context is told so in its own sentence, and nothing is sent uf:A14.28`, async () => {
      atWidth(width);
      seams.permissions = [];
      drawBar();
      await pressBar();

      const refused = await screen.findByTestId("ai-bulk-context-refused");
      expect(refused).toHaveAttribute("role", "alert");
      expect(refused).toHaveTextContent(WORDS.refused);
      expect(aiTranslateEntities).not.toHaveBeenCalled();
      expect(screen.queryByTestId("ai-bulk-summary")).toBeNull();
      expect(screen.queryByTestId("ai-bulk-context-error")).toBeNull();
      expect(screen.queryByTestId("ai-bulk-error")).toBeNull();
      expect(screen.getByTestId("ai-bulk-start")).toBeEnabled();
    });

    it(`NXC-4 ${width}px a name row's button shows the same three states in the row's place: reading and waiting, the notice with Retry, the role's sentence uf:A14.28`, async () => {
      atWidth(width);
      // Reading: the button waits, nothing is sent; once read, the name goes with its note.
      let answer: ((items: NameItems) => void) | undefined;
      seams.read.mockImplementationOnce(
        () =>
          new Promise<NameItems>((resolve) => {
            answer = resolve;
          }),
      );
      const button = drawRow();
      fireEvent.click(button);
      const reading = await screen.findByTestId(`entity-context-reading-${SLUG}`);
      expect(reading).toHaveAttribute("role", "status");
      expect(reading).toHaveTextContent(WORDS.reading);
      expect(button).toBeDisabled();
      expect(aiTranslateEntities).not.toHaveBeenCalled();
      expect(seams.read.mock.calls[0]?.[0]).toEqual(["category"]);
      if (answer === undefined) throw new Error("the context's read was not started");
      answer(ready);
      await waitFor(() => expect(aiTranslateEntities).toHaveBeenCalledTimes(1));
      expect(vi.mocked(aiTranslateEntities).mock.calls[0]?.[0].items).toEqual([
        {
          key: `category:${ID}:name`,
          source: "Coffee",
          type: "category",
          id: ID,
          field: "name",
          context: "under: Food & Drinks",
        },
      ]);
      expect(screen.queryByTestId(`entity-context-reading-${SLUG}`)).toBeNull();
      cleanup();

      // Not read: the one notice with Retry in the row's place; Retry reads again and then sends.
      vi.mocked(aiTranslateEntities).mockClear();
      seams.read.mockRejectedValueOnce(new TypeError("TypeError: Failed to fetch"));
      fireEvent.click(drawRow());
      const notice = await screen.findByTestId(`entity-context-error-${SLUG}`);
      expect(notice).toHaveAttribute("role", "alert");
      expect(notice).toHaveTextContent(WORDS.failed);
      expect(aiTranslateEntities).not.toHaveBeenCalled();
      expect(screen.queryByTestId(`entity-saved-${SLUG}`)).toBeNull();
      expect(screen.queryByTestId(`entity-error-${SLUG}`)).toBeNull();
      fireEvent.click(screen.getByTestId(`entity-context-error-${SLUG}-retry`));
      await waitFor(() => expect(aiTranslateEntities).toHaveBeenCalledTimes(1));
      expect(screen.queryByTestId(`entity-context-error-${SLUG}`)).toBeNull();
      cleanup();

      // Refused: the role's own sentence; nothing is sent.
      vi.mocked(aiTranslateEntities).mockClear();
      seams.permissions = [];
      const refusedButton = drawRow();
      fireEvent.click(refusedButton);
      const refused = await screen.findByTestId(`entity-context-refused-${SLUG}`);
      expect(refused).toHaveAttribute("role", "alert");
      expect(refused).toHaveTextContent(WORDS.refused);
      expect(aiTranslateEntities).not.toHaveBeenCalled();
      expect(screen.queryByTestId(`entity-saved-${SLUG}`)).toBeNull();
      expect(refusedButton).toBeEnabled();
    });

    it(`NXC-5 ${width}px an interface text travels with its note and with where it is used: from the bulk run and from the row's button uf:A14.28`, async () => {
      atWidth(width);
      const long = "x".repeat(81);
      const item = {
        key: "post.price.label",
        source: "Price",
        context: "The label of the amount box, not a verb.",
        usedOn: ["/post", "/admin/listings"],
      };

      render(
        <AiBulkBar
          lang="sw"
          untranslated={1}
          guard={guard}
          countRead={noRead}
          usage={{ "post.price.label": ["/post", long, "/admin/listings"] }}
        />,
        { wrapper },
      );
      await pressBar();
      await screen.findByTestId("ai-bulk-summary");
      expect(vi.mocked(aiTranslate).mock.calls).toEqual([[{ lang: "sw", items: [item] }]]);
      // An interface run reads no names' context.
      expect(seams.read).not.toHaveBeenCalled();
      cleanup();

      vi.mocked(aiTranslate).mockClear();
      render(
        <StringEditor
          row={textRow}
          lang="sw"
          rtl={false}
          mayUpdate={false}
          mayApprove={false}
          mayMachine
          mayManage={false}
          usedOn={["/post", long, "/admin/listings"]}
          guard={guard}
          saved={false}
          onSaved={vi.fn()}
        />,
        { wrapper },
      );
      fireEvent.click(screen.getByRole("button", { name: "AI translate" }));
      await waitFor(() => expect(aiTranslate).toHaveBeenCalledTimes(1));
      expect(vi.mocked(aiTranslate).mock.calls[0]?.[0]).toEqual({ lang: "sw", items: [item] });
    });
  }
});
