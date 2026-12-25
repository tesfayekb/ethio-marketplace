import { PROVIDER_ERRORS } from "@/test/provider-errors";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, screen, waitFor, within } from "@testing-library/react";
import { renderPanel as render } from "@/components/ui/dialog-parts-test-render";
import type { ReactNode } from "react";
import { beforeEach, expect, it, vi } from "vitest";
import { en } from "@/i18n/locales/en";
import { ownValue } from "@/lib/own-key";
import { i18nStandIn } from "@/test/i18n-stand-in";
const state = vi.hoisted(() => ({ rpc: vi.fn(), read: true, write: true, guard: vi.fn() }));
vi.mock("@/i18n", async (original) => ({
  ...(await original<typeof import("@/i18n")>()),
  useI18n: () => ({
    ...i18nStandIn((key: string) => ownValue(en, key), "en"),
    publicLanguages: [
      { code: "en", name_native: "English" },
      { code: "am", name_native: "Amharic" },
    ],
    language: "en",
  }),
}));
vi.mock("@/lib/supabase-door", () => ({ rpc: state.rpc }));
vi.mock("./safety-service", async (original) => ({
  ...(await original<typeof import("./safety-service")>()),
  useSafetyOverview: () => ({ data: { markets: [] }, error: null, refetch: vi.fn() }),
}));
vi.mock("@/features/permissions/use-may-call", async (original) => ({
  ...(await original<typeof import("@/features/permissions/use-may-call")>()),
  useMayCall: () => ({
    loading: false,
    error: null,
    mayCall: ({ door }: { door: string }) =>
      door === "admin_age_phrases"
        ? state.read
        : door === "admin_age_phrase_set"
          ? state.write
          : false,
  }),
}));

vi.mock("@/features/auth/mfa/step-up-gate", () => ({
  StepUpGate: ({ children }: { children: (guard: () => unknown) => ReactNode }) =>
    children(state.guard),
}));
vi.mock("@/features/admin/admin-context", () => ({
  useAdminShellIfAny: () => ({ mayOpenSection: () => false }),
}));
vi.mock("@tanstack/react-router", async (original) => ({
  ...(await original<typeof import("@tanstack/react-router")>()),
  useNavigate: () => vi.fn(),
  useRouterState: ({ select }: { select: (state: { matches: unknown[] }) => unknown }) =>
    select({ matches: [] }),
  Link: ({ to, children, ...rest }: { to: string; children: ReactNode }) => (
    <a href={to} {...rest}>
      {children}
    </a>
  ),
}));
import { SafetyWordsPage } from "./words-page";
const row = {
  id: "a",
  language: "en",
  kind: "age",
  form: "I am {n} years old",
  country: null,
  on: true,
};
function draw() {
  return render(
    <QueryClientProvider
      client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}
    >
      <SafetyWordsPage />
    </QueryClientProvider>,
  );
}
beforeEach(() => {
  state.read = true;
  state.write = true;
  state.guard.mockReset().mockImplementation((job: () => unknown) => job());
  state.rpc.mockReset().mockImplementation(async (name: string) => ({
    data: name === "admin_age_phrases" ? [row] : { ok: true, id: "a" },
    error: null,
  }));
});
for (const width of [360, 768, 1280])
  it(`AGP-U1 ${width}: age phrase, language, kind, every market and on/off uf:A41.9`, async () => {
    Object.defineProperty(window, "innerWidth", { configurable: true, value: width });
    state.rpc.mockResolvedValue({
      data: [row, { ...row, id: "b", kind: "school", form: "I am at primary school", on: false }],
      error: null,
    });
    draw();
    const card = await screen.findByTestId("age-phrase-a-card");
    expect(card).toHaveTextContent("I am {n} years old");
    expect(card).toHaveTextContent("English");
    expect(card).toHaveTextContent("An age");
    expect(card).toHaveTextContent("Every market");
    expect(card).toHaveTextContent("On");
    expect(screen.getByTestId("age-phrase-b-card")).toHaveTextContent("A school year");
    expect(screen.getByTestId("age-phrase-b-card")).toHaveTextContent("Off");
    expect(screen.getByTestId("age-phrases")).toHaveTextContent(en["admin.safety.agePhrases.body"]);
  });
it("AGP-U2 absent without permission sends no read, read-only sends no writes uf:A41.10", async () => {
  state.read = false;
  const a = draw();
  expect(screen.queryByTestId("age-phrases")).toBeNull();
  expect(state.rpc).not.toHaveBeenCalledWith("admin_age_phrases");
  a.unmount();
  state.read = true;
  state.write = false;
  draw();
  await screen.findByTestId("age-phrase-a-card");
  expect(screen.queryByTestId("age-phrase-add")).toBeNull();
  expect(screen.queryByTestId("age-phrase-actions-a-edit")).toBeNull();
});
it("AGP-U3 empty, failed read and Retry uf:A41.9", async () => {
  state.rpc
    .mockResolvedValueOnce({ data: null, error: PROVIDER_ERRORS.TypeError })
    .mockResolvedValueOnce({ data: [], error: null });
  draw();
  await screen.findByTestId("age-phrases-failed");
  fireEvent.click(screen.getByRole("button", { name: "Retry" }));
  expect(await screen.findByTestId("age-phrases-empty")).toHaveTextContent(
    "No phrases about age yet.",
  );
});
it("AGP-U4 adding a phrase sends every field and rereads; invalid number place sends nothing uf:A41.11", async () => {
  draw();
  fireEvent.click(await screen.findByTestId("age-phrase-add"));
  await screen.findByTestId("age-phrase-editor");
  fireEvent.change(screen.getByTestId("age-phrase-text"), { target: { value: "I am years old" } });
  fireEvent.change(screen.getByTestId("age-phrase-language"), { target: { value: "en" } });
  fireEvent.click(screen.getByTestId("age-phrase-save"));
  expect(await screen.findByTestId("age-phrase-form-failed")).toHaveTextContent(
    "Write the phrase with {n} once where the number stands.",
  );
  expect(state.rpc.mock.calls.some(([name]) => name === "admin_age_phrase_set")).toBe(false);
  fireEvent.change(screen.getByTestId("age-phrase-text"), {
    target: { value: "I am {n} years old" },
  });
  fireEvent.click(screen.getByTestId("age-phrase-save"));
  await waitFor(() =>
    expect(state.rpc).toHaveBeenCalledWith("admin_age_phrase_set", {
      p_id: null,
      p_language: "en",
      p_kind: "age",
      p_form: "I am {n} years old",
      p_country: null,
      p_on: true,
    }),
  );
  await waitFor(() => expect(screen.queryByTestId("age-phrase-editor")).toBeNull());
  expect(state.guard).toHaveBeenCalledTimes(1);
});
it("AGP-U5 edit round-trips stored fields, changes kind and on, and a refused save keeps the phrase uf:A41.12 uf:A41.13", async () => {
  state.rpc.mockImplementation(async (name: string) =>
    name === "admin_age_phrases"
      ? {
          data: [{ ...row, language: "am", kind: "school", country: "KE", on: false }],
          error: null,
        }
      : { data: { ok: false, message: "badValue:form", code: "P0D01" }, error: null },
  );
  draw();
  await screen.findByTestId("age-phrase-a-card");
  fireEvent.click(
    within(screen.getByTestId("data-table-cards")).getByRole("button", { name: /Change phrase/ }),
  );
  await screen.findByTestId("age-phrase-editor");
  expect(screen.getByTestId("age-phrase-language")).toHaveValue("am");
  expect(screen.getByTestId("age-phrase-kind")).toHaveValue("school");
  expect(screen.getByTestId("age-phrase-market")).toHaveValue("KE");
  expect(screen.getByTestId("age-phrase-on")).not.toBeChecked();
  fireEvent.click(screen.getByTestId("age-phrase-save"));
  expect(await screen.findByTestId("age-phrase-save-failed")).toHaveTextContent(
    "Write the phrase with {n} once where the number stands.",
  );
  expect(screen.getByTestId("age-phrase-text")).toHaveValue(row.form);
  expect(state.rpc).toHaveBeenCalledWith("admin_age_phrase_set", {
    p_id: "a",
    p_language: "am",
    p_kind: "school",
    p_form: row.form,
    p_country: "KE",
    p_on: false,
  });
  fireEvent.click(screen.getByTestId("age-phrase-cancel"));
  await waitFor(() => expect(screen.queryByTestId("age-phrase-editor")).toBeNull());
});
it("AGP-U6 change an age to a school phrase and switch it off, saving every field uf:A41.12", async () => {
  draw();
  await screen.findByTestId("age-phrase-a-card");
  fireEvent.click(
    within(screen.getByTestId("data-table-cards")).getByRole("button", { name: /Change phrase/ }),
  );
  await screen.findByTestId("age-phrase-editor");
  fireEvent.change(screen.getByTestId("age-phrase-text"), {
    target: { value: "I am in primary school" },
  });
  fireEvent.change(screen.getByTestId("age-phrase-kind"), { target: { value: "school" } });
  fireEvent.click(screen.getByTestId("age-phrase-on"));
  fireEvent.click(screen.getByTestId("age-phrase-save"));
  await waitFor(() =>
    expect(state.rpc).toHaveBeenCalledWith("admin_age_phrase_set", {
      p_id: "a",
      p_language: "en",
      p_kind: "school",
      p_form: "I am in primary school",
      p_country: null,
      p_on: false,
    }),
  );
  await waitFor(() => expect(screen.queryByTestId("age-phrase-editor")).toBeNull());
});
it("AGP-U7 the table's Columns and kept page controls work uf:A41.14", async () => {
  state.rpc.mockResolvedValue({
    data: Array.from({ length: 26 }, (_, index) => ({
      ...row,
      id: `p${index}`,
      form: `Age phrase ${index} {n}`,
    })),
    error: null,
  });
  draw();
  await screen.findByTestId("age-phrase-p0-card");
  expect(screen.getByTestId("age-phrases-pagination-range")).toHaveTextContent("1–25 of 26");
  fireEvent.click(screen.getByTestId("age-phrases-pagination-next"));
  expect(screen.getByTestId("age-phrases-pagination-range")).toHaveTextContent("26–26 of 26");
  expect(screen.queryByTestId("age-phrase-p0-card")).toBeNull();
  expect(screen.getByTestId("age-phrase-p25-card")).toBeVisible();
  fireEvent.click(screen.getByRole("button", { name: "Columns" }));
  const field = await screen.findByRole("switch", { name: "Language" });
  expect(field).toBeChecked();
  fireEvent.click(field);
  await waitFor(() => expect(screen.queryByTestId("data-table-col-language")).toBeNull());
  fireEvent.click(screen.getByRole("button", { name: "Done" }));
  fireEvent.change(screen.getByTestId("age-phrases-pagination-size"), { target: { value: "50" } });
  expect(screen.getByTestId("age-phrases-pagination-range")).toHaveTextContent("1–26 of 26");
});
