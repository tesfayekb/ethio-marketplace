import { act, cleanup, render, screen } from "@testing-library/react";
import type { ComponentType } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { en } from "@/i18n/locales/en";
import { ownValue } from "@/lib/own-key";
import { i18nStandIn } from "@/test/i18n-stand-in";

const state = vi.hoisted(() => ({ load: vi.fn(), log: vi.fn() }));
vi.mock("@/lib/load-once", () => ({
  loadOnce: () => ({ ready: () => null, load: state.load }),
}));
vi.mock("@/lib/on-demand-failure", async (original) => ({
  ...(await original<typeof import("@/lib/on-demand-failure")>()),
  logOnDemandFailure: state.log,
}));
vi.mock("@/i18n", async (original) => ({
  ...(await original<typeof import("@/i18n")>()),
  useI18n: () => i18nStandIn((key: string) => ownValue(en, key)),
}));

import { KitScope } from "./kit-scope";

beforeEach(() => {
  state.load.mockReset();
  state.log.mockReset().mockReturnValue(true);
});
afterEach(cleanup);

describe("the kit's on-demand states (LTR-1)", () => {
  it("KSL-1 waiting is named and an arrived panel replaces it uf:A14.14", async () => {
    let release: (panel: ComponentType) => void = () => undefined;
    state.load.mockImplementationOnce(
      () =>
        new Promise<ComponentType>((resolve) => {
          release = resolve;
        }),
    );
    render(<KitScope lang="am" rtl={false} guard={async (action) => action()} />);
    expect(screen.getByText(en["admin.translations.kit.loading"])).toBeTruthy();
    await act(async () =>
      release(() => <section aria-label={en["admin.translations.kit.term.title"]} />),
    );
    expect(
      screen.getByRole("region", { name: en["admin.translations.kit.term.title"] }),
    ).toBeTruthy();
    expect(screen.queryByText(en["admin.translations.kit.loading"])).toBeNull();
    expect(state.log).not.toHaveBeenCalled();
  });

  it("KSL-2 a failed panel download says so in place and offers Refresh uf:A14.14", async () => {
    const failure = new Error("the planted download failed");
    state.load.mockRejectedValueOnce(failure);
    render(<KitScope lang="am" rtl={false} guard={async (action) => action()} />);
    expect(await screen.findByRole("alert")).toHaveTextContent(en["common.loadFailed"]);
    expect(screen.getByTestId("kit-load-failed-refresh")).toHaveTextContent(
      en["common.refreshPage"],
    );
    expect(state.log).toHaveBeenCalledWith("the term list", failure);
  });

  it("KSL-3 leaving the kit before its download fails writes no abandoned-download report uf:A14.14", async () => {
    let reject: (error: Error) => void = () => undefined;
    state.load.mockImplementationOnce(
      () =>
        new Promise<ComponentType>((_, refuse) => {
          reject = refuse;
        }),
    );
    const page = render(<KitScope lang="am" rtl={false} guard={async (action) => action()} />);
    expect(screen.getByText(en["admin.translations.kit.loading"])).toBeTruthy();
    page.unmount();
    await act(async () => reject(new Error("the abandoned download failed")));
    expect(state.log).not.toHaveBeenCalled();
    expect(screen.queryByRole("alert")).toBeNull();
  });
});
