import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { i18nStandIn } from "@/test/i18n-stand-in";

import { am } from "@/i18n/locales/am";
import { en } from "@/i18n/locales/en";
import { resetInstallOfferForTests } from "@/lib/install-offer";

import { InstallControl } from "./install-control";

const words = vi.hoisted(() => ({ lang: "en" as "en" | "am" }));
vi.mock("@/i18n", async (original) => {
  const { en: EN } = await import("@/i18n/locales/en");
  const { am: AM } = await import("@/i18n/locales/am");
  const { ownValue: own } = await import("@/lib/own-key");
  return {
    ...(await original<typeof import("@/i18n")>()),
    useI18n: () => ({
      ...i18nStandIn((key: string) => own(words.lang === "am" ? AM : EN, key), words.lang),
      language: words.lang,
    }),
  };
});

const CHROME = "Mozilla/5.0 (Linux; Android 13) Chrome/131.0 Mobile Safari/537.36";
function agent(userAgent: string) {
  Object.defineProperty(window.navigator, "userAgent", { value: userAgent, configurable: true });
}
function offerPrompt(outcome: "accepted" | "dismissed") {
  const event = Object.assign(new Event("beforeinstallprompt", { cancelable: true }), {
    prompt: vi.fn(async () => undefined),
    userChoice: Promise.resolve({ outcome }),
  });
  act(() => {
    window.dispatchEvent(event);
  });
  return event;
}

beforeEach(() => {
  resetInstallOfferForTests();
  words.lang = "en";
  agent(CHROME);
  window.matchMedia = vi.fn(() => ({ matches: false }) as MediaQueryList);
});
afterEach(() => resetInstallOfferForTests());

describe("REQ-039 the settings page's Install control", () => {
  it("INST-1 offered: Install shows the browser's prompt uf:S18.22", async () => {
    render(<InstallControl />);
    expect(screen.queryByTestId("settings-app")).toBeNull();
    const event = offerPrompt("accepted");
    expect(event.defaultPrevented).toBe(true);
    expect(screen.getByText(en["settings.app.install.help"])).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: en["settings.app.install.action"] }));
    expect(event.prompt).toHaveBeenCalledTimes(1);
  });
  it("INST-2 installed: an accepted prompt leaves nothing drawn uf:S18.23", async () => {
    render(<InstallControl />);
    offerPrompt("accepted");
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: en["settings.app.install.action"] }));
    });
    expect(screen.queryByTestId("settings-app")).toBeNull();
  });
  it("INST-10 the browser's appinstalled hides the control uf:S18.23", () => {
    render(<InstallControl />);
    offerPrompt("accepted");
    expect(screen.getByTestId("settings-app-install")).toBeInTheDocument();
    act(() => {
      window.dispatchEvent(new Event("appinstalled"));
    });
    expect(screen.queryByTestId("settings-app")).toBeNull();
  });
  it("INST-3 dismissed: the spent prompt is gone until the browser offers again uf:S18.24", async () => {
    render(<InstallControl />);
    offerPrompt("dismissed");
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: en["settings.app.install.action"] }));
    });
    expect(screen.queryByTestId("settings-app-install")).toBeNull();
    offerPrompt("dismissed");
    expect(screen.getByTestId("settings-app-install")).toBeInTheDocument();
  });
  it("INST-4 not offered: nothing is drawn uf:S18.25", () => {
    render(<InstallControl />);
    expect(screen.queryByTestId("settings-app")).toBeNull();
  });
  it("INST-5 Telegram's or Facebook's in-app browser: the Chrome nudge, in both languages uf:S18.26", () => {
    agent(`${CHROME} Telegram-Android/11.2.0`);
    const { unmount } = render(<InstallControl />);
    expect(screen.getByTestId("settings-app-inApp")).toHaveTextContent(
      en["settings.app.inApp.hint"],
    );
    unmount();
    agent(`${CHROME} [FBAN/EMA;FBAV/400.0]`);
    words.lang = "am";
    render(<InstallControl />);
    expect(screen.getByTestId("settings-app-inApp")).toHaveTextContent(
      am["settings.app.inApp.hint"],
    );
  });
  it("INST-6 an iPhone: Share, then Add to Home Screen, in both languages uf:S18.27", () => {
    agent("Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) Safari/604.1");
    const { unmount } = render(<InstallControl />);
    expect(screen.getByTestId("settings-app-ios")).toHaveTextContent(en["settings.app.ios.hint"]);
    unmount();
    words.lang = "am";
    render(<InstallControl />);
    expect(screen.getByTestId("settings-app-ios")).toHaveTextContent(am["settings.app.ios.hint"]);
  });
});
