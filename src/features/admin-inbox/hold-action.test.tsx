import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { cleanup, fireEvent, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { renderPanel as render } from "@/components/ui/dialog-parts-test-render";
import { StepUpCancelled } from "@/features/auth/mfa/mfa-service";
import { en } from "@/i18n/locales/en";
import { ownValue } from "@/lib/own-key";
import { i18nStandIn } from "@/test/i18n-stand-in";

import { HELD, refused } from "./inbox-fixture";
import type { HoldKind } from "./inbox-service";

/**
 * lovable-lx6 (item 7) — "Hold this record" on a help request (A43.11), a conversation (A46.8) and
 * a person's page (A4.17): the one piece, with the door and the second sign-in as its seams.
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

import { HoldAction } from "./hold-action";

const ID = "1d3b5c77-9a4e-4f6d-8c7b-4e0f1a2b3d44";
const REASON = "A court asked us to keep this.";
function draw(kind: HoldKind) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={client}>
      <HoldAction kind={kind} id={ID} guard={state.guard} />
    </QueryClientProvider>,
  );
}
/** The whole act for one kind of record: what a person meets and what the door receives. */
async function holds(kind: HoldKind) {
  const view = draw(kind);
  const confirm = `hold-${kind}-confirm`;
  fireEvent.click(screen.getByRole("button", { name: "Hold this record" }));
  const dialog = await screen.findByTestId(confirm);
  expect(dialog).toHaveTextContent("A held record is not erased, whatever its age.");
  const reason = within(dialog).getByRole("textbox", { name: /Reason/ });

  // Too short: said before any call.
  fireEvent.change(reason, { target: { value: "too short" } });
  fireEvent.click(within(dialog).getByTestId(`${confirm}-go`));
  expect(await screen.findByTestId(`${confirm}-reason-refusal`)).toBeInTheDocument();
  expect(state.rpc).not.toHaveBeenCalled();

  // A cancelled second sign-in: nothing sent, nothing said.
  fireEvent.change(reason, { target: { value: REASON } });
  state.guard.mockImplementationOnce(async () => {
    throw new StepUpCancelled();
  });
  fireEvent.click(within(dialog).getByTestId(`${confirm}-go`));
  await waitFor(() => expect(state.guard).toHaveBeenCalledTimes(1));
  expect(state.rpc).not.toHaveBeenCalled();
  expect(screen.queryByTestId(`${confirm}-problem`)).toBeNull();

  // Already held: the door's own words, the dialog and the reason stay.
  state.rpc.mockResolvedValueOnce({ data: refused("nothingChanged"), error: null });
  fireEvent.click(within(dialog).getByTestId(`${confirm}-go`));
  expect(await screen.findByTestId(`${confirm}-problem`)).toHaveTextContent(
    "This record is already on hold.",
  );
  expect(reason).toHaveValue(REASON);

  // Held: the dialog closes and the page says so.
  fireEvent.click(within(dialog).getByTestId(`${confirm}-go`));
  await waitFor(() => expect(screen.queryByTestId(confirm)).toBeNull());
  expect(await screen.findByTestId(`hold-${kind}-done`)).toHaveTextContent(
    "The record was put on hold.",
  );
  expect(state.rpc.mock.calls).toEqual([
    ["admin_hold_set", { p_kind: kind, p_id: ID, p_reason: REASON }],
    ["admin_hold_set", { p_kind: kind, p_id: ID, p_reason: REASON }],
  ]);
  expect(state.guard).toHaveBeenCalledTimes(3);
  view.unmount();

  // Drawn for nobody the door would refuse.
  state.permissions = [];
  draw(kind);
  expect(screen.queryByTestId(`hold-${kind}`)).toBeNull();
}

beforeEach(() => {
  state.permissions = [HELD.holdsWork];
  state.guard.mockReset();
  state.guard.mockImplementation(async (work: () => Promise<unknown>) => work());
  state.rpc.mockReset();
  state.rpc.mockResolvedValue({ data: { ok: true, id: "hold-1" }, error: null });
});
afterEach(cleanup);

describe("Hold this record (lovable-lx6 item 7)", () => {
  it("HLD-4 a help request is put on hold with a reason of 10 to 280 characters through the second sign-in; a short reason, a cancelled sign-in and a record already held send or say what they should; nobody without the right meets the button uf:A43.11", async () => {
    await holds("case");
  });

  it("HLD-5 a conversation is put on hold the same way, by its id alone uf:A46.8", async () => {
    await holds("conversation");
  });

  it("HLD-7 a person is put on hold the same way from their page in Users uf:A4.17", async () => {
    await holds("person");
  });

  it("HLD-8 a record that is gone says so by its kind's own code", async () => {
    for (const [kind, code] of [
      ["case", "caseNotFound"],
      ["conversation", "conversationNotFound"],
      ["person", "unknownUser"],
    ] as const) {
      const view = draw(kind);
      fireEvent.click(screen.getByRole("button", { name: "Hold this record" }));
      const dialog = await screen.findByTestId(`hold-${kind}-confirm`);
      fireEvent.change(within(dialog).getByRole("textbox", { name: /Reason/ }), {
        target: { value: REASON },
      });
      state.rpc.mockResolvedValueOnce({ data: refused(code), error: null });
      fireEvent.click(within(dialog).getByTestId(`hold-${kind}-confirm-go`));
      expect(await screen.findByTestId(`hold-${kind}-confirm-problem`)).toHaveTextContent(
        ownValue(en, "failure.gone") ?? "",
      );
      view.unmount();
    }
  });
});
