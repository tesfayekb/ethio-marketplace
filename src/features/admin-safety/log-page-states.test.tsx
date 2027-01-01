import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { cleanup, fireEvent, screen, waitFor, within } from "@testing-library/react";
import type { ReactNode } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { sectionById, type AdminSectionId } from "@/features/admin/sections";
import { renderPanel as render } from "@/components/ui/dialog-parts-test-render";
import { forgetTableViewsForTests } from "@/components/shell/table-view-store";
import { tableViewTestShell } from "@/components/shell/table-view-test-shell";
import { doorPermission } from "@/features/permissions/use-may-call";
import { en } from "@/i18n/locales/en";
import { am } from "@/i18n/locales/am";
import { ownValue } from "@/lib/own-key";
import { i18nStandIn } from "@/test/i18n-stand-in";
import { formatDate, formatNumber } from "@/lib/format";

const state = vi.hoisted(() => ({
  rpc: vi.fn(),
  language: "en",
  permissions: [] as string[],
  error: null as unknown,
  every: vi.fn(),
}));
vi.mock("@/i18n", async (original) => ({
  ...(await original<typeof import("@/i18n")>()),
  useI18n: () => ({
    ...i18nStandIn((key) => ownValue(state.language === "en" ? en : am, key), state.language),
    publicLanguages: [{ code: "om", name_native: "Afaan Oromo" }],
  }),
  useStringsLayers: () => ({ state: "ready" }),
}));
vi.mock("@/features/admin/admin-context", () => ({
  useAdminShellIfAny: () => ({
    mayOpenSection: () => true,
    sectionPath: (section: AdminSectionId) => sectionById(section).path,
  }),
}));
vi.mock("@/lib/supabase-door", () => ({
  rpc: (name: string, args?: unknown) => state.rpc(name, args),
}));
vi.mock("@/features/permissions/usePermissions", () => ({
  usePermissions: () => ({ permissions: state.permissions, loading: false, error: state.error }),
}));
vi.mock("@tanstack/react-router", async (original) => ({
  ...(await original<typeof import("@tanstack/react-router")>()),
  useRouterState: ({ select }: { select: (s: { matches: unknown[] }) => unknown }) =>
    select({ matches: [] }),
  Link: ({
    to,
    params,
    search,
    children,
    ...rest
  }: {
    to: string;
    params?: { listingId: string };
    search?: { ad?: string };
    children: ReactNode;
  }) => (
    <a
      href={
        (params === undefined ? to : to.replace("$listingId", params.listingId)) +
        (search?.ad === undefined ? "" : `?ad=${search.ad}`)
      }
      {...rest}
    >
      {children}
    </a>
  ),
}));
import { SafetyLogPage } from "./log-page";

const AD = "11111111-1111-4111-8111-111111111111";
const AT = "2026-11-26T12:00:00Z";
// Synthetic contract answers, never sampled production verdicts or private dial values.
function verdict(id = "one", over: Record<string, unknown> = {}) {
  return {
    id,
    listing_id: AD,
    title: "Synthetic test ad",
    pass: "rules",
    decision: "pass",
    codes: [],
    language: "en",
    blocked: false,
    rules_version: null,
    model: null,
    at: AT,
    job_outcome: "none",
    ...over,
  };
}
const word = (key: string) => ownValue(state.language === "en" ? en : am, key) ?? key;
function draw(ad?: string) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  const Shell = tableViewTestShell("log-test");
  render(
    <Shell>
      <QueryClientProvider client={client}>
        <SafetyLogPage {...(ad === undefined ? {} : { ad })} onEveryAd={state.every} />
      </QueryClientProvider>
    </Shell>,
  );
  return client;
}
const next = () => screen.getByRole("button", { name: word("prim.table.next") });
const previous = () => screen.getByRole("button", { name: word("prim.table.previous") });
const textOf = async (id: string) =>
  (await screen.findAllByTestId(`safety-log-row-${id}`))
    .map((row) => row.textContent ?? "")
    .join(" ");
const widthBefore = window.innerWidth;
beforeEach(() => {
  state.language = "en";
  state.error = null;
  state.rpc.mockReset();
  state.every.mockReset();
  state.permissions = [
    doorPermission("admin_screening_log"),
    doorPermission("admin_listing_detail"),
  ];
  state.rpc.mockResolvedValue({ data: { rows: [verdict()], more: false }, error: null });
  localStorage.clear();
  forgetTableViewsForTests();
});
afterEach(() => {
  cleanup();
  localStorage.clear();
  forgetTableViewsForTests();
  Object.defineProperty(window, "innerWidth", { configurable: true, value: widthBefore });
});

describe("SAF-L decision log answers", () => {
  for (const width of [360, 768, 1280])
    for (const language of ["en", "am"]) {
      it(`SAF-L1 ${width}px ${language} filled log owns its heading, table kit, current tab and card title without a total uf:A36.1 uf:A36.2`, async () => {
        state.language = language;
        Object.defineProperty(window, "innerWidth", { configurable: true, value: width });
        draw();
        await textOf("one");
        expect(
          within(screen.getByTestId("safety-log-header")).getByRole("heading", {
            name: word("admin.section.safetyLog.title"),
            level: 1,
          }),
        ).toBeInTheDocument();
        expect(screen.getByRole("link", { name: word("admin.safety.tabs.log") })).toHaveAttribute(
          "aria-current",
          "page",
        );
        expect(
          screen.getByRole("link", { name: word("admin.safety.tabs.exceptions") }),
        ).toHaveAttribute("href", "/admin/safety/exceptions");
        expect(screen.getByTestId("safety-log-order")).toHaveTextContent(
          word("admin.safety.log.newest"),
        );
        const toolbar = screen.getByTestId("safety-log-toolbar");
        for (const key of ["prim.table.filters", "prim.table.columns", "prim.guide.open"])
          expect(within(toolbar).getByRole("button", { name: word(key) })).toBeInTheDocument();
        expect(previous()).toBeDisabled();
        expect(next()).toBeDisabled();
        expect(screen.queryByTestId("safety-log-total")).toBeNull();
        expect(await textOf("one")).toContain(formatDate("dayTime", AT, language));
        fireEvent.click(screen.getByTestId("safety-log-columns"));
        const panel = await screen.findByTestId("safety-log-columns-panel");
        expect(within(panel).getByTestId("safety-log-columns-when")).toBeChecked();
        expect(within(panel).getByTestId("safety-log-columns-when")).toBeDisabled();
        const column = within(panel).getByTestId("safety-log-columns-model");
        fireEvent.click(column);
        expect(column).not.toBeChecked();
        fireEvent.click(within(panel).getByTestId("safety-log-columns-done"));
        await waitFor(() => expect(screen.queryByTestId("safety-log-columns-panel")).toBeNull());
        fireEvent.click(within(toolbar).getByRole("button", { name: word("prim.guide.open") }));
        const guide = await screen.findByRole("dialog");
        await waitFor(() => expect(guide).toHaveTextContent(word("admin.safety.log.guide.what")));
        expect(guide).toHaveTextContent(word("admin.safety.log.guide.how"));
        expect(
          within(guide).getByRole("link", { name: word("admin.safety.log.guide.next") }),
        ).toHaveAttribute("href", "/admin/safety/exceptions");
      });
      it(`SAF-L2 ${width}px ${language} loading, empty and failed read with Retry draw their own answers uf:A36.3`, async () => {
        state.language = language;
        Object.defineProperty(window, "innerWidth", { configurable: true, value: width });
        state.rpc.mockReturnValue(new Promise(() => {}));
        draw();
        expect(screen.getByTestId("safety-log-loading")).toHaveTextContent(word("common.loading"));
        expect(screen.queryByRole("button", { name: word("prim.table.next") })).toBeNull();
        cleanup();
        state.rpc.mockResolvedValue({ data: { rows: [], more: false }, error: null });
        draw();
        expect(await screen.findByTestId("safety-log-empty")).toHaveTextContent(
          word("admin.safety.log.empty"),
        );
        expect(next()).toBeDisabled();
        cleanup();
        state.rpc.mockResolvedValueOnce({
          data: null,
          error: { message: "rateLimited", code: "P0D01" },
        });
        draw();
        const failed = await screen.findByTestId("data-table-error");
        expect(failed).toHaveTextContent(word("failure.rateLimitedSoon"));
        const retry = within(failed).getByRole("button", { name: word("common.retry") });
        state.rpc.mockResolvedValue({
          data: { rows: [verdict("retry")], more: false },
          error: null,
        });
        fireEvent.click(retry);
        await textOf("retry");
        expect(screen.queryByTestId("data-table-error")).toBeNull();
      });
      it(`SAF-L3 ${width}px ${language} every pass, decision and outcome, languages, block and missing fields are named uf:A36.4`, async () => {
        state.language = language;
        Object.defineProperty(window, "innerWidth", { configurable: true, value: width });
        const passes = ["rules", "first", "second", "appeal", "person"];
        const decisions = ["pass", "reduce", "refuse", "hold", null];
        const outcomes = ["applied", "shadow", "none", "applied", "shadow"];
        const languages = ["en", "am", "om", "xx", null];
        state.rpc.mockResolvedValue({
          data: {
            rows: passes.map((pass, i) =>
              verdict(`words-${i}`, {
                pass,
                decision: decisions[i],
                job_outcome: outcomes[i],
                language: languages[i],
                blocked: i % 2 === 0,
                codes: [{ code: "synthetic_code", box: "title", evidence: "plain evidence" }],
                rules_version: i === 0 ? "synthetic rules" : null,
                model: i === 0 ? "synthetic model" : null,
              }),
            ),
            more: false,
          },
          error: null,
        });
        draw();
        for (const [i, pass] of passes.entries()) {
          const text = await textOf(`words-${i}`);
          expect(text).toContain(word(`admin.safety.log.pass.${pass}`));
          expect(text).toContain(word(`admin.safety.log.decision.${decisions[i] ?? "none"}`));
          expect(text).toContain(word(`admin.safety.log.outcome.${outcomes[i]}`));
          expect(text).toContain(
            word(i % 2 === 0 ? "admin.safety.log.blocked.yes" : "admin.safety.log.blocked.no"),
          );
          expect(text).toContain("synthetic_code");
          expect(text).toContain("title");
          expect(text).toContain("plain evidence");
          expect(text).toContain(i === 0 ? "synthetic rules" : word("admin.safety.log.none"));
          expect(text).toContain(i === 0 ? "synthetic model" : word("admin.safety.log.none"));
          expect(text).toContain(
            [
              word("legal.lang.en"),
              word("legal.lang.am"),
              "Afaan Oromo",
              "xx",
              word("admin.safety.log.language.none"),
            ][i] ?? "missing language",
          );
        }
      });
      it(`SAF-L4 ${width}px ${language} risk key absent removes its column, answered null is None, synthetic number is formatted uf:A36.5`, async () => {
        state.language = language;
        Object.defineProperty(window, "innerWidth", { configurable: true, value: width });
        draw();
        await textOf("one");
        fireEvent.click(screen.getByTestId("safety-log-columns"));
        expect(screen.queryByTestId("safety-log-columns-risk")).toBeNull();
        cleanup();
        const synthetic = 17 / 100;
        state.rpc.mockResolvedValue({
          data: {
            rows: [
              verdict("null", {
                risk: null,
                rules_version: "synthetic rules",
                model: "synthetic model",
                job_outcome: "applied",
              }),
              verdict("number", { risk: synthetic }),
            ],
            more: false,
          },
          error: null,
        });
        draw();
        expect(await textOf("null")).toContain(word("admin.safety.log.none"));
        expect(await textOf("number")).toContain(formatNumber(synthetic, language, "exact"));
        fireEvent.click(screen.getByTestId("safety-log-columns"));
        expect(await screen.findByTestId("safety-log-columns-risk")).toBeChecked();
      });
    }
  it("SAF-L10 a failed permission read draws its failure and never starts the log; no ad permission draws no Open ad uf:A36.10", async () => {
    state.error = new Error("permission read failed");
    state.permissions = [];
    draw();
    expect(screen.getByTestId("safety-log-permissions-error")).toBeInTheDocument();
    expect(state.rpc).not.toHaveBeenCalled();
    cleanup();
    state.error = null;
    state.permissions = [doorPermission("admin_screening_log")];
    draw(AD);
    await textOf("one");
    expect(screen.queryByRole("link", { name: word("admin.safety.exceptions.openAd") })).toBeNull();
    expect(
      screen.getByRole("button", { name: word("admin.safety.log.everyAd") }),
    ).toBeInTheDocument();
  });
  for (const width of [360, 768, 1280])
    for (const language of ["en", "am"]) {
      it(`SAF-L12 ${width}px ${language} the ad cell draws its title, then its id as a quiet line; a row without a title is a failed read uf:A36.12`, async () => {
        state.language = language;
        Object.defineProperty(window, "innerWidth", { configurable: true, value: width });
        const long = "A long synthetic test ad title that runs past a phone's narrow cell "
          .repeat(3)
          .trim();
        state.rpc.mockResolvedValue({
          data: {
            rows: [verdict("one", { title: long }), verdict("two", { title: "የሙከራ ማስታወቂያ" })],
            more: false,
          },
          error: null,
        });
        draw();
        await textOf("one");
        for (const [id, title] of [
          ["one", long],
          ["two", "የሙከራ ማስታወቂያ"],
        ] as const) {
          const row = screen.getAllByTestId(`safety-log-row-${id}`).filter((r) => r.isConnected)[0];
          if (!row) throw new Error(`row ${id} not drawn`);
          const titleLine = within(row).getByTestId("safety-log-ad-title");
          const idLine = within(row).getByTestId("safety-log-ad-id");
          expect(titleLine).toHaveTextContent(title);
          expect(idLine).toHaveTextContent(AD);
          expect(
            titleLine.compareDocumentPosition(idLine) & Node.DOCUMENT_POSITION_FOLLOWING,
          ).toBeTruthy();
          expect(
            within(row).getByRole("link", { name: word("admin.safety.exceptions.openAd") }),
          ).toHaveAttribute("data-testid", `safety-log-ad-${id}`);
        }
        cleanup();
        const { title: _title, ...untitled } = verdict("three");
        state.rpc.mockResolvedValue({ data: { rows: [untitled], more: false }, error: null });
        draw();
        expect(await screen.findByTestId("data-table-error")).toBeInTheDocument();
        expect(screen.queryByTestId("safety-log-ad-title")).toBeNull();
      });
    }
});
