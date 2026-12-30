import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { en } from "@/i18n/locales/en";
import { ownValue } from "@/lib/own-key";
import { i18nStandIn } from "@/test/i18n-stand-in";

const state = vi.hoisted(() => ({ shipped: vi.fn() }));
vi.mock("@/i18n", async (original) => ({
  ...(await original<typeof import("@/i18n")>()),
  useI18n: () => i18nStandIn((key: string) => ownValue(en, key), "en"),
}));
vi.mock("@/i18n/compiled-catalog", async (original) => ({
  ...(await original<typeof import("@/i18n/compiled-catalog")>()),
  shippedCatalogues: state.shipped,
}));

import { unknownNames } from "./names-check";
import { NamesNotice } from "./names-notice";

const SHIPPED = {
  en: { "scratch.settings": "My settings", "scratch.post": " Post an ad " },
  am: { "scratch.settings": "የእኔ ቅንብሮች" },
};
function draw(text: string, language: string) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  render(
    <QueryClientProvider client={client}>
      <NamesNotice text={text} language={language} />
    </QueryClientProvider>,
  );
}
afterEach(() => {
  cleanup();
  state.shipped.mockReset();
});

describe("the names in a Help answer that the site does not show (lovable-lx10, DEC-751)", () => {
  it("NMW-0 a name is looked for among the shipped words of the answer's language, letter for letter; a language with no shipped words, words still on their way and a text that names nothing are not judged", () => {
    expect(unknownNames('Open "My settings", then "Post an ad".', "en", SHIPPED)).toEqual([]);
    expect(unknownNames('Open "my settings" or "Settings".', "en", SHIPPED)).toEqual([
      "my settings",
      "Settings",
    ]);
    expect(unknownNames("«የእኔ ቅንብሮች» እና «ቅንብሮች»", "am", SHIPPED)).toEqual(["ቅንብሮች"]);
    expect(unknownNames('Open "My settings".', "am", SHIPPED)).toEqual(["My settings"]);
    expect(unknownNames('Open "Nowhere".', "sw", SHIPPED)).toEqual([]);
    expect(unknownNames('Open "Nowhere".', "toString", SHIPPED)).toEqual([]);
    expect(unknownNames('Open "Nowhere".', "en", undefined)).toEqual([]);
    expect(unknownNames("Open nothing.", "en", SHIPPED)).toEqual([]);
  });

  it("NMW-1 under the answer being written, each name in quotation marks that is no word of the site is listed in a warning that refuses nothing; it goes when the name is put right; a text that names nothing asks for no words; words that cannot be read say nothing uf:A47.11", async () => {
    state.shipped.mockResolvedValue(SHIPPED);
    draw('Open "Settings", then "My settings" and "Sign in".', "en");
    expect((await screen.findByTestId("inbox-answer-names")).textContent).toBe(
      "Not a word on the site: Settings, Sign in. Put only the exact name of a menu item, button or link in quotation marks.",
    );
    expect(screen.getByRole("status")).toBe(screen.getByTestId("inbox-answer-names"));
    cleanup();

    draw('Open "My settings".', "en");
    await vi.waitFor(() => expect(state.shipped).toHaveBeenCalledTimes(2));
    expect(screen.queryByTestId("inbox-answer-names")).toBeNull();
    cleanup();
    state.shipped.mockClear();

    draw("Open your settings.", "en");
    expect(screen.queryByTestId("inbox-answer-names")).toBeNull();
    expect(state.shipped).not.toHaveBeenCalled();
    cleanup();

    state.shipped.mockRejectedValue(new Error("scratch: no words"));
    draw('Open "Nowhere".', "en");
    await vi.waitFor(() => expect(state.shipped).toHaveBeenCalled());
    expect(screen.queryByTestId("inbox-answer-names")).toBeNull();
  });
});
