import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { cleanup, fireEvent, screen, waitFor, within } from "@testing-library/react";
import type { ReactNode } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { doorPermission, permissionOf } from "@/features/permissions/use-may-call";
import { renderPanel as render } from "@/components/ui/dialog-parts-test-render";
import { tableViewTestShell } from "@/components/shell/table-view-test-shell";
import { forgetTableViewsForTests } from "@/components/shell/table-view-store";
import { en } from "@/i18n/locales/en";
import { ownValue } from "@/lib/own-key";
import { readFailed } from "@/lib/reader-failure";
import type { GuardFn } from "@/features/auth/mfa/use-step-up";
import type { LanguageAiTest, LanguageRow } from "./translations-service";
import type { TestCall } from "./language-ai-service";
import { i18nStandIn } from "@/test/i18n-stand-in";

const state = vi.hoisted(() => ({
  languages: vi.fn(),
  stats: vi.fn(),
  data: vi.fn(),
  approve: vi.fn(),
  test: vi.fn(),
  guard: vi.fn(),
  permissions: [] as string[],
}));
vi.mock("@/i18n", async (original) => ({
  ...(await original<typeof import("@/i18n")>()),
  useI18n: () => ({
    ...i18nStandIn((key: string) => ownValue(en, key), "en"),
    language: "en",
  }),
}));
vi.mock("@tanstack/react-router", async (original) => ({
  ...(await original<typeof import("@tanstack/react-router")>()),
  useNavigate: () => vi.fn(),
}));
vi.mock("@/features/permissions/usePermissions", () => ({
  usePermissions: () => ({ permissions: state.permissions, loading: false, error: null }),
}));
vi.mock("@/features/auth/mfa/step-up-gate", () => ({
  StepUpGate: ({ children }: { children: (guard: GuardFn) => ReactNode }) => children(state.guard),
}));
vi.mock("./translations-service", async (original) => ({
  ...(await original<typeof import("./translations-service")>()),
  listLanguages: state.languages,
  listTranslationStats: state.stats,
  listEntityTranslationStats: state.data,
}));
vi.mock("./language-ai-service", async (original) => ({
  ...(await original<typeof import("./language-ai-service")>()),
  setLanguageAiApproval: state.approve,
  callLanguageTest: state.test,
}));
vi.mock("./language-picker", () => ({ LanguagePicker: () => null }));
vi.mock("@/features/admin/users/use-admin-users", () => ({
  useCountries: () => ({ data: [], error: null, isLoading: false }),
}));
import { AdminTranslationsLanguagesPage } from "./languages-page";

const RUN = "44444444-4444-4444-8444-444444444444";
const base: LanguageRow = {
  code: "en",
  nameEn: "English",
  nameNative: "English",
  rtl: false,
  isBase: true,
  enabledAdmin: true,
  enabledPublic: true,
  sort: 0,
  countryCodes: [],
  aiApproval: false,
  aiApprovalShutAt: null,
  aiTest: null,
};
const COUNTS = {
  total: 200,
  clean: 190,
  reviewOk: 185,
  sameOk: 40,
  aiBetter: 3,
  sameAsPerson: 30,
  personBetter: 7,
};
const test = (over: Partial<LanguageAiTest>): LanguageAiTest => ({
  run: RUN,
  state: "passed",
  startedAt: "2026-12-06T09:00:00Z",
  finishedAt: "2026-12-06T09:30:00Z",
  done: 200,
  total: 200,
  counts: COUNTS,
  maps: null,
  ...over,
});
const am = (over: Partial<LanguageRow> = {}): LanguageRow => ({
  ...base,
  code: "am",
  nameEn: "Amharic",
  nameNative: "Amharic",
  isBase: false,
  sort: 1,
  ...over,
});
const APPROVE = doorPermission("admin_set_language_ai_approval");
const TEST = permissionOf({ route: "/api/translate-test", method: "POST" }) ?? "";
const step = (name: string, done: number): TestCall => ({
  kind: "step",
  step: { run: RUN, state: name as "running", done, total: 200, counts: null },
});
const widthBefore = window.innerWidth;

function draw() {
  const Shell = tableViewTestShell("ltr3-languages");
  return render(
    <QueryClientProvider
      client={
        new QueryClient({
          defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
        })
      }
    >
      <Shell>
        <AdminTranslationsLanguagesPage />
      </Shell>
    </QueryClientProvider>,
  );
}
async function row(code = "am") {
  const table = await screen.findByRole("table");
  return within(await within(table).findByTestId(`lang-ai-${code}`));
}

beforeEach(() => {
  vi.resetAllMocks();
  localStorage.clear();
  forgetTableViewsForTests();
  state.permissions = [doorPermission("admin_list_languages"), APPROVE, TEST];
  state.languages.mockResolvedValue([base, am()]);
  state.stats.mockResolvedValue([]);
  state.data.mockResolvedValue([]);
  state.guard.mockImplementation(async (action: () => Promise<unknown>) => action());
});
afterEach(() => {
  cleanup();
  localStorage.clear();
  forgetTableViewsForTests();
  Object.defineProperty(window, "innerWidth", { configurable: true, value: widthBefore });
});

for (const width of [360, 768, 1280])
  describe(`LTR-3 ${width}px the languages page's AI approval`, () => {
    beforeEach(() => {
      Object.defineProperty(window, "innerWidth", { configurable: true, value: width });
    });

    it(`LAT-1 ${width}px the switch shows on and off, the closing time when off, a reader's state without a switch, and nothing on the base row uf:A13.10`, async () => {
      state.languages.mockResolvedValue([base, am({ aiApproval: true })]);
      draw();
      let cell = await row();
      expect(
        cell.getByRole("switch", { name: en["admin.translations.aiApproval.switch"] }),
      ).toBeChecked();
      expect(cell.queryByTestId("lang-ai-shut-am")).toBeNull();
      const table = screen.getByRole("table");
      expect(within(table).queryByTestId("lang-ai-en")).toBeNull();
      cleanup();
      state.languages.mockResolvedValue([base, am({ aiApprovalShutAt: "2026-12-07T08:00:00Z" })]);
      draw();
      cell = await row();
      expect(
        cell.getByRole("switch", { name: en["admin.translations.aiApproval.switch"] }),
      ).not.toBeChecked();
      expect(cell.getByTestId("lang-ai-shut-am")).toHaveTextContent(
        en["admin.translations.aiApproval.shut"].split("{when}")[0] ?? "",
      );
      expect(cell.getByTestId("lang-ai-shut-am")).not.toHaveTextContent("{when}");
      cleanup();
      state.permissions = [doorPermission("admin_list_languages")];
      draw();
      cell = await row();
      expect(cell.queryByRole("switch")).toBeNull();
      expect(cell.getByTestId("lang-ai-approval-state-am")).toHaveTextContent(
        en["admin.translations.aiApproval.off"],
      );
      expect(cell.queryByRole("button")).toBeNull();
    });

    it(`LAT-2 ${width}px the newest test says none, running, passed with its counts by name, failed, abandoned and outdated uf:A13.11`, async () => {
      const cases: [Partial<LanguageRow>, string][] = [
        [{ aiTest: null }, en["admin.translations.aiTest.state.none"]],
        [
          { aiTest: test({ state: "running", finishedAt: null, done: 50, counts: null }) },
          "Test running: 50 of 200",
        ],
        [{ aiTest: test({}) }, en["admin.translations.aiTest.state.passed"]],
        [{ aiTest: test({ state: "failed" }) }, en["admin.translations.aiTest.state.failed"]],
        [
          { aiTest: test({ state: "abandoned", counts: null }) },
          en["admin.translations.aiTest.state.abandoned"],
        ],
        [
          { aiTest: test({}), aiApprovalShutAt: "2026-12-07T08:00:00Z" },
          en["admin.translations.aiTest.state.outdated"],
        ],
      ];
      for (const [over, words] of cases) {
        state.languages.mockResolvedValue([base, am(over)]);
        draw();
        const cell = await row();
        expect(cell.getByTestId("lang-ai-test-am")).toHaveTextContent(words);
        cleanup();
      }
      state.languages.mockResolvedValue([base, am({ aiTest: test({}) })]);
      draw();
      const cell = await row();
      expect(cell.getByTestId("lang-ai-ended-am")).toHaveTextContent(
        en["admin.translations.aiTest.ended"].split("{when}")[0] ?? "",
      );
      const counts = cell.getByTestId("lang-ai-counts-am");
      for (const [key, value] of [
        ["total", "200"],
        ["clean", "190"],
        ["reviewOk", "185"],
        ["sameOk", "40"],
        ["aiBetter", "3"],
        ["sameAsPerson", "30"],
        ["personBetter", "7"],
      ] as const) {
        const term = within(counts).getByText(en[`admin.translations.aiTest.count.${key}`]);
        expect(term.nextElementSibling).toHaveTextContent(value);
      }
    });

    it(`LAT-9 ${width}px a finished test's two maps: a count per check's code and per review word, an unknown code on the fixed line uf:A13.11`, async () => {
      state.languages.mockResolvedValue([
        base,
        am({
          aiTest: test({
            state: "failed",
            maps: {
              codes: [
                { reason: "markup", count: 1200 },
                { reason: "outside", count: 2 },
              ],
              reviews: [
                { reason: "ok", count: 180 },
                { reason: "tone", count: 4 },
              ],
            },
          }),
        }),
      ]);
      draw();
      const cell = await row();
      const codes = cell.getByTestId("lang-ai-codes-am");
      expect(within(codes).getByText(en["admin.translations.aiTest.maps.codes"])).toBeTruthy();
      for (const [key, value] of [
        ["admin.translations.mark.code.markup", new Intl.NumberFormat("en").format(1200)],
        ["admin.translations.mark.code.outside", "2"],
      ] as const)
        expect(within(codes).getByText(en[key]).nextElementSibling).toHaveTextContent(value);
      const reviews = cell.getByTestId("lang-ai-reviews-am");
      expect(within(reviews).getByText(en["admin.translations.aiTest.maps.reviews"])).toBeTruthy();
      for (const [key, value] of [
        ["admin.translations.mark.review.ok", "180"],
        ["admin.translations.mark.review.tone", "4"],
      ] as const)
        expect(within(reviews).getByText(en[key]).nextElementSibling).toHaveTextContent(value);
      cleanup();
      state.languages.mockResolvedValue([base, am({ aiTest: test({}) })]);
      draw();
      const plain = await row();
      expect(plain.queryByTestId("lang-ai-codes-am")).toBeNull();
      expect(plain.queryByTestId("lang-ai-reviews-am")).toBeNull();
    });

    it(`LAT-3 ${width}px a refused turn-on leaves the switch off and says why by each detail; turning off sends off uf:A13.10`, async () => {
      for (const detail of ["none", "running", "failed", "abandoned", "outdated"] as const) {
        state.approve.mockRejectedValueOnce(
          readFailed({ code: "P0D01", message: `testNotPassed:${detail}` }),
        );
        draw();
        const cell = await row();
        fireEvent.click(
          cell.getByRole("switch", { name: en["admin.translations.aiApproval.switch"] }),
        );
        expect(await cell.findByTestId("lang-ai-error-am")).toHaveTextContent(
          en[`admin.translations.aiApproval.error.testNotPassed.${detail}`],
        );
        expect(
          cell.getByRole("switch", { name: en["admin.translations.aiApproval.switch"] }),
        ).not.toBeChecked();
        expect(state.approve).toHaveBeenLastCalledWith("am", true);
        expect(screen.queryByTestId("lang-flags-error")).toBeNull();
        cleanup();
      }
      state.languages.mockResolvedValue([base, am({ aiApproval: true })]);
      state.approve.mockResolvedValueOnce(false);
      draw();
      const cell = await row();
      fireEvent.click(
        cell.getByRole("switch", { name: en["admin.translations.aiApproval.switch"] }),
      );
      await waitFor(() => expect(state.approve).toHaveBeenCalledWith("am", false));
      expect(state.guard).toHaveBeenCalled();
    });

    it(`LAT-4 ${width}px Start confirms what a test does, runs it part by part with done of total, and reads the list again at the end uf:A13.12`, async () => {
      let finish: (value: TestCall) => void = () => undefined;
      state.test
        .mockResolvedValueOnce(step("running", 25))
        .mockReturnValueOnce(new Promise<TestCall>((done) => (finish = done)));
      draw();
      const cell = await row();
      fireEvent.click(cell.getByRole("button", { name: en["admin.translations.aiTest.start"] }));
      const dialog = await screen.findByTestId("lang-ai-test-confirm");
      expect(dialog).toHaveTextContent(en["admin.translations.aiTest.confirmBody"]);
      expect(within(dialog).queryByTestId("lang-ai-test-confirm-running")).toBeNull();
      const reads = state.languages.mock.calls.length;
      fireEvent.click(within(dialog).getByTestId("lang-ai-test-confirm-action"));
      await waitFor(() =>
        expect(cell.getByTestId("lang-ai-test-am")).toHaveTextContent("Test running: 25 of 200"),
      );
      expect(
        cell.getByRole("button", { name: en["admin.translations.aiTest.start"] }),
      ).toBeDisabled();
      expect((state.test.mock.calls[0]?.[0] as { run: string | null }).run).toBeNull();
      expect((state.test.mock.calls[1]?.[0] as { run: string | null }).run).toBe(RUN);
      state.languages.mockResolvedValue([base, am({ aiTest: test({}) })]);
      finish(step("passed", 200));
      await waitFor(() => expect(state.languages.mock.calls.length).toBeGreaterThan(reads));
      expect(
        await cell.findByText(en["admin.translations.aiTest.state.passed"]),
      ).toBeInTheDocument();
      cleanup();
      state.languages.mockResolvedValue([
        base,
        am({ aiTest: test({ state: "running", finishedAt: null, done: 50, counts: null }) }),
      ]);
      draw();
      const running = await row();
      fireEvent.click(running.getByRole("button", { name: en["admin.translations.aiTest.start"] }));
      expect(await screen.findByTestId("lang-ai-test-confirm-running")).toHaveTextContent(
        en["admin.translations.aiTest.confirmRunning"],
      );
    });

    it(`INC-1591 ${width}px after Start and before the first step the run's size is unread: no progress line`, async () => {
      state.test.mockReturnValueOnce(new Promise<TestCall>(() => undefined));
      draw();
      const cell = await row();
      fireEvent.click(cell.getByRole("button", { name: en["admin.translations.aiTest.start"] }));
      const dialog = await screen.findByTestId("lang-ai-test-confirm");
      fireEvent.click(within(dialog).getByTestId("lang-ai-test-confirm-action"));
      await waitFor(() =>
        expect(
          cell.getByRole("button", { name: en["admin.translations.aiTest.start"] }),
        ).toBeDisabled(),
      );
      expect(cell.getByTestId("lang-ai-test-am")).not.toHaveTextContent(/\d/);
      expect(cell.getByTestId("lang-ai-test-am")).not.toHaveTextContent(
        en["admin.translations.aiTest.state.none"],
      );
    });

    it(`LAT-5 ${width}px each refused call is said at its row: what can go on offers Continue, a gone or replaced run offers a new start uf:A13.13`, async () => {
      const later = new Date(Date.now() + 3_600_000).toISOString();
      const cases: [Error, RegExp | string, boolean][] = [
        [readFailed(`rateLimited:${later}`, 429, undefined, "route"), /Try again (?!later)/, true],
        [
          readFailed("unknownRun", 404, undefined, "route"),
          en["admin.translations.aiTest.error.unknownRun"],
          false,
        ],
        [
          readFailed("runAbandoned", 409, undefined, "route"),
          en["admin.translations.aiTest.error.runAbandoned"],
          false,
        ],
        [
          readFailed("featureOff", 409, undefined, "route"),
          en["admin.translations.error.featureOff"],
          true,
        ],
        [
          readFailed("providerUnavailable", 503, undefined, "route"),
          en["admin.translations.aiTest.error.providerUnavailable"],
          true,
        ],
        [
          readFailed("reviewUnavailable", 409, undefined, "route"),
          en["admin.translations.aiTest.error.reviewUnavailable"],
          true,
        ],
      ];
      for (const [failure, words, goesOn] of cases) {
        state.test.mockResolvedValueOnce({ kind: "failed", failure, run: RUN });
        draw();
        const cell = await row();
        fireEvent.click(cell.getByRole("button", { name: en["admin.translations.aiTest.start"] }));
        fireEvent.click(await screen.findByTestId("lang-ai-test-confirm-action"));
        expect(await cell.findByTestId("lang-ai-error-am")).toHaveTextContent(words);
        if (goesOn)
          expect(
            cell.getByRole("button", { name: en["admin.translations.aiTest.continue"] }),
          ).toBeEnabled();
        else
          expect(
            cell.queryByRole("button", { name: en["admin.translations.aiTest.continue"] }),
          ).toBeNull();
        expect(
          cell.getByRole("button", { name: en["admin.translations.aiTest.start"] }),
        ).toBeEnabled();
        expect(screen.queryByTestId("lang-flags-error")).toBeNull();
        cleanup();
      }
      state.test.mockResolvedValueOnce({
        kind: "failed",
        failure: readFailed("sampleTooSmall", 409, undefined, "route"),
        run: null,
      });
      draw();
      const cell = await row();
      fireEvent.click(cell.getByRole("button", { name: en["admin.translations.aiTest.start"] }));
      fireEvent.click(await screen.findByTestId("lang-ai-test-confirm-action"));
      expect(await cell.findByTestId("lang-ai-error-am")).toHaveTextContent(
        en["admin.translations.aiTest.error.sampleTooSmall"],
      );
      expect(
        cell.queryByRole("button", { name: en["admin.translations.aiTest.continue"] }),
      ).toBeNull();
    });

    it(`LAT-6 ${width}px a running test in the list offers Continue with that run, and a failed call keeps it for the next Continue uf:A13.13`, async () => {
      state.languages.mockResolvedValue([
        base,
        am({ aiTest: test({ state: "running", finishedAt: null, done: 50, counts: null }) }),
      ]);
      state.test
        .mockResolvedValueOnce({
          kind: "failed",
          failure: readFailed("providerUnavailable", 503, undefined, "route"),
          run: RUN,
        })
        .mockResolvedValueOnce(step("passed", 200));
      draw();
      const cell = await row();
      fireEvent.click(cell.getByRole("button", { name: en["admin.translations.aiTest.continue"] }));
      expect(await cell.findByTestId("lang-ai-error-am")).toBeInTheDocument();
      fireEvent.click(cell.getByRole("button", { name: en["admin.translations.aiTest.continue"] }));
      await waitFor(() => expect(state.test).toHaveBeenCalledTimes(2));
      for (const [input] of state.test.mock.calls)
        expect(input as { lang: string; run: string }).toMatchObject({ lang: "am", run: RUN });
    });

    it(`LAT-7 ${width}px a reader without the switch's door and the route sees the switch's state and the test, and no control uf:A13.12`, async () => {
      // The switch's door and the route ask the same permission (translations:manage).
      expect(APPROVE).toBe(TEST);
      state.permissions = [doorPermission("admin_list_languages")];
      state.languages.mockResolvedValue([
        base,
        am({ aiTest: test({ state: "running", finishedAt: null, done: 50, counts: null }) }),
      ]);
      draw();
      const cell = await row();
      expect(cell.getByTestId("lang-ai-test-am")).toHaveTextContent("Test running: 50 of 200");
      expect(cell.getByTestId("lang-ai-approval-state-am")).toHaveTextContent(
        en["admin.translations.aiApproval.off"],
      );
      expect(cell.queryByRole("button")).toBeNull();
      expect(cell.queryByRole("switch")).toBeNull();
    });

    it(`LAT-8 ${width}px leaving the page during a test stops it and reports nothing uf:A13.12`, async () => {
      let signal: AbortSignal | undefined;
      state.test.mockImplementationOnce(
        (input: { signal: AbortSignal }) =>
          new Promise<TestCall>(() => {
            signal = input.signal;
          }),
      );
      const errors = vi.spyOn(console, "error");
      draw();
      const cell = await row();
      fireEvent.click(cell.getByRole("button", { name: en["admin.translations.aiTest.start"] }));
      fireEvent.click(await screen.findByTestId("lang-ai-test-confirm-action"));
      await waitFor(() => expect(state.test).toHaveBeenCalledTimes(1));
      cleanup();
      expect(signal?.aborted).toBe(true);
      expect(state.test).toHaveBeenCalledTimes(1);
      expect(errors).not.toHaveBeenCalled();
    });
  });
