import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, cleanup, screen, waitFor, within } from "@testing-library/react";
import type { ReactNode } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import type { TableFilter } from "@/components/shell/table-filters";
import { forgetTableViewsForTests } from "@/components/shell/table-view-store";
import { tableViewTestShell } from "@/components/shell/table-view-test-shell";
import { renderPanel as render } from "@/components/ui/dialog-parts-test-render";
import type { GuardFn } from "@/features/auth/mfa/use-step-up";
import { doorPermission } from "@/features/permissions/use-may-call";
import type { MessageKey } from "@/i18n/types";
import { am } from "@/i18n/locales/am";
import { en } from "@/i18n/locales/en";
import { ownValue } from "@/lib/own-key";
import { i18nStandIn } from "@/test/i18n-stand-in";

import { CONSOLE_CHECK_CODES } from "./translation-codes";
import { checkReasonKey } from "./translation-codes-words";
import type {
  EntityTranslationFilters,
  EntityTranslationRow,
  ListedTranslationRow,
  TranslationFilters,
  TranslationMarks,
} from "./translations-service";

const state = vi.hoisted(() => ({
  permissions: [] as string[],
  language: "en",
  navigate: vi.fn(),
  filters: vi.fn(),
  strings: vi.fn(),
  entities: vi.fn(),
  stringRows: [] as unknown[],
  entityRows: [] as unknown[],
}));
vi.mock("@/i18n", async (original) => ({
  ...(await original<typeof import("@/i18n")>()),
  useI18n: () => ({
    ...i18nStandIn(
      (key: string) => ownValue(state.language === "am" ? am : en, key),
      state.language,
    ),
    language: state.language,
  }),
}));
vi.mock("@tanstack/react-router", async (original) => ({
  ...(await original<typeof import("@tanstack/react-router")>()),
  useNavigate: () => state.navigate,
  Link: () => null,
}));
vi.mock("@/features/permissions/usePermissions", () => ({
  usePermissions: () => ({ permissions: state.permissions, loading: false, error: null }),
}));
vi.mock("@/features/auth/mfa/step-up-gate", () => ({
  StepUpGate: ({ children }: { children: (guard: GuardFn) => ReactNode }) =>
    children(async (action) => action()),
}));
vi.mock("@/components/shell/filter-chips", () => ({
  FilterChips: () => null,
  FiltersButton: (props: { filters: readonly TableFilter[] }) => {
    state.filters(props.filters);
    return null;
  },
}));
vi.mock("./translations-service", async (original) => ({
  ...(await original<typeof import("./translations-service")>()),
  listTranslations: async (filters: TranslationFilters) => {
    state.strings(filters);
    return { rows: state.stringRows, totalCount: state.stringRows.length };
  },
  listEntityTranslations: async (filters: EntityTranslationFilters) => {
    state.entities(filters);
    return { rows: state.entityRows, totalCount: state.entityRows.length };
  },
  listLanguages: async () => [
    {
      code: "am",
      nameEn: "Amharic",
      nameNative: "Amharic",
      rtl: false,
      isBase: false,
      enabledAdmin: true,
      enabledPublic: false,
      sort: 1,
      aiApproval: false,
      aiApprovalShutAt: null,
      aiTest: null,
    },
  ],
  listTranslationStats: async () => [],
  listEntityTranslationStats: async () => [],
}));
vi.mock("./use-translations", async (original) => ({
  ...(await original<typeof import("./use-translations")>()),
  useUsageMap: () => ({ data: undefined, error: null, isLoading: false }),
}));
import { AdminTranslationsStringsPage } from "./strings-page";

const LIST = doorPermission("admin_list_translations");
const ENTITY_LIST = doorPermission("admin_list_entity_translations");

const HELD_ALL: TranslationMarks["reasons"] = {
  passed: false,
  codes: [...CONSOLE_CHECK_CODES],
  review: "tone",
};

function stringRow(key: string, over: Partial<ListedTranslationRow>): ListedTranslationRow {
  return {
    key,
    langCode: "am",
    value: `value ${key}`,
    sourceValue: `source ${key}`,
    status: "approved",
    machine: true,
    flagged: false,
    flagNote: null,
    updatedBy: null,
    updatedAt: "2026-12-08T10:00:00Z",
    approvedBy: null,
    approvedAt: "2026-12-08T11:00:00Z",
    orphaned: false,
    context: "",
    mark: "none",
    reasons: null,
    ...over,
  };
}

function entityRow(id: string, over: Partial<EntityTranslationRow>): EntityTranslationRow {
  const entityId = `00000000-0000-4000-8000-00000000000${id}`;
  return {
    key: `category:${entityId}:name`,
    translationId: null,
    entityType: "category",
    entityId,
    field: "name",
    label: `Label ${id}`,
    identifier: null,
    sourceValue: `source ${id}`,
    value: `value ${id}`,
    status: "approved",
    machine: true,
    flagged: false,
    flagNote: null,
    updatedBy: null,
    updatedAt: null,
    approvedBy: null,
    approvedAt: null,
    mark: "none",
    reasons: null,
    ...over,
  };
}

/** The five texts both pages show: each mark, a held text with every code, an unknown code. */
const KINDS = [
  { name: "person", status: "approved", mark: "person", reasons: null },
  { name: "ai", status: "approved", mark: "ai", reasons: null },
  { name: "waiting", status: "machine", mark: "none", reasons: HELD_ALL },
  { name: "unknown", status: "approved", mark: "unknown", reasons: null },
  {
    name: "outside",
    status: "machine",
    mark: "none",
    reasons: { passed: false, codes: ["outside"], review: null },
  },
  {
    name: "passed",
    status: "machine",
    mark: "none",
    reasons: { passed: true, codes: [], review: "ok" },
  },
] as const satisfies readonly ({ name: string } & Pick<
  ListedTranslationRow,
  "status" | "mark" | "reasons"
>)[];

const PAGES = [
  {
    page: "interface",
    search: {},
    mark: (name: string) => `string-mark-k-${name}`,
    held: (name: string) => `string-held-k-${name}`,
    filterId: "strings-mark-filter",
    reads: () => state.strings,
  },
  {
    page: "catalogue",
    search: { scope: "data" },
    mark: (name: string) => `entity-mark-category-${idOf(name)}-name`,
    held: (name: string) => `entity-held-category-${idOf(name)}-name`,
    filterId: "data-mark-filter",
    reads: () => state.entities,
  },
] as const;

function idOf(name: string): string {
  return `00000000-0000-4000-8000-00000000000${KINDS.findIndex((kind) => kind.name === name)}`;
}

function draw(search: { scope?: string; mark?: string }) {
  const Shell = tableViewTestShell("translation-mark-states");
  return render(
    <QueryClientProvider
      client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}
    >
      <Shell>
        <AdminTranslationsStringsPage lang="am" search={search} />
      </Shell>
    </QueryClientProvider>,
  );
}

/** The table and its card twin draw each row; every copy must say the same, so the first is read. */
async function drawn(id: string): Promise<HTMLElement> {
  const copies = await screen.findAllByTestId(id);
  const first = copies[0];
  if (first === undefined) throw new Error(`nothing drawn as ${id}`);
  for (const copy of copies) expect(copy.textContent).toBe(first.textContent);
  return first;
}

function markFilter(id: string): TableFilter {
  const calls = state.filters.mock.calls as [readonly TableFilter[]][];
  const last = [...calls]
    .reverse()
    .find(([filters]) => filters.some((filter) => filter.id === id))?.[0];
  const found = last?.find((filter) => filter.id === id);
  if (found === undefined) throw new Error(`no filter ${id}`);
  return found;
}

beforeEach(() => {
  localStorage.clear();
  forgetTableViewsForTests();
  state.permissions = [LIST, ENTITY_LIST];
  state.language = "en";
  state.navigate.mockReset();
  state.filters.mockReset();
  state.strings.mockReset();
  state.entities.mockReset();
  state.stringRows = KINDS.map(({ name, ...kind }) => stringRow(`k.${name}`, kind));
  state.entityRows = KINDS.map(({ name, ...kind }) => entityRow(idOf(name).slice(-1), kind));
});
afterEach(() => {
  cleanup();
  localStorage.clear();
  forgetTableViewsForTests();
  Object.defineProperty(window, "innerWidth", { configurable: true, value: 1024 });
});

for (const width of [360, 768, 1280] as const)
  for (const language of ["en", "am"] as const)
    for (const { page, search, mark, held, filterId, reads } of PAGES)
      describe(`the marks on the ${page} page at ${width}px ${language} (LTR-2)`, () => {
        const word = (key: MessageKey) => ownValue(language === "am" ? am : en, key) ?? "";
        beforeEach(() => {
          state.language = language;
          Object.defineProperty(window, "innerWidth", { configurable: true, value: width });
        });

        it(`MRK-1 ${width}px ${language} ${page}: approved by a person, by the AI, machine output waiting, and an unknown mark said uf:A14.19`, async () => {
          draw(search);
          for (const [name, key] of [
            ["person", "admin.translations.mark.person"],
            ["ai", "admin.translations.mark.ai"],
            ["waiting", "admin.translations.mark.waiting"],
            ["unknown", "admin.translations.mark.unknown"],
            ["passed", "admin.translations.mark.waiting"],
          ] as const)
            expect((await drawn(mark(name))).textContent).toBe(word(key));
        });

        it(`MRK-2 ${width}px ${language} ${page}: a held text says why, a line per code and one for the review word; a passed text says none uf:A14.20`, async () => {
          draw(search);
          const reasons = await drawn(held("waiting"));
          expect(within(reasons).getByText(word("admin.translations.mark.held"))).toBeTruthy();
          expect(
            within(reasons)
              .getAllByTestId(`${held("waiting")}-code`)
              .map((line) => line.textContent),
          ).toEqual(CONSOLE_CHECK_CODES.map((code) => word(checkReasonKey(code))));
          expect(within(reasons).getByTestId(`${held("waiting")}-review`).textContent).toBe(
            word("admin.translations.mark.review.tone"),
          );
          for (const name of ["person", "ai", "unknown", "passed"])
            expect(screen.queryAllByTestId(held(name)), name).toEqual([]);
        });

        it(`MRK-3 ${width}px ${language} ${page}: a code outside the console's list reads as the fixed line, and a missing review word is said uf:A14.20`, async () => {
          draw(search);
          const reasons = await drawn(held("outside"));
          expect(within(reasons).getByTestId(`${held("outside")}-code`).textContent).toBe(
            word("admin.translations.mark.code.outside"),
          );
          expect(within(reasons).getByTestId(`${held("outside")}-review`).textContent).toBe(
            word("admin.translations.mark.review.none"),
          );
        });

        it(`MRK-4 ${width}px ${language} ${page}: the filter by who approved offers all, the AI and a person, reads the address and writes it uf:A14.21`, async () => {
          for (const [address, sent] of [
            [undefined, "all"],
            ["ai", "ai"],
            ["person", "person"],
            ["robot", "all"],
          ] as const) {
            const read = reads();
            read.mockClear();
            // The route drops a value it does not know; the page reads anything else as all.
            draw({ ...search, ...(address === undefined ? {} : { mark: address }) });
            await waitFor(() => expect(read).toHaveBeenCalled());
            expect(read.mock.calls.at(-1)?.[0]).toMatchObject({ mark: sent });
            const filter = markFilter(filterId);
            expect(filter).toMatchObject({
              name: word("admin.translations.mark.filter"),
              allLabel: word("prim.table.all"),
            });
            if (filter.kind !== "select") throw new Error("the filter is a select");
            expect(filter.options).toEqual([
              { value: "ai", label: word("admin.translations.mark.filter.ai") },
              { value: "person", label: word("admin.translations.mark.filter.person") },
            ]);
            expect(filter.value).toEqual(sent === "all" ? [] : [sent]);
            cleanup();
          }
          draw(search);
          await waitFor(() => expect(reads()).toHaveBeenCalled());
          for (const [choice, written] of [
            [["person"], { mark: "person" }],
            [[], {}],
          ] as const) {
            state.navigate.mockClear();
            const filter = markFilter(filterId);
            if (filter.kind !== "select") throw new Error("the filter is a select");
            act(() => filter.onChange([...choice]));
            await waitFor(() => expect(state.navigate).toHaveBeenCalled());
            const sentSearch = (state.navigate.mock.calls.at(-1)?.[0] as { search: object }).search;
            expect(sentSearch).toEqual({ ...search, ...written });
          }
        });
      });
