import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import type { ReactNode } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { navMarkWords } from "@/components/shell/admin-nav-layer";
import { doorPermission } from "@/features/permissions/use-may-call";
import { am } from "@/i18n/locales/am";
import { en } from "@/i18n/locales/en";
import { ownValue } from "@/lib/own-key";
import { failureReasonOf } from "@/test/failure-reason";
import { i18nStandIn } from "@/test/i18n-stand-in";

import type { SafetyOverview } from "./safety-service";

const state = vi.hoisted(() => ({
  rpc: vi.fn(),
  permissions: [] as string[],
  language: "en" as "en" | "am",
}));
vi.mock("@/i18n", async (original) => ({
  ...(await original<typeof import("@/i18n")>()),
  useI18n: () =>
    i18nStandIn((key: string) => ownValue(state.language === "en" ? en : am, key), state.language),
}));
vi.mock("@/lib/supabase-door", () => ({
  rpc: (name: string, args?: unknown) => state.rpc(name, args),
}));
vi.mock("@/features/permissions/usePermissions", () => ({
  usePermissions: () => ({ permissions: state.permissions, loading: false, error: null }),
}));
vi.mock("@tanstack/react-router", async (original) => ({
  ...(await original<typeof import("@tanstack/react-router")>()),
  Link: ({ to, children, ...rest }: { to: string; children: ReactNode }) => (
    <a href={to} {...rest}>
      {children}
    </a>
  ),
}));

import { StartHere } from "./start-here";

const words = () => (state.language === "en" ? en : am);
const word = (key: string) => ownValue(words(), key) ?? key;
const ROW = {
  kind: "test",
  requested: false,
  active: null,
  draft: null,
  running: null,
  last: null,
};
const tests = (...proven: boolean[]) =>
  proven.map((value, index) => ({
    ...ROW,
    language: index === 0 ? "en" : "am",
    country: "ZZ",
    proven: value,
  }));
const DOORS = ["admin_screening_tests", "admin_screening_dials", "admin_stop_screening"] as const;

function overview(
  passMarksSet: boolean,
  on: boolean,
): Pick<SafetyOverview, "passMarksSet" | "markets"> {
  return { passMarksSet, markets: [{ country: "ZZ", on }] };
}

function answer(result: unknown) {
  state.rpc.mockImplementation(async () =>
    typeof result === "function" ? (result as () => unknown)() : result,
  );
}

function draw(view: Pick<SafetyOverview, "passMarksSet" | "markets">) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={client}>
      <StartHere overview={view} />
    </QueryClientProvider>,
  );
}

const step = (id: string) => screen.getByTestId(`safety-overview-start-${id}`);

beforeEach(() => {
  state.rpc.mockReset();
  state.language = "en";
  state.permissions = DOORS.map((door) => doorPermission(door));
});
afterEach(cleanup);

describe("INC-1604 Start here", () => {
  for (const language of ["en", "am"] as const)
    it(`STH-1 every step not done names it, says Not done and links to its page (${language}) uf:A31.9`, async () => {
      state.language = language;
      answer({ data: tests(true, false), error: null });
      draw(overview(false, false));
      expect(
        screen.getByRole("heading", { name: word("admin.safety.start.title") }),
      ).toBeInTheDocument();
      await within(step("languages")).findByText(word("admin.safety.start.notDone"));
      const cases = [
        [
          "languages",
          "admin.safety.start.languages",
          "admin.safety.tabs.languages",
          "/admin/safety/languages",
        ],
        [
          "pass-marks",
          "admin.safety.start.passMarks",
          "admin.safety.tabs.dials",
          "/admin/safety/dials",
        ],
        ["market", "admin.safety.start.market", "admin.safety.tabs.stop", "/admin/safety-stop"],
      ] as const;
      for (const [id, text, link, to] of cases) {
        const box = within(step(id));
        expect(box.getByText(word(text))).toBeInTheDocument();
        expect(box.getByText(word("admin.safety.start.notDone"))).toBeInTheDocument();
        expect(box.getByRole("link", { name: word(link) })).toHaveAttribute("href", to);
        expect(step(id)).toHaveAttribute("data-done", "0");
      }
    });

  it("STH-2 a step that is done says Done uf:A31.9", async () => {
    answer({ data: tests(true, true), error: null });
    draw(overview(true, false));
    expect(
      await within(step("languages")).findByText(word("admin.safety.start.done")),
    ).toBeInTheDocument();
    expect(
      within(step("pass-marks")).getByText(word("admin.safety.start.done")),
    ).toBeInTheDocument();
    expect(
      within(step("market")).getByText(word("admin.safety.start.notDone")),
    ).toBeInTheDocument();
    expect(step("languages")).toHaveAttribute("data-done", "1");
  });

  it("STH-3 the languages step needs every language proven, and an empty list is not done uf:A31.9", async () => {
    answer({ data: [], error: null });
    draw(overview(true, true));
    expect(
      await within(step("languages")).findByText(word("admin.safety.start.notDone")),
    ).toBeInTheDocument();
  });

  it("STH-4 every step done folds into one line, the steps one tap away uf:A31.10", async () => {
    for (const language of ["en", "am"] as const) {
      state.language = language;
      answer({ data: tests(true, true), error: null });
      draw(overview(true, true));
      expect(await screen.findByTestId("safety-overview-start-done")).toHaveTextContent(
        word("admin.safety.start.allDone"),
      );
      expect(screen.queryByTestId("safety-overview-start-languages")).toBeNull();
      const show = screen.getByRole("button", { name: word("admin.safety.start.show") });
      expect(show).toHaveAttribute("aria-expanded", "false");
      fireEvent.click(show);
      expect(screen.getByRole("button", { name: word("admin.safety.start.hide") })).toHaveAttribute(
        "aria-expanded",
        "true",
      );
      expect(step("market")).toHaveAttribute("data-done", "1");
      cleanup();
    }
  });

  it("STH-5 a step whose door the admin may not call draws its words without a link uf:A31.9", async () => {
    state.permissions = [];
    answer({ data: tests(true), error: null });
    draw(overview(false, false));
    for (const id of ["languages", "pass-marks", "market"]) {
      expect(within(step(id)).queryByRole("link")).toBeNull();
    }
    expect(
      within(step("languages")).getByText(word(navMarkWords({ state: "failed" }))),
    ).toBeInTheDocument();
    expect(within(step("languages")).queryByText(word("admin.safety.start.notDone"))).toBeNull();
    expect(state.rpc).not.toHaveBeenCalled();
  });

  it("STH-6 the languages read loading says Checking…, a failed read is the failure notice with Retry, never Not done uf:A31.9", async () => {
    answer(() => new Promise(() => undefined));
    draw(overview(true, true));
    expect(
      within(step("languages")).getByText(word("admin.safety.start.checking")),
    ).toBeInTheDocument();
    cleanup();
    answer({ data: null, error: { message: "TypeError: Failed to fetch" } });
    draw(overview(true, true));
    const notice = await within(step("languages")).findByTestId(
      "safety-overview-start-languages-error",
    );
    expect(await failureReasonOf(notice)).toBe("network");
    expect(within(step("languages")).queryByText(word("admin.safety.start.notDone"))).toBeNull();
    expect(
      within(step("languages")).getByRole("link", { name: word("admin.safety.tabs.languages") }),
    ).toHaveAttribute("href", "/admin/safety/languages");
    answer({ data: tests(true, true), error: null });
    fireEvent.click(
      within(step("languages")).getByTestId("safety-overview-start-languages-error-retry"),
    );
    expect(await screen.findByTestId("safety-overview-start-done")).toBeInTheDocument();
    expect(screen.queryByTestId("safety-overview-start-languages-error")).toBeNull();
  });
});
