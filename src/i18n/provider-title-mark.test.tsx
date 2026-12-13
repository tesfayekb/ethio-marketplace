import { act, render, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { en } from "@/i18n/locales/en";
import { setTitleMark } from "@/lib/title-mark";

/**
 * LB item 3 — in the base language the one title writer (applyPageHead) loads once a tab's mark
 * arrives, writes "(n) " before the page's title, and takes it away when the mark clears.
 */
vi.mock("@/lib/supabase-door", () => ({
  projectEnv: () => ({ url: "https://abcdefghijklmnop.supabase.co", key: "publishable" }),
}));
vi.mock("@/features/auth/preferred-language", () => ({
  fetchPreferredLanguage: () => Promise.resolve({ ok: true, code: null }),
  savePreferredLanguage: () => Promise.resolve({ ok: true }),
}));
vi.mock("./bundle", () => ({
  fetchUiBundle: () => Promise.resolve({ bundle: null, reason: "test" }),
  fetchEntityBundle: () => Promise.resolve({ bundle: null, reason: "test" }),
}));

const { I18nProvider } = await import("./provider");

beforeEach(() => {
  setTitleMark(null);
  window.localStorage.clear();
  document.head.innerHTML =
    '<title>base</title><meta property="og:title"><meta name="ethio-head" content=\'["head.home.title",null,null,null]\'>';
  document.title = en["head.home.title"];
  vi.stubGlobal(
    "fetch",
    vi.fn(() => new Promise(() => undefined)),
  );
});
afterEach(() => {
  setTitleMark(null);
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("the tab's mark in the base language (LB item 3)", () => {
  it("PTM-1 a mark loads the one title writer and leads the title; a cleared mark leaves it plain uf:S6a.8", async () => {
    render(
      <I18nProvider>
        <p>page</p>
      </I18nProvider>,
    );
    expect(document.title).toBe(en["head.home.title"]);
    act(() => setTitleMark("(99+) "));
    await waitFor(() => expect(document.title).toBe(`(99+) ${en["head.home.title"]}`));
    act(() => setTitleMark(null));
    await waitFor(() => expect(document.title).toBe(en["head.home.title"]));
  });
});
