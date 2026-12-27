import { cleanup, fireEvent, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { renderPanel as render } from "@/components/ui/dialog-parts-test-render";
import { StepUpCancelled } from "@/features/auth/mfa/mfa-service";
import { en } from "@/i18n/locales/en";
import { ownValue } from "@/lib/own-key";
import { i18nStandIn } from "@/test/i18n-stand-in";

import { HELD, refused } from "./channels-fixture";

/**
 * lovable-lx6 (item 6) — one person's ads in our channels, the act on the person's page in Users
 * (A4.17): the piece itself, with the door and the second sign-in as its seams.
 */
const state = vi.hoisted(() => ({
  rpc: vi.fn(),
  guard: vi.fn(),
  permissions: [] as string[],
}));
vi.mock("@/i18n", async (original) => ({
  ...(await original<typeof import("@/i18n")>()),
  useI18n: () => i18nStandIn((key) => ownValue(en, key), "en"),
}));
vi.mock("@/lib/supabase-door", () => ({
  rpc: (name: string, args?: unknown) => state.rpc(name, args),
}));
vi.mock("@/features/permissions/usePermissions", () => ({
  usePermissions: () => ({ permissions: state.permissions, loading: false, error: null }),
}));

import { ChannelObjection } from "./channel-objection";

const PERSON = "3f5d7e99-1c6a-4b8f-8e9d-6a2b3c4d5f66";
const REASON = "The person asked us in writing.";
const open = async () => {
  fireEvent.click(screen.getByRole("button", { name: "Posting in channels" }));
  return screen.findByTestId("channel-objection-confirm");
};
const type = (dialog: HTMLElement, words: string) =>
  fireEvent.change(within(dialog).getByTestId("channel-objection-confirm-reason"), {
    target: { value: words },
  });
const go = (dialog: HTMLElement) =>
  fireEvent.click(within(dialog).getByTestId("channel-objection-confirm-go"));

beforeEach(() => {
  state.permissions = [HELD.objection];
  state.guard.mockReset();
  state.guard.mockImplementation(async (work: () => Promise<unknown>) => work());
  state.rpc.mockReset();
  state.rpc.mockResolvedValue({ data: { ok: true, on: true }, error: null });
});
afterEach(cleanup);

describe("one person's ads in our channels (lovable-lx6 item 6)", () => {
  it("CHO-1 one button opens one dialog with both choices, neither chosen, each with its line, and the reason; no state of the person is claimed and nothing is read; a choice not made is said before any call; a reason too short is refused before any call uf:A4.17", async () => {
    render(<ChannelObjection person={PERSON} guard={state.guard} />);
    expect(screen.getByTestId("channel-objection")).toHaveTextContent(/^Posting in channels$/);
    const dialog = await open();
    const stop = within(dialog).getByRole("radio", { name: /Don't post this person's ads/ });
    const allow = within(dialog).getByRole("radio", { name: /Allow posting again/ });
    expect(stop).not.toBeChecked();
    expect(allow).not.toBeChecked();
    expect(dialog).toHaveTextContent(
      "This person's ads will leave our channels, and no new ones will be posted.",
    );
    expect(dialog).toHaveTextContent("This person's ads may be posted in our channels again.");
    type(dialog, REASON);
    go(dialog);
    expect(await screen.findByTestId("channel-objection-confirm-problem")).toHaveTextContent(
      "This is needed.",
    );
    fireEvent.click(stop);
    expect(screen.queryByTestId("channel-objection-confirm-problem")).toBeNull();
    type(dialog, "too short");
    go(dialog);
    expect(
      await screen.findByTestId("channel-objection-confirm-reason-refusal"),
    ).toBeInTheDocument();
    expect(state.rpc).not.toHaveBeenCalled();
    expect(state.guard).not.toHaveBeenCalled();
  });

  it("CHO-2 Don't post sends the person, on and the reason through the second sign-in, closes and says saved; Allow posting again sends off; opening again shows neither chosen uf:A4.17", async () => {
    render(<ChannelObjection person={PERSON} guard={state.guard} />);
    let dialog = await open();
    fireEvent.click(within(dialog).getByRole("radio", { name: /Don't post this person's ads/ }));
    type(dialog, REASON);
    go(dialog);
    await waitFor(() => expect(screen.queryByTestId("channel-objection-confirm")).toBeNull());
    expect(await screen.findByTestId("channel-objection-done")).toHaveTextContent(
      "The posting choice was saved.",
    );
    dialog = await open();
    expect(screen.queryByTestId("channel-objection-done")).toBeNull();
    expect(
      within(dialog).getByRole("radio", { name: /Don't post this person's ads/ }),
    ).not.toBeChecked();
    fireEvent.click(within(dialog).getByRole("radio", { name: /Allow posting again/ }));
    type(dialog, REASON);
    go(dialog);
    await waitFor(() => expect(screen.queryByTestId("channel-objection-confirm")).toBeNull());
    expect(state.rpc.mock.calls).toEqual([
      ["admin_channel_objection_set", { p_person: PERSON, p_on: true, p_reason: REASON }],
      ["admin_channel_objection_set", { p_person: PERSON, p_on: false, p_reason: REASON }],
    ]);
    expect(state.guard).toHaveBeenCalledTimes(2);
  });

  it("CHO-3 a choice that already stands says so in the dialog, which stays with the reason; a cancelled second sign-in sends nothing and says nothing; Cancel writes nothing; a person who may not act meets no button uf:A4.17", async () => {
    const view = render(<ChannelObjection person={PERSON} guard={state.guard} />);
    const dialog = await open();
    fireEvent.click(within(dialog).getByRole("radio", { name: /Allow posting again/ }));
    type(dialog, REASON);
    state.rpc.mockResolvedValueOnce({ data: refused("nothingChanged"), error: null });
    go(dialog);
    expect(await screen.findByTestId("channel-objection-confirm-problem")).toHaveTextContent(
      "This is already so. Nothing was changed.",
    );
    expect(within(dialog).getByTestId("channel-objection-confirm-reason")).toHaveValue(REASON);
    expect(screen.queryByTestId("channel-objection-done")).toBeNull();

    state.guard.mockImplementationOnce(async () => {
      throw new StepUpCancelled();
    });
    go(dialog);
    await waitFor(() => expect(state.guard).toHaveBeenCalledTimes(2));
    expect(state.rpc).toHaveBeenCalledTimes(1);
    expect(screen.getByTestId("channel-objection-confirm")).toBeInTheDocument();

    fireEvent.click(within(dialog).getByTestId("channel-objection-confirm-cancel"));
    await waitFor(() => expect(screen.queryByTestId("channel-objection-confirm")).toBeNull());
    expect(state.rpc).toHaveBeenCalledTimes(1);
    view.unmount();

    state.permissions = [];
    render(<ChannelObjection person={PERSON} guard={state.guard} />);
    expect(screen.queryByTestId("channel-objection")).toBeNull();
  });
});
