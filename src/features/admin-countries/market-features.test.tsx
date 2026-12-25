import { act, fireEvent, render, screen, within } from "@testing-library/react";
import type { ReactNode } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import type { GuardFn } from "@/features/auth/mfa/use-step-up";
import { StepUpCancelled } from "@/features/auth/mfa/mfa-service";
import { en } from "@/i18n/locales/en";
import { ownValue } from "@/lib/own-key";
import { i18nStandIn } from "@/test/i18n-stand-in";

/**
 * lovable-lx2 part 1 (DEC-720) — a market's features in the country editor (A23.16 to A23.19):
 * the real list, the real confirm, the console's real switch and the family's real words; the one
 * mutation and the step-up guard are the seams.
 */
const state = vi.hoisted(() => ({
  mutateAsync: vi.fn(),
  pending: false,
  /** The doors the caller may call: each control is switched by its own. */
  doors: [] as string[],
}));

vi.mock("@/i18n", async (original) => ({
  ...(await original<typeof import("@/i18n")>()),
  // The Amharic of this part's keys lands after it (ruling 1): these tests draw English.
  useI18n: () => ({
    ...i18nStandIn((key: string) => ownValue(en, key), "en"),
    has: () => false,
    language: "en",
  }),
}));
vi.mock("@/features/permissions/use-may-call", () => ({
  useMayCall: () => ({ mayCall: ({ door }: { door: string }) => state.doors.includes(door) }),
}));
vi.mock("./use-countries", () => ({
  useMarketFeature: () => ({ mutateAsync: state.mutateAsync, isPending: state.pending }),
}));
vi.mock("@tanstack/react-router", async (original) => ({
  ...(await original<typeof import("@tanstack/react-router")>()),
  Link: ({ to, children, ...rest }: { to: string; children: ReactNode }) => (
    <a href={to} {...rest}>
      {children}
    </a>
  ),
}));

import { MarketFeatures } from "./market-features";
import type { FeatureState, MarketFeature } from "./market-readiness";

const guardCalls = vi.fn();
const guard: GuardFn = async (action) => {
  guardCalls();
  return action();
};
const feature = (name: string, featureState: FeatureState, charges = false): MarketFeature => ({
  feature: name,
  state: featureState,
  charges,
});
const ALL = [
  feature("messages", "on"),
  feature("shops", "off"),
  feature("paid_ads", "not_ready", true),
];
const READY = "admin_market_feature_ready";
const SET = "admin_market_feature_set";
const WRITER = [READY, SET];
const READER: string[] = [];
const draw = (
  features: readonly MarketFeature[] = ALL,
  doors: string[] = WRITER,
  writable = true,
) => {
  state.doors = doors;
  return render(
    <MarketFeatures
      code="KE"
      country="Kenya"
      features={features}
      writable={writable}
      guard={guard}
    />,
  );
};
const row = (name: string) => within(screen.getByTestId(`market-feature-${name}`));
const refused = (message: string) => ({ message, code: "P0D01", details: "", hint: "" });
const click = async (element: HTMLElement) => {
  await act(async () => {
    fireEvent.click(element);
  });
};
/** Types the note and presses the confirm's own button. */
async function confirm(name: string, note = "Checked with the team.") {
  const box = row(name);
  fireEvent.change(box.getByRole("textbox", { name: /Why are you changing this\?/ }), {
    target: { value: note },
  });
  await click(box.getByTestId("market-feature-confirm-yes"));
}

beforeEach(() => {
  state.mutateAsync.mockReset().mockResolvedValue(undefined);
  state.pending = false;
  guardCalls.mockReset();
});

describe("a market's features (lovable-lx2 part 1, DEC-720)", () => {
  it("MFT-1 for a writer: a list Features with each feature's name, its one line and its state; on and off are a switch named by the feature and described by its line, not ready says Checks not passed with Mark checks passed and no switch; a feature that charges says so uf:A23.16", () => {
    draw();
    const list = within(screen.getByRole("region", { name: "Features" }));
    expect(list.getAllByRole("listitem").map((item) => item.getAttribute("data-state"))).toEqual([
      "on",
      "off",
      "not_ready",
    ]);
    const messages = row("messages");
    expect(screen.getByTestId("market-feature-messages")).toHaveTextContent(
      "Buyers and sellers write to each other on the site.",
    );
    const on = messages.getByRole("switch", { name: "Messages" });
    expect(on).toBeChecked();
    expect(on).toHaveAccessibleDescription("Buyers and sellers write to each other on the site.");
    expect(messages.queryByTestId("market-feature-messages-charges")).toBeNull();
    const off = row("shops").getByRole("switch", { name: "Shops" });
    expect(off).not.toBeChecked();
    expect(screen.getByTestId("market-feature-shops")).toHaveTextContent(
      "Sellers open a shop with its own page and members.",
    );
    const paid = row("paid_ads");
    expect(screen.getByTestId("market-feature-paid_ads")).toHaveTextContent("Paid ads");
    expect(screen.getByTestId("market-feature-paid_ads")).toHaveTextContent(
      "Sellers pay to place an ad higher or show it in more places.",
    );
    expect(paid.getByTestId("market-feature-paid_ads-state")).toHaveTextContent(
      "Checks not passed",
    );
    expect(paid.queryByRole("switch")).toBeNull();
    expect(paid.getByRole("button", { name: "Mark checks passed" })).toBeEnabled();
    expect(paid.getByTestId("market-feature-paid_ads-charges")).toHaveTextContent(
      "It charges people.",
    );
  });

  it("MFT-2 for a reader without the right to write: each state in words (On, Off, Checks not passed) and no control at all uf:A23.16", () => {
    draw(ALL, READER);
    expect(row("messages").getByTestId("market-feature-messages-state")).toHaveTextContent("On");
    expect(row("shops").getByTestId("market-feature-shops-state")).toHaveTextContent("Off");
    expect(row("paid_ads").getByTestId("market-feature-paid_ads-state")).toHaveTextContent(
      "Checks not passed",
    );
    expect(screen.queryByRole("switch")).toBeNull();
    expect(screen.queryByRole("button")).toBeNull();
  });

  it("MFT-3 each control is switched by the door it calls: the right to set alone draws the switches and no Mark checks passed, the right to mark alone the button and the states in words; a read-only market draws none uf:A23.16", () => {
    const first = draw(ALL, [SET]);
    expect(screen.getAllByRole("switch")).toHaveLength(2);
    expect(screen.queryByRole("button", { name: "Mark checks passed" })).toBeNull();
    first.unmount();
    const second = draw(ALL, [READY]);
    expect(screen.queryByRole("switch")).toBeNull();
    expect(screen.getByRole("button", { name: "Mark checks passed" })).toBeInTheDocument();
    expect(row("messages").getByTestId("market-feature-messages-state")).toHaveTextContent("On");
    second.unmount();
    // A market that is read-only here draws no control, whatever the caller may call.
    draw(ALL, WRITER, false);
    expect(screen.queryByRole("switch")).toBeNull();
    expect(screen.queryByRole("button")).toBeNull();
  });

  it("MFT-4 a feature the site has no name for draws its key's plain form with its switch and no line; a market with no feature draws no list uf:A23.16", () => {
    const first = draw([feature("something_new", "off")]);
    const unknown = row("something_new");
    expect(unknown.getByRole("switch", { name: "something new" })).not.toBeChecked();
    expect(screen.getByTestId("market-feature-something_new").textContent).toBe("something new");
    first.unmount();
    const none = draw([]);
    expect(none.container.textContent).toBe("");
    expect(screen.queryByTestId("market-features")).toBeNull();
  });

  it("MFT-5 Mark checks passed asks for a note and says it switches nothing on; its button waits for the note, sends the feature and the trimmed note through the step-up guard, and the confirm closes once the door answers uf:A23.17", async () => {
    const view = draw();
    await click(row("paid_ads").getByRole("button", { name: "Mark checks passed" }));
    expect(state.mutateAsync).not.toHaveBeenCalled();
    const box = within(row("paid_ads").getByRole("group", { name: "Paid ads" }));
    expect(box.getByTestId("market-feature-confirm-words")).toHaveTextContent(
      "This doesn't switch it on. It only lets it be switched on.",
    );
    expect(box.getByTestId("market-feature-confirm-words")).not.toHaveTextContent(
      "It charges people.",
    );
    const note = box.getByRole("textbox", { name: /Why are you changing this\?/ });
    expect(note).toHaveAccessibleDescription("Up to 280 characters. It is kept in the audit log.");
    const yes = box.getByRole("button", { name: "Mark checks passed" });
    expect(yes).toBeDisabled();
    fireEvent.change(note, { target: { value: "   " } });
    expect(yes).toBeDisabled();
    fireEvent.change(note, { target: { value: "  Legal signed off.  " } });
    await click(yes);
    expect(guardCalls).toHaveBeenCalledTimes(1);
    expect(state.mutateAsync).toHaveBeenCalledWith({
      kind: "ready",
      code: "KE",
      feature: "paid_ads",
      note: "Legal signed off.",
    });
    expect(screen.queryByTestId("market-feature-confirm")).toBeNull();
    // The markets are read again: the feature is Off after it, with its switch.
    view.rerender(
      <MarketFeatures
        code="KE"
        country="Kenya"
        features={[
          ALL[0] as MarketFeature,
          ALL[1] as MarketFeature,
          feature("paid_ads", "off", true),
        ]}
        writable={true}
        guard={guard}
      />,
    );
    expect(row("paid_ads").getByRole("switch", { name: "Paid ads" })).not.toBeChecked();
    expect(row("paid_ads").queryByRole("button", { name: "Mark checks passed" })).toBeNull();
  });

  it("MFT-6 a note over 280 characters says so under the note and keeps the button closed; Cancel closes the confirm and sends nothing uf:A23.17", async () => {
    draw();
    await click(row("paid_ads").getByRole("button", { name: "Mark checks passed" }));
    const box = row("paid_ads");
    fireEvent.change(box.getByRole("textbox"), { target: { value: "x".repeat(281) } });
    expect(box.getByTestId("market-feature-note-refused")).toHaveTextContent(
      "Write a note of 1 to 280 characters.",
    );
    // The refusal is the box's own: it is marked and names the sentence (the one Field).
    expect(box.getByRole("textbox")).toBeInvalid();
    expect(box.getByRole("textbox")).toHaveAccessibleDescription(
      "Up to 280 characters. It is kept in the audit log. Write a note of 1 to 280 characters.",
    );
    expect(box.getByTestId("market-feature-confirm-yes")).toBeDisabled();
    fireEvent.change(box.getByRole("textbox"), { target: { value: "x".repeat(280) } });
    expect(box.queryByTestId("market-feature-note-refused")).toBeNull();
    expect(box.getByRole("textbox")).toBeValid();
    expect(box.getByTestId("market-feature-confirm-yes")).toBeEnabled();
    await click(box.getByRole("button", { name: "Cancel" }));
    expect(screen.queryByTestId("market-feature-confirm")).toBeNull();
    expect(state.mutateAsync).not.toHaveBeenCalled();
    expect(box.getByRole("button", { name: "Mark checks passed" })).toBeInTheDocument();
  });

  it("MFT-7 pressing the switch of a feature that is off opens the confirm in place and changes nothing: it says the feature starts now in the country (and that it charges people, when it does), asks for the note, and Turn on sends on with the note; the switch stays off until the door answers uf:A23.18", async () => {
    draw([feature("shops", "off"), feature("paid_ads", "off", true)]);
    await click(row("shops").getByRole("switch", { name: "Shops" }));
    expect(state.mutateAsync).not.toHaveBeenCalled();
    expect(row("shops").getByRole("switch", { name: "Shops" })).not.toBeChecked();
    const words = row("shops").getByTestId("market-feature-confirm-words");
    expect(words).toHaveTextContent("Shops starts now in Kenya.");
    expect(words).not.toHaveTextContent("It charges people.");
    expect(row("shops").getByTestId("market-feature-confirm-yes")).toHaveTextContent("Turn on");
    await confirm("shops", "Launch day.");
    expect(state.mutateAsync).toHaveBeenCalledWith({
      kind: "set",
      code: "KE",
      feature: "shops",
      on: true,
      note: "Launch day.",
    });
    expect(guardCalls).toHaveBeenCalledTimes(1);
    expect(row("shops").getByRole("switch", { name: "Shops" })).not.toBeChecked();
    expect(screen.queryByTestId("market-feature-confirm")).toBeNull();

    await click(row("paid_ads").getByRole("switch", { name: "Paid ads" }));
    expect(row("paid_ads").getByTestId("market-feature-confirm-words").textContent).toBe(
      "Paid ads starts now in Kenya.It charges people.",
    );
  });

  it("MFT-8 pressing the switch of a feature that is on says it stops now in the country and that nothing is deleted; Turn off sends off with the note, and one confirm is open at a time uf:A23.18", async () => {
    draw([feature("messages", "on"), feature("paid_ads", "on", true)]);
    await click(row("paid_ads").getByRole("switch", { name: "Paid ads" }));
    await click(row("messages").getByRole("switch", { name: "Messages" }));
    expect(screen.getAllByTestId("market-feature-confirm")).toHaveLength(1);
    const words = row("messages").getByTestId("market-feature-confirm-words");
    expect(words.textContent).toBe("Messages stops now in Kenya. Nothing is deleted.");
    expect(row("messages").getByRole("switch", { name: "Messages" })).toBeChecked();
    expect(row("messages").getByTestId("market-feature-confirm-yes")).toHaveTextContent("Turn off");
    await confirm("messages", "Abuse wave.");
    expect(state.mutateAsync).toHaveBeenCalledWith({
      kind: "set",
      code: "KE",
      feature: "messages",
      on: false,
      note: "Abuse wave.",
    });
    expect(row("messages").getByRole("switch", { name: "Messages" })).toBeChecked();
  });

  it.each([
    ["notReady", "Mark the checks as passed first."],
    ["unknownFeature", "This feature is not on record."],
    ["unknownCountry", "That market is not on record."],
    ["badValue:on", "This change was not accepted."],
    ["permissionDenied:markets:update", "You do not have permission to do that."],
  ] as const)(
    "MFT-9 the switch refused as %s says its sentence beside its feature and nowhere else; the confirm stays with the note uf:A23.19",
    async (code, words) => {
      state.mutateAsync.mockRejectedValue(refused(code));
      draw();
      await click(row("shops").getByRole("switch", { name: "Shops" }));
      await confirm("shops", "My note.");
      const line = row("shops").getByTestId("market-feature-shops-refusal");
      expect(line.textContent).toBe(words);
      expect(screen.getAllByRole("alert")).toHaveLength(1);
      expect(row("shops").getByRole("textbox")).toHaveValue("My note.");
      expect(row("shops").queryByRole("link")).toBeNull();
    },
  );

  it("MFT-10 launchRequired says to set the launch credits and days first, with a link to the monetisation page uf:A23.19", async () => {
    state.mutateAsync.mockRejectedValue(refused("launchRequired"));
    draw([feature("paid_ads", "off", true)]);
    await click(row("paid_ads").getByRole("switch", { name: "Paid ads" }));
    await confirm("paid_ads");
    const line = row("paid_ads").getByTestId("market-feature-paid_ads-refusal");
    expect(line).toHaveTextContent("Set the launch credits and days first.");
    expect(within(line).getByRole("link", { name: "Monetisation" })).toHaveAttribute(
      "href",
      "/admin/monetisation",
    );
  });

  it("MFT-11 the note the door refuses is said under the note, never beside the feature; a step-up the person cancels says nothing and keeps the confirm uf:A23.19", async () => {
    state.mutateAsync.mockRejectedValueOnce(refused("badValue:note"));
    draw();
    await click(row("paid_ads").getByRole("button", { name: "Mark checks passed" }));
    await confirm("paid_ads", "x");
    expect(row("paid_ads").getByTestId("market-feature-note-refused")).toHaveTextContent(
      "Write a note of 1 to 280 characters.",
    );
    expect(row("paid_ads").queryByTestId("market-feature-paid_ads-refusal")).toBeNull();
    state.mutateAsync.mockRejectedValueOnce(new StepUpCancelled());
    await click(row("paid_ads").getByTestId("market-feature-confirm-yes"));
    expect(screen.queryByRole("alert")).toBeNull();
    expect(row("paid_ads").getByTestId("market-feature-confirm")).toBeInTheDocument();
  });

  it("MFT-12 nothingChanged, from either door: someone already changed it, so the confirm closes and the line says the list is up to date; opening a confirm again clears the line uf:A23.19", async () => {
    state.mutateAsync.mockRejectedValue(refused("nothingChanged"));
    draw();
    await click(row("shops").getByRole("switch", { name: "Shops" }));
    await confirm("shops");
    expect(row("shops").getByTestId("market-feature-shops-refusal")).toHaveTextContent(
      "Someone already changed this. The list is up to date now.",
    );
    expect(screen.queryByTestId("market-feature-confirm")).toBeNull();
    await click(row("paid_ads").getByRole("button", { name: "Mark checks passed" }));
    expect(screen.queryByTestId("market-feature-shops-refusal")).toBeNull();
    await confirm("paid_ads");
    expect(row("paid_ads").getByTestId("market-feature-paid_ads-refusal")).toHaveTextContent(
      "Someone already changed this. The list is up to date now.",
    );
    expect(screen.queryByTestId("market-feature-confirm")).toBeNull();
  });

  it("MFT-13 while a change is on its way every control of the list is closed uf:A23.18", async () => {
    state.pending = true;
    draw();
    for (const control of screen.getAllByRole("switch")) expect(control).toBeDisabled();
    expect(screen.getByRole("button", { name: "Mark checks passed" })).toBeDisabled();
  });
});
