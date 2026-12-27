import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { renderHook, waitFor } from "@testing-library/react";
import type { ReactNode } from "react";
import { beforeEach, expect, it, vi } from "vitest";

const state = vi.hoisted(() => ({
  language: "en",
  country: "KE" as string | null,
  read: vi.fn(),
}));
vi.mock("@/i18n", async (original) => ({
  ...(await original<typeof import("@/i18n")>()),
  useI18n: () => ({ language: state.language }),
}));
vi.mock("@/components/shell-context", () => ({
  useShell: () => ({ locationCountry: state.country }),
}));
vi.mock("./contact-service", async (original) => ({
  ...(await original<typeof import("./contact-service")>()),
  readHelpPage: (language: string, country: string | null) => state.read(language, country),
}));

import { useHelpAnswers } from "./use-help-answers";

const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
const wrapper = ({ children }: { children: ReactNode }) => (
  <QueryClientProvider client={client}>{children}</QueryClientProvider>
);

beforeEach(() => {
  client.clear();
  state.language = "en";
  state.country = "KE";
  state.read.mockReset().mockResolvedValue([]);
});

it("UHA-1 Help's one read asks by the page's language and the viewing market, once while the pair stays, and again for another language or market uf:S26.1", async () => {
  const first = renderHook(() => useHelpAnswers(), { wrapper });
  await waitFor(() => expect(first.result.current.isSuccess).toBe(true));
  expect(state.read.mock.calls).toEqual([["en", "KE"]]);
  // The same pair drawn again asks nothing new.
  first.rerender();
  expect(state.read).toHaveBeenCalledTimes(1);
  state.language = "am";
  first.rerender();
  await waitFor(() => expect(state.read).toHaveBeenCalledTimes(2));
  state.country = null;
  first.rerender();
  await waitFor(() => expect(state.read).toHaveBeenCalledTimes(3));
  expect(state.read.mock.calls.slice(1)).toEqual([
    ["am", "KE"],
    ["am", null],
  ]);
});

it("UHA-2 a failed read is the query's error, and it is not tried again by itself uf:S26.1", async () => {
  state.read.mockRejectedValue(new Error("scratch: no answer"));
  const { result } = renderHook(() => useHelpAnswers(), { wrapper });
  await waitFor(() => expect(result.current.isError).toBe(true));
  expect(state.read).toHaveBeenCalledTimes(1);
});
