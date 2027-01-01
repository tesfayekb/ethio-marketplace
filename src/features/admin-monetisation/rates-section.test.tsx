import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { cleanup, fireEvent, screen, waitFor, within } from "@testing-library/react";
import type { ReactNode } from "react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";

import { sectionById, type AdminSectionId } from "@/features/admin/sections";
import { tableViewTestShell } from "@/components/shell/table-view-test-shell";
import { forgetTableViewsForTests } from "@/components/shell/table-view-store";
import { renderPanel as render } from "@/components/ui/dialog-parts-test-render";
import type { GuardFn } from "@/features/auth/mfa/use-step-up";
import { am } from "@/i18n/locales/am";
import { en } from "@/i18n/locales/en";
import { ownValue } from "@/lib/own-key";
import { i18nStandIn } from "@/test/i18n-stand-in";

import type { FxRates } from "./monetisation-service";

/**
 * L5A2 (ruling 6) — THE EXCHANGE RATES SECTION, as a staff member meets it: the real section, its
 * two dialogs, the console's hooks and refusal reader, with the three door calls stood in at the
 * service. The currencies are ISO 4217's own test codes: the section names none.
 */
const state = vi.hoisted(() => ({
  rates: vi.fn(),
  set: vi.fn(),
  clear: vi.fn(),
  guard: vi.fn(),
  language: "en",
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
  useStringsLayers: () => ({ state: "ready" }),
}));
vi.mock("@tanstack/react-router", async (original) => ({
  ...(await original<typeof import("@tanstack/react-router")>()),
  Link: ({
    to,
    children,
    ...rest
  }: {
    to: string;
    children: ReactNode;
    [key: string]: unknown;
  }) => (
    <a href={to} {...rest}>
      {children}
    </a>
  ),
  useRouterState: () => ({ matches: [] }),
}));
vi.mock("@/features/admin/admin-context", async (original) => ({
  ...(await original<typeof import("@/features/admin/admin-context")>()),
  useAdminShellIfAny: () => ({
    mayOpenSection: () => true,
    sectionPath: (section: AdminSectionId) => sectionById(section).path,
  }),
}));
vi.mock("./monetisation-service", async (original) => ({
  ...(await original<typeof import("./monetisation-service")>()),
  listFxRates: state.rates,
  setHandRate: state.set,
  clearHandRate: state.clear,
}));

import { MonetisationDoorError } from "./monetisation-service";
import { RatesSection } from "./rates-section";

const RATES: FxRates = {
  day: "2026-12-23",
  currencies: [
    {
      currency: "XTS",
      service: { perUsd: 57.123456, day: "2026-12-23" },
      hand: { perUsd: 58.5, note: "bank holiday", setAt: "2026-12-23T08:00:00+00:00" },
      applied: { perUsd: 0.000123456, appliedAt: "2026-12-23T09:07:00+00:00" },
    },
    { currency: "XXA", service: null, hand: null, applied: null },
    {
      currency: "XBA",
      service: { perUsd: 1234567.5, day: "2026-12-20" },
      hand: null,
      applied: { perUsd: 1234567.5, appliedAt: "2026-12-20T09:07:00+00:00" },
    },
  ],
};

const guard: GuardFn = (action) => state.guard(action);

function draw(may: { set?: boolean; clear?: boolean } = {}) {
  const Shell = tableViewTestShell("fxr-rates");
  return render(
    <QueryClientProvider
      client={
        new QueryClient({
          defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
        })
      }
    >
      <Shell>
        <RatesSection
          guard={guard}
          maySet={may.set ?? true}
          mayClear={may.clear ?? true}
          settling={false}
        />
      </Shell>
    </QueryClientProvider>,
  );
}

async function table() {
  return within(await screen.findByTestId("monetisation-rates")).findByRole("table");
}

const cell = (frame: HTMLElement, id: string) => within(frame).getByTestId(id);

beforeEach(() => {
  vi.resetAllMocks();
  localStorage.clear();
  forgetTableViewsForTests();
  state.language = "en";
  state.rates.mockResolvedValue(RATES);
  state.set.mockResolvedValue(undefined);
  state.clear.mockResolvedValue(undefined);
  state.guard.mockImplementation(async (action: () => Promise<unknown>) => action());
});
afterEach(() => {
  cleanup();
  localStorage.clear();
  forgetTableViewsForTests();
});

it("FXR-1 one row for each currency in the answer's order: the code as data, the service's rate with every digit and its day, the hand rate with its note, the applied rate; a missing cell is empty and never a zero; the heading is a second-level heading uf:A25.13", async () => {
  draw();
  const frame = await table();
  expect(
    within(screen.getByTestId("monetisation-rates")).getByRole("heading", { level: 2 }),
  ).toHaveTextContent(en["admin.rates.title"]);
  const rows = within(frame)
    .getAllByTestId(/^fx-rate-[A-Z]+$/)
    .map((row) => row.getAttribute("data-testid"));
  expect(rows).toEqual(["fx-rate-XTS", "fx-rate-XXA", "fx-rate-XBA"]);
  expect(cell(frame, "fx-rate-XTS-currency")).toHaveTextContent(/^XTS$/);
  expect(cell(frame, "fx-rate-XTS-service")).toHaveTextContent(/^57\.123456$/);
  expect(cell(frame, "fx-rate-XTS-day")).toHaveTextContent(/^23 Dec 2026$/);
  expect(cell(frame, "fx-rate-XTS-hand")).toHaveTextContent(/^58\.5$/);
  expect(cell(frame, "fx-rate-XTS-note")).toHaveTextContent(/^bank holiday$/);
  // A rate far below a currency's minor unit keeps its digits.
  expect(cell(frame, "fx-rate-XTS-applied")).toHaveTextContent(/^0\.000123456$/);
  expect(cell(frame, "fx-rate-XBA-service")).toHaveTextContent(/^1,234,567\.5$/);
  expect(cell(frame, "fx-rate-XBA-day")).toHaveTextContent(/^20 Dec 2026$/);
  for (const id of ["service", "day", "hand", "applied"])
    expect(cell(frame, `fx-rate-XXA-${id}`)).toBeEmptyDOMElement();
  expect(within(frame).queryByTestId("fx-rate-XXA-note")).toBeNull();
  expect(cell(frame, "fx-rate-XBA-hand")).toBeEmptyDOMElement();
  // The headings are the catalogue's.
  for (const key of [
    "admin.rates.column.currency",
    "admin.rates.column.service",
    "admin.rates.column.day",
    "admin.rates.column.hand",
    "admin.rates.column.applied",
  ] as const)
    expect(within(frame).getByRole("columnheader", { name: en[key] })).toBeVisible();
});

it("FXR-2 an answer that lists no currency says No currency is in use yet, and neither the no-source nor the old-rates note uf:A25.14", async () => {
  state.rates.mockResolvedValue({ day: null, currencies: [] });
  draw();
  expect(await screen.findByTestId("monetisation-rates-empty")).toHaveTextContent(
    en["admin.rates.empty"],
  );
  expect(screen.queryByTestId("monetisation-rates-no-source")).toBeNull();
  expect(screen.queryByTestId("monetisation-rates-stale")).toBeNull();
});

it("FXR-3 while the rates are read the section says Loading; a failed read is the section's failure with the reason's words and Retry, and Retry reads again and draws the rows uf:A25.15", async () => {
  state.rates.mockReturnValueOnce(new Promise(() => {}));
  draw();
  const frame = screen.getByTestId("monetisation-rates");
  expect(within(frame).getByTestId("data-table-loading")).toHaveTextContent(
    en["admin.monetisation.loading"],
  );
  expect(within(frame).queryByTestId("monetisation-rates-empty")).toBeNull();
  cleanup();
  state.rates.mockReset();
  state.rates.mockRejectedValueOnce(new TypeError("Failed to fetch"));
  state.rates.mockResolvedValue(RATES);
  draw();
  const alert = await within(screen.getByTestId("monetisation-rates")).findByTestId(
    "data-table-error",
  );
  expect(alert).toHaveTextContent(en["admin.monetisation.error"]);
  expect(alert).toHaveTextContent(en["failure.network"]);
  expect(screen.queryByTestId("monetisation-rates-empty")).toBeNull();
  fireEvent.click(within(alert).getByRole("button", { name: en["common.retry"] }));
  expect(cell(await table(), "fx-rate-XTS-service")).toHaveTextContent("57.123456");
  expect(state.rates).toHaveBeenCalledTimes(2);
});

it("FXR-4 currencies with no service rate at all say No rate source is set; one service rate takes the note away uf:A25.16", async () => {
  state.rates.mockResolvedValue({
    day: null,
    currencies: [
      { currency: "XTS", service: null, hand: null, applied: null },
      {
        currency: "XXA",
        service: null,
        hand: { perUsd: 2, note: null, setAt: "2026-12-23T08:00:00+00:00" },
        applied: null,
      },
    ],
  });
  draw();
  await table();
  expect(screen.getByTestId("monetisation-rates-no-source")).toHaveTextContent(
    en["admin.rates.noSource"],
  );
  expect(screen.queryByTestId("monetisation-rates-stale")).toBeNull();
  cleanup();
  state.rates.mockResolvedValue(RATES);
  draw();
  await table();
  expect(screen.queryByTestId("monetisation-rates-no-source")).toBeNull();
});

it("FXR-5 a newest service day before the answer's own day says The newest rates are of that day, by the one date formatter in both languages; the same day says nothing uf:A25.16", async () => {
  const old: FxRates = {
    day: "2026-12-23",
    currencies: [
      { currency: "XTS", service: { perUsd: 57, day: "2026-12-19" }, hand: null, applied: null },
      { currency: "XBA", service: { perUsd: 3, day: "2026-12-20" }, hand: null, applied: null },
    ],
  };
  state.rates.mockResolvedValue(old);
  draw();
  await table();
  expect(screen.getByTestId("monetisation-rates-stale")).toHaveTextContent(
    /^The newest rates are of 20 Dec 2026\.$/,
  );
  cleanup();
  state.language = "am";
  draw();
  await table();
  const amharic = screen.getByTestId("monetisation-rates-stale").textContent ?? "";
  expect(amharic).toContain("ዲሴምበር");
  expect(amharic).toContain("2026");
  expect(amharic).not.toContain("{date}");
  expect(amharic.startsWith("የቅርብ ጊዜዎቹ ተመኖች")).toBe(true);
  cleanup();
  state.language = "en";
  state.rates.mockResolvedValue(RATES);
  draw();
  await table();
  expect(screen.queryByTestId("monetisation-rates-stale")).toBeNull();
});

it("FXR-6 Set by hand opens a dialog named for the currency, its amount labelled in words of the reference currency and seeded with the stored hand rate and note; a blank amount is marked and an unreadable or zero amount is refused in the rates' words, each with no call; a decimal passes the second sign-in guard, calls the door with the amount as typed and the note, closes, and the read is made again uf:A25.17", async () => {
  draw();
  const frame = await table();
  fireEvent.click(within(frame).getByTestId("fx-rate-actions-XTS-edit"));
  const dialog = await screen.findByTestId("monetisation-rate-set");
  expect(dialog).toHaveTextContent("Set the rate of XTS");
  const amount = within(dialog).getByRole("textbox", {
    name: /Units of XTS for one unit of the reference currency/,
  });
  const note = within(dialog).getByRole("textbox", {
    name: (name) => name.includes(en["admin.rates.field.note"]),
  });
  expect(amount).toHaveValue("58.5");
  expect(amount).toHaveAttribute("inputmode", "decimal");
  expect(note).toHaveValue("bank holiday");
  expect(note).toHaveAttribute("maxlength", "200");
  expect(dialog).toHaveTextContent(en["admin.rates.dialog.description"]);
  expect(document.getElementById("monetisation-rate-set-note-hint")).toHaveTextContent(
    en["admin.rates.field.noteHint"],
  );
  expect(note).toHaveAttribute("aria-describedby", "monetisation-rate-set-note-hint");
  const save = within(dialog).getByRole("button", { name: en["common.save"] });

  fireEvent.change(amount, { target: { value: "  " } });
  fireEvent.click(save);
  expect(await within(dialog).findByText(en["post.refusal.required"])).toBeVisible();
  for (const typed of ["abc", "0", "-3", "1e3", "1000000000000"]) {
    fireEvent.change(amount, { target: { value: typed } });
    fireEvent.click(save);
    expect(await screen.findByTestId("monetisation-rate-set-error"), typed).toHaveTextContent(
      en["admin.rates.refusal.badValue"],
    );
  }
  expect(state.guard).not.toHaveBeenCalled();
  expect(state.set).not.toHaveBeenCalled();

  const reads = state.rates.mock.calls.length;
  fireEvent.change(amount, { target: { value: "0.000456" } });
  fireEvent.change(note, { target: { value: "  market   closed " } });
  fireEvent.click(save);
  await waitFor(() => expect(screen.queryByTestId("monetisation-rate-set")).toBeNull());
  expect(state.set).toHaveBeenCalledTimes(1);
  expect(state.set).toHaveBeenCalledWith({
    currency: "XTS",
    perUsd: 0.000456,
    note: "market closed",
  });
  expect(state.guard).toHaveBeenCalledTimes(1);
  expect(state.guard.mock.invocationCallOrder[0]).toBeLessThan(
    state.set.mock.invocationCallOrder[0] ?? 0,
  );
  await waitFor(() => expect(state.rates.mock.calls.length).toBeGreaterThan(reads));

  // A row with no hand rate opens blank, and a blank note is sent as none.
  fireEvent.click(within(await table()).getByTestId("fx-rate-actions-XXA-edit"));
  const second = await screen.findByTestId("monetisation-rate-set");
  const blank = within(second).getByRole("textbox", { name: /Units of XXA/ });
  expect(blank).toHaveValue("");
  fireEvent.change(blank, { target: { value: "12" } });
  fireEvent.click(within(second).getByRole("button", { name: en["common.save"] }));
  await waitFor(() =>
    expect(state.set).toHaveBeenLastCalledWith({ currency: "XXA", perUsd: 12, note: null }),
  );
});

it("FXR-7 each refusal of the two doors is drawn in its own words through the console's refusal reader, the dialog stays open and its button can be pressed again; an unknown code draws the console's generic line and never its text uf:A25.18", async () => {
  draw();
  fireEvent.click(within(await table()).getByTestId("fx-rate-actions-XTS-edit"));
  const dialog = await screen.findByTestId("monetisation-rate-set");
  const save = within(dialog).getByRole("button", { name: en["common.save"] });
  for (const [code, key] of [
    ["unknownCurrency", "admin.rates.refusal.unknownCurrency"],
    ["badValue", "admin.rates.refusal.badValue"],
    ["permissionDenied", "admin.packages.error.denied"],
    ["private-detail-of-the-door", "admin.packages.error.unknown"],
  ] as const) {
    state.set.mockRejectedValueOnce(new MonetisationDoorError(code, "P0D01"));
    fireEvent.click(save);
    await waitFor(() =>
      expect(screen.getByTestId("monetisation-rate-set-error"), code).toHaveTextContent(en[key]),
    );
    expect(screen.getByTestId("monetisation-rate-set")).toBeVisible();
    expect(save).toBeEnabled();
  }
  expect(document.body).not.toHaveTextContent("private-detail-of-the-door");
  expect(state.set).toHaveBeenCalledTimes(4);
  fireEvent.click(within(dialog).getByRole("button", { name: en["common.cancel"] }));
  await waitFor(() => expect(screen.queryByTestId("monetisation-rate-set")).toBeNull());

  state.clear.mockRejectedValueOnce(new MonetisationDoorError("nothingChanged", "P0D01"));
  fireEvent.click(within(await table()).getByTestId("fx-rate-actions-XTS-delete"));
  const remove = await screen.findByTestId("monetisation-rate-remove");
  fireEvent.click(within(remove).getByTestId("monetisation-rate-remove-confirm"));
  expect(await screen.findByTestId("monetisation-rate-remove-error")).toHaveTextContent(
    en["admin.rates.refusal.nothingChanged"],
  );
  expect(screen.getByTestId("monetisation-rate-remove")).toBeVisible();
});

it("FXR-8 Remove is offered only on a row that holds a hand rate; its confirmation asks by the currency's code in the removal look; Cancel calls nothing; Remove passes the second sign-in guard, calls the door, closes, and the read is made again; a viewer who may not write sees neither control uf:A25.19", async () => {
  draw();
  const frame = await table();
  expect(within(frame).getByTestId("fx-rate-actions-XTS-delete")).toHaveAccessibleName(
    `${en["admin.rates.remove"]} — XTS`,
  );
  expect(within(frame).getByTestId("fx-rate-actions-XTS-edit")).toHaveAccessibleName(
    `${en["admin.rates.set"]} — XTS`,
  );
  expect(within(frame).queryByTestId("fx-rate-actions-XXA-delete")).toBeNull();
  expect(within(frame).queryByTestId("fx-rate-actions-XBA-delete")).toBeNull();
  expect(within(frame).getByTestId("fx-rate-actions-XXA-edit")).toBeVisible();

  fireEvent.click(within(frame).getByTestId("fx-rate-actions-XTS-delete"));
  let dialog = await screen.findByTestId("monetisation-rate-remove");
  expect(dialog).toHaveTextContent("Remove the hand rate of XTS?");
  fireEvent.click(within(dialog).getByRole("button", { name: en["common.cancel"] }));
  await waitFor(() => expect(screen.queryByTestId("monetisation-rate-remove")).toBeNull());
  expect(state.clear).not.toHaveBeenCalled();
  expect(state.guard).not.toHaveBeenCalled();

  const reads = state.rates.mock.calls.length;
  fireEvent.click(within(await table()).getByTestId("fx-rate-actions-XTS-delete"));
  dialog = await screen.findByTestId("monetisation-rate-remove");
  const confirm = within(dialog).getByRole("button", { name: en["admin.rates.remove"] });
  expect(confirm.className).toContain("destructive");
  fireEvent.click(confirm);
  await waitFor(() => expect(screen.queryByTestId("monetisation-rate-remove")).toBeNull());
  expect(state.clear).toHaveBeenCalledTimes(1);
  expect(state.clear).toHaveBeenCalledWith("XTS");
  expect(state.guard.mock.invocationCallOrder[0]).toBeLessThan(
    state.clear.mock.invocationCallOrder[0] ?? 0,
  );
  await waitFor(() => expect(state.rates.mock.calls.length).toBeGreaterThan(reads));

  cleanup();
  draw({ set: false, clear: false });
  const readOnly = await table();
  expect(within(readOnly).queryByTestId("fx-rate-actions-XTS-edit")).toBeNull();
  expect(within(readOnly).queryByTestId("fx-rate-actions-XTS-delete")).toBeNull();
  expect(cell(readOnly, "fx-rate-XTS-hand")).toHaveTextContent("58.5");
  cleanup();
  // The one who may set but not remove, and the other way round.
  draw({ set: true, clear: false });
  const setOnly = await table();
  expect(within(setOnly).getByTestId("fx-rate-actions-XTS-edit")).toBeVisible();
  expect(within(setOnly).queryByTestId("fx-rate-actions-XTS-delete")).toBeNull();
});

it("FXR-10 the rates Guide explains the block, every column, how to act and its next step to Operations, in English and Amharic uf:A25.21", async () => {
  for (const language of ["en", "am"] as const) {
    state.language = language;
    draw();
    await table();
    fireEvent.click(screen.getByTestId("admin-monetisation-rates-guide"));
    const body = await screen.findByTestId("admin-monetisation-rates-guide-body");
    const words = language === "en" ? en : am;
    const word = (key: string) => {
      const value = ownValue(words, key);
      expect(value).toBeDefined();
      return value ?? "";
    };
    expect(body).toHaveTextContent(words["admin.rates.guide.what"]);
    for (const key of ["currency", "service", "day", "hand", "applied"] as const) {
      const line = within(body).getByTestId(`admin-monetisation-rates-guide-col-${key}`);
      expect(line).toHaveTextContent(word(`admin.rates.guide.col.${key}`));
      expect(line).toHaveTextContent(word(`admin.rates.column.${key}`));
    }
    expect(body).toHaveTextContent(words["admin.rates.guide.how"]);
    const next = within(body).getByTestId("admin-monetisation-rates-guide-next");
    expect(next).toHaveTextContent(words["admin.rates.guide.next"]);
    expect(next).toHaveAttribute("href", "/admin/operations");
    cleanup();
  }
});
