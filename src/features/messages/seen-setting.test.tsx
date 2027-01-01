import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { am } from "@/i18n/locales/am";
import { en } from "@/i18n/locales/en";
import { ownValue } from "@/lib/own-key";
import { readFailed } from "@/lib/reader-failure";
import { i18nStandIn } from "@/test/i18n-stand-in";
import { providerError } from "@/test/provider-errors";

/**
 * lovable-lset3 (INC-1701, DEC-677, DEC-754) — the section "Messages" of My settings: nothing
 * while the read is out, a failed read with Retry, the switch as the door holds it with its one
 * line of help in both languages, a press that writes once and reads again, every press disabled
 * while one saves, and a refusal's words through the one refusal reader with the switch left as
 * the door holds it. Seams: the service's two doors; the words are the real catalogues.
 */
const service = vi.hoisted(() => ({ readMessagingPrefs: vi.fn(), setSeenMarks: vi.fn() }));
const state = vi.hoisted(() => ({ language: "en" }));
vi.mock("@/i18n", async (original) => ({
  ...(await original<typeof import("@/i18n")>()),
  useI18n: () => ({
    ...i18nStandIn(
      (key: string) => ownValue(state.language === "en" ? en : am, key),
      state.language,
    ),
    language: state.language,
  }),
}));
vi.mock("./seen-setting-service", async (original) => ({
  ...(await original<typeof import("./seen-setting-service")>()),
  readMessagingPrefs: service.readMessagingPrefs,
  setSeenMarks: service.setSeenMarks,
}));

import { SeenSetting } from "./seen-setting";

function draw() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={client}>
      <SeenSetting />
    </QueryClientProvider>,
  );
}
const toggle = () => screen.findByTestId("seen-setting-switch");

beforeEach(() => {
  state.language = "en";
  service.readMessagingPrefs.mockReset();
  service.setSeenMarks.mockReset();
  service.readMessagingPrefs.mockResolvedValue({ seenMarks: true });
  service.setSeenMarks.mockResolvedValue(undefined);
});

describe("My settings, Messages: the Seen switch (lovable-lset3)", () => {
  it("SEEN-1 nothing is drawn while the read is out; then the heading, the switch as the door holds it and its line of help, in both languages", async () => {
    let answer: (value: { seenMarks: boolean }) => void = () => undefined;
    service.readMessagingPrefs.mockReturnValueOnce(
      new Promise((resolve) => {
        answer = resolve;
      }),
    );
    const view = draw();
    expect(screen.queryByTestId("seen-setting")).toBeNull();
    answer({ seenMarks: false });
    expect(await toggle()).toHaveAttribute("aria-checked", "false");
    const section = screen.getByTestId("seen-setting");
    expect(section).toHaveTextContent(en["nav.messages"]);
    expect(screen.getByRole("switch", { name: en["settings.seen.label"] })).toBe(await toggle());
    expect(section).toHaveTextContent(en["settings.seen.help"]);
    view.unmount();

    state.language = "am";
    draw();
    expect(await toggle()).toHaveAttribute("aria-checked", "true");
    expect(screen.getByRole("switch", { name: am["settings.seen.label"] })).toBeInTheDocument();
    expect(screen.getByTestId("seen-setting")).toHaveTextContent(am["settings.seen.help"]);
  });

  it("SEEN-2 a failed read is said with Retry, and Retry reads again", async () => {
    service.readMessagingPrefs.mockRejectedValueOnce(readFailed(providerError("TypeError")));
    draw();
    expect(await screen.findByTestId("seen-setting-failed")).toBeInTheDocument();
    expect(screen.queryByTestId("seen-setting-switch")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: en["common.retry"] }));
    expect(await toggle()).toHaveAttribute("aria-checked", "true");
    expect(service.readMessagingPrefs).toHaveBeenCalledTimes(2);
  });

  it("SEEN-3 a press writes the other state once, the switch is disabled while it saves, and the door is read again", async () => {
    let saved: () => void = () => undefined;
    service.setSeenMarks.mockReturnValueOnce(
      new Promise<void>((resolve) => {
        saved = resolve;
      }),
    );
    draw();
    fireEvent.click(await toggle());
    expect(service.setSeenMarks.mock.calls).toEqual([[false]]);
    await waitFor(async () => expect(await toggle()).toBeDisabled());
    service.readMessagingPrefs.mockResolvedValue({ seenMarks: false });
    saved();
    await waitFor(async () => expect(await toggle()).toHaveAttribute("aria-checked", "false"));
    expect(await toggle()).toBeEnabled();
    expect(service.readMessagingPrefs).toHaveBeenCalledTimes(2);
    expect(screen.queryByTestId("seen-setting-refused")).toBeNull();
  });

  it("SEEN-4 a refused press says the refusal's words, the switch keeps the state the door holds, and the next press clears the words", async () => {
    service.setSeenMarks.mockRejectedValueOnce(
      readFailed({ message: "rateLimited", code: "P0D01" }),
    );
    draw();
    fireEvent.click(await toggle());
    const refused = await screen.findByTestId("seen-setting-refused");
    expect(refused).toHaveAttribute("role", "alert");
    expect(refused.textContent).not.toBe("");
    expect(refused).not.toHaveTextContent("rateLimited");
    expect(await toggle()).toHaveAttribute("aria-checked", "true");
    expect(await toggle()).toBeEnabled();
    expect(service.readMessagingPrefs).toHaveBeenCalledTimes(1);
    fireEvent.click(await toggle());
    await waitFor(() => expect(screen.queryByTestId("seen-setting-refused")).toBeNull());
    expect(service.setSeenMarks.mock.calls).toEqual([[false], [false]]);
  });
});
