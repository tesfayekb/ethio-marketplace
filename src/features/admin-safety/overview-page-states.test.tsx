import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import type { ReactNode } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { doorPermission } from "@/features/permissions/use-may-call";
import { en } from "@/i18n/locales/en";
import { formatNumber } from "@/lib/format";
import { ownValue } from "@/lib/own-key";
import { formatCountryName } from "@/lib/reader-locale";
import { fill } from "@/lib/refusal";
import { i18nStandIn } from "@/test/i18n-stand-in";

import { OVERVIEW_ANSWER } from "./overview-answer.fixture";

const state = vi.hoisted(() => ({
  rpc: vi.fn(),
  permissions: [] as string[],
}));
vi.mock("@/i18n", async (original) => ({
  ...(await original<typeof import("@/i18n")>()),
  useI18n: () => i18nStandIn((key: string) => ownValue(en, key), "en"),
}));
vi.mock("@/lib/supabase-door", () => ({
  rpc: (name: string, args?: unknown) => state.rpc(name, args),
}));
vi.mock("@/features/permissions/usePermissions", () => ({
  usePermissions: () => ({ permissions: state.permissions, loading: false, error: null }),
}));
vi.mock("@tanstack/react-router", async (original) => ({
  ...(await original<typeof import("@tanstack/react-router")>()),
  useNavigate: () => vi.fn(),
  Link: ({ to, children, ...rest }: { to: string; children: ReactNode }) => (
    <a href={to} {...rest}>
      {children}
    </a>
  ),
}));

import { SafetyOverviewPage } from "./overview-page";

const word = (key: string) => ownValue(en, key) ?? key;
const EMPTY = {
  ...OVERVIEW_ANSWER,
  jobs_waiting: [],
  jobs_failed: { count: 0, rows: [] },
  decided_1d: [],
  decided_7d: [],
  automatic_7d: 0,
  person_7d: 0,
  automatic_share_7d: null,
  held: { count: 0, oldest_seconds: null },
  blocked_1d: 0,
  switches: { site: false, markets: [] },
};

function answer(result: unknown) {
  state.rpc.mockImplementation(async (name: string) =>
    name === "admin_screening_overview"
      ? typeof result === "function"
        ? result()
        : result
      : { data: null, error: { message: `unexpected ${name}` } },
  );
}

function draw() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={client}>
      <SafetyOverviewPage />
    </QueryClientProvider>,
  );
}

const WIDTHS = [360, 768, 1280] as const;

describe.each(WIDTHS)("SAF-O the Overview at %ipx", (width) => {
  beforeEach(() => {
    window.innerWidth = width;
    window.dispatchEvent(new Event("resize"));
    state.rpc.mockReset();
    state.permissions = [doorPermission("admin_screening_overview")];
  });
  afterEach(cleanup);

  it("SAF-O1 loading draws the loading line until the read answers uf:A31.2", async () => {
    answer(() => new Promise(() => undefined));
    draw();
    expect(await screen.findByTestId("safety-overview-loading")).toBeInTheDocument();
  });

  it("SAF-O2 the read's answer is drawn tile by tile, with the tabs and the failed table's whole kit uf:A31.3 uf:A31.4", async () => {
    answer({ data: OVERVIEW_ANSWER, error: null });
    draw();
    const held = await screen.findByTestId("safety-overview-held");
    expect(held.textContent).toContain("2");
    expect(screen.getByTestId("safety-overview-switch-site")).toHaveTextContent(
      fill(word("admin.safety.overview.marketsOnCount"), {
        on: formatNumber(1, "en"),
        total: formatNumber(1, "en"),
      }),
    );
    expect(screen.getByTestId("safety-overview-pass-marks").textContent).toContain(
      word("admin.safety.overview.passMarksUnset"),
    );
    expect(screen.getByTestId("safety-overview-share").textContent).toContain(
      fill(word("admin.safety.overview.shareValue"), {
        percent: formatNumber(0.75, "en", "percent"),
        automatic: "6",
        person: "2",
      }),
    );
    expect(screen.getByTestId("safety-overview-blocked").textContent).toContain("1");
    expect(screen.getByTestId("safety-overview-market-ZZ")).toHaveAttribute("data-on", "1");
    expect(screen.getByTestId("safety-overview-market-ZZ")).toHaveTextContent(
      formatCountryName("ZZ", "en"),
    );
    expect(screen.getByTestId("safety-overview-ai-link")).toHaveAttribute("href", "/admin/ai");
    expect(screen.getByTestId("safety-tab-overview")).toHaveAttribute("aria-current", "page");
    expect(screen.getByTestId("safety-tab-dials")).toHaveAttribute("href", "/admin/safety/dials");
    expect(screen.getByTestId("safety-overview-waiting-rules-under_1m")).toHaveTextContent(
      fill(word("admin.safety.overview.waitingBand"), {
        band: word("admin.safety.overview.band.under1m"),
        count: "3",
      }),
    );
    expect(screen.getByTestId("safety-overview-failed-toolbar")).toBeInTheDocument();
    expect(screen.getByTestId("safety-overview-failed-columns")).toBeInTheDocument();
    expect(screen.getByTestId("safety-overview-failed-pagination")).toBeInTheDocument();
    expect(screen.getByTestId("admin-safety-overview-failed-guide")).toBeInTheDocument();
  });

  it("SAF-O3 a failed job draws its code in the AI log's words, or the no-cause words; there is no Show all uf:A31.5", async () => {
    answer({ data: OVERVIEW_ANSWER, error: null });
    draw();
    const id = "00000000-0000-4000-8000-000000000001";
    const [text] = await screen.findAllByTestId(`safety-overview-failed-text-${id}`);
    expect(text?.textContent).toBe(word("admin.ai.log.outcome.providerError"));
    expect(text?.querySelector("b")).toBeNull();
    expect(text?.querySelector("a")).toBeNull();
    expect(screen.queryByTestId(`safety-overview-failed-more-${id}`)).toBeNull();
    cleanup();
    answer({
      data: {
        ...OVERVIEW_ANSWER,
        jobs_failed: {
          count: 1,
          rows: [{ ...OVERVIEW_ANSWER.jobs_failed.rows[0], failure: null }],
        },
      },
      error: null,
    });
    draw();
    const [none] = await screen.findAllByTestId(`safety-overview-failed-text-${id}`);
    expect(none).toHaveTextContent(word("admin.safety.overview.failureNoneRecorded"));
  });

  it("SAF-O4 an answered empty overview reads zeros and says each list is empty uf:A31.6", async () => {
    answer({ data: EMPTY, error: null });
    draw();
    expect(await screen.findByTestId("safety-overview-waiting-empty")).toHaveTextContent(
      word("admin.safety.overview.waitingNone"),
    );
    expect(screen.getByTestId("safety-overview-failed-empty")).toHaveTextContent(
      word("admin.safety.overview.failedNone"),
    );
    expect(screen.getByTestId("safety-overview-share")).toHaveTextContent(
      word("admin.safety.overview.shareNone"),
    );
    expect(screen.getByTestId("safety-overview-decided-1d")).toHaveTextContent(
      word("admin.safety.overview.noDecisions"),
    );
    expect(screen.getByTestId("safety-overview-held").textContent).toContain("0");
    expect(screen.getByTestId("safety-overview-switch-site")).toHaveTextContent(
      word("admin.safety.overview.noMarkets"),
    );
    expect(
      within(screen.getByTestId("safety-overview-markets")).getByText(
        word("admin.safety.overview.noMarkets"),
      ),
    ).toBeInTheDocument();
  });

  it("SAF-O5 a failed read is the one failure notice with Retry, never zeros uf:A31.7", async () => {
    answer({ data: null, error: { message: "rateLimited", code: "P0001" } });
    draw();
    expect(await screen.findByTestId("safety-overview-error")).toBeInTheDocument();
    expect(screen.queryByTestId("safety-overview-held")).toBeNull();
    answer({ data: OVERVIEW_ANSWER, error: null });
    fireEvent.click(screen.getByTestId("safety-overview-error-retry"));
    expect(await screen.findByTestId("safety-overview-held")).toBeInTheDocument();
  });

  it("SAF-O6 an answer out of shape is the failure notice, never a drawn tile uf:A31.7", async () => {
    answer({ data: { ...OVERVIEW_ANSWER, pass_marks_set: "yes" }, error: null });
    draw();
    expect(await screen.findByTestId("safety-overview-error")).toBeInTheDocument();
    expect(screen.queryByTestId("safety-overview-pass-marks")).toBeNull();
  });

  it("SAF-O7 without the overview's permission no read is made and no tile is drawn uf:A31.8", async () => {
    state.permissions = [];
    answer({ data: OVERVIEW_ANSWER, error: null });
    draw();
    await waitFor(() => expect(screen.getByTestId("admin-section-safety")).toBeInTheDocument());
    expect(state.rpc).not.toHaveBeenCalled();
    expect(screen.queryByTestId("safety-overview-held")).toBeNull();
  });

  it("SAF-O8 waiting cards and their bands follow the pipeline's order, unknown values last, and decisions are list items uf:A31.3", async () => {
    answer({
      data: {
        ...OVERVIEW_ANSWER,
        jobs_waiting: [
          { stage: "future", band: "future", count: 9 },
          { stage: "apply", band: "older", count: 4 },
          { stage: "rules", band: "under_1h", count: 2 },
          { stage: "rules", band: "under_1m", count: 1 },
          { stage: "first", band: "under_10m", count: 3 },
        ],
      },
      error: null,
    });
    draw();
    await screen.findByTestId("safety-overview-waiting-stage-rules");
    const stages = screen
      .getAllByTestId(/safety-overview-waiting-stage-/)
      .map((node) => node.getAttribute("data-testid"));
    expect(stages).toEqual([
      "safety-overview-waiting-stage-rules",
      "safety-overview-waiting-stage-first",
      "safety-overview-waiting-stage-apply",
      "safety-overview-waiting-stage-future",
    ]);
    const bands = within(screen.getByTestId("safety-overview-waiting-stage-rules"))
      .getAllByRole("listitem")
      .map((node) => node.getAttribute("data-testid"));
    expect(bands).toEqual([
      "safety-overview-waiting-rules-under_1m",
      "safety-overview-waiting-rules-under_1h",
    ]);
    expect(
      within(screen.getByTestId("safety-overview-decided-1d")).getByRole("listitem"),
    ).toHaveTextContent(
      fill(word("admin.safety.overview.decisionCount"), {
        decision: word("admin.safety.overview.decision.pass"),
        count: "4",
      }),
    );
  });

  it("SAF-O9 the first tile counts only answered markets, independently of the whole-site switch uf:A31.3", async () => {
    answer({
      data: {
        ...OVERVIEW_ANSWER,
        switches: {
          site: false,
          markets: [
            { country: "ZZ", on: true },
            { country: "XX", on: false },
          ],
        },
      },
      error: null,
    });
    draw();
    const tile = await screen.findByTestId("safety-overview-switch-site");
    expect(tile).toHaveTextContent(word("admin.safety.overview.marketsOn"));
    expect(tile).toHaveTextContent(
      fill(word("admin.safety.overview.marketsOnCount"), {
        on: formatNumber(1, "en"),
        total: formatNumber(2, "en"),
      }),
    );
  });
});

describe("INC-1604 the waiting jobs while no market is on", () => {
  beforeEach(() => {
    state.rpc.mockReset();
  });
  afterEach(cleanup);
  const OFF = {
    ...OVERVIEW_ANSWER,
    switches: { site: false, markets: [{ country: "ZZ", on: false }] },
  };

  it("SAF-O10 no market on: the ads wait for a person, linked to the Screening queue; a market on: no line; no queue door: no link uf:A31.11", async () => {
    state.permissions = [
      doorPermission("admin_screening_overview"),
      doorPermission("admin_screening_queue"),
    ];
    answer({ data: OFF, error: null });
    draw();
    const line = await screen.findByTestId("safety-overview-waiting-person");
    expect(line).toHaveTextContent(word("admin.safety.overview.waitingPerson"));
    expect(
      within(line).getByRole("link", { name: word("admin.section.screening.title") }),
    ).toHaveAttribute("href", "/admin/screening");
    cleanup();

    state.permissions = [doorPermission("admin_screening_overview")];
    answer({ data: OFF, error: null });
    draw();
    const bare = await screen.findByTestId("safety-overview-waiting-person");
    expect(within(bare).queryByRole("link")).toBeNull();
    cleanup();

    answer({ data: OVERVIEW_ANSWER, error: null });
    draw();
    expect(await screen.findByTestId("safety-overview-held")).toBeInTheDocument();
    expect(screen.queryByTestId("safety-overview-waiting-person")).toBeNull();
  });
});
