import {
  state,
  HELD,
  APPEAL,
  EVIDENCE,
  SENTENCE,
  word,
  writes,
  draw,
  actionNames,
} from "./exceptions-test-support";
import { cleanup, fireEvent, screen, waitFor, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { doorPermission } from "@/features/permissions/use-may-call";

describe("SAF-E Exceptions component answers", () => {
  for (const language of ["en", "am"]) {
    it(`SAF-E1 ${language} draws both server lists, totals, codes, evidence as text and gated ad links`, async () => {
      state.language = language;
      draw();
      const held = await screen.findByTestId("safety-exceptions-held-row-held-ad");
      expect(held).toHaveTextContent("Held listing");
      expect(held).toHaveTextContent(word("admin.safety.exceptions.held.severe"));
      expect(held).toHaveTextContent(word("admin.safety.policy.code.childSafety"));
      expect(held).toHaveTextContent("child_safety");
      expect(held).toHaveTextContent("unknown_code");
      expect(held).toHaveTextContent(EVIDENCE);
      expect(held.querySelector("b")).toBeNull();
      expect(within(held).getByText("title", { exact: true })).toHaveTextContent(/^title$/);
      const appeal = await screen.findByTestId("safety-exceptions-appeal-row-person-appeal");
      expect(appeal).toHaveTextContent(word("admin.safety.exceptions.appeal.level1"));
      expect(appeal).toHaveTextContent(SENTENCE);
      expect(appeal.querySelector("i")).toBeNull();
      for (const kind of ["held", "appeal"])
        expect(screen.getByTestId(`safety-exceptions-${kind}-total`)).toHaveTextContent(
          word("admin.safety.exceptions.total.one").replace("{count}", "1"),
        );
      for (const [id, href] of [
        ["held", "held-ad"],
        ["appeal", "appeal-ad"],
      ]) {
        const list = screen.getByTestId(`safety-exceptions-${id}`);
        for (const link of within(list).getAllByRole("link", {
          name: word("admin.safety.exceptions.openAd"),
        }))
          expect(link).toHaveAttribute("href", `/admin/listings/${href}`);
      }
      expect(
        screen.getByRole("link", { name: word("admin.safety.tabs.exceptions") }),
      ).toHaveAttribute("aria-current", "page");
      expect(
        screen.getByRole("link", { name: word("admin.safety.tabs.exceptions") }),
      ).toHaveAttribute("href", "/admin/safety/exceptions");
    });
  }
  it("SAF-E2 each list has its own empty caption and a zero returned by its door", async () => {
    state.rpc.mockResolvedValue({ data: { total: 0, rows: [] }, error: null });
    draw();
    for (const kind of ["held", "appeal"]) {
      expect(await screen.findByTestId(`safety-exceptions-${kind}-empty`)).toHaveTextContent(
        word(
          kind === "held"
            ? "admin.safety.exceptions.held.empty"
            : "admin.safety.exceptions.appeals.empty",
        ),
      );
      expect(screen.getByTestId(`safety-exceptions-${kind}-total`)).toHaveTextContent("0 waiting");
    }
  });
  for (const kind of ["held", "appeal"]) {
    it(`SAF-E3 ${kind} loading invents no total; a failed read offers Retry without erasing the other list`, async () => {
      state.rpc.mockImplementation((name: string, args?: { p_kind?: string }) =>
        args?.p_kind === kind
          ? new Promise(() => undefined)
          : Promise.resolve({ data: { total: 0, rows: [] }, error: null }),
      );
      draw();
      expect(await screen.findByTestId(`safety-exceptions-${kind}-loading`)).toBeInTheDocument();
      expect(screen.queryByTestId(`safety-exceptions-${kind}-total`)).toBeNull();
      cleanup();
      let failed = true;
      state.rpc.mockImplementation(async (name: string, args?: { p_kind?: string }) =>
        args?.p_kind === kind && failed
          ? { data: null, error: { message: "broken read" } }
          : { data: { total: 0, rows: [] }, error: null },
      );
      draw();
      const list = screen.getByTestId(`safety-exceptions-${kind}`);
      expect(await within(list).findByTestId("data-table-error")).toBeInTheDocument();
      expect(
        await screen.findByTestId(`safety-exceptions-${kind === "held" ? "appeal" : "held"}-empty`),
      ).toBeInTheDocument();
      failed = false;
      fireEvent.click(within(list).getByRole("button", { name: word("common.retry") }));
      expect(
        await within(list).findByTestId(`safety-exceptions-${kind}-empty`),
      ).toBeInTheDocument();
    });
    it(`SAF-E4 ${kind} Next and Previous read their own server page without slicing rows or changing the other pager`, async () => {
      state.rpc.mockImplementation(
        async (name: string, args?: { p_kind?: string; p_offset?: number }) => ({
          data:
            args?.p_kind === kind
              ? {
                  total: 2,
                  rows:
                    args.p_offset === 0
                      ? [kind === "held" ? HELD : APPEAL]
                      : [
                          kind === "held"
                            ? { ...HELD, listing_id: "second-ad", severe: false }
                            : { ...APPEAL, appeal_id: "second-appeal", level: 2 },
                        ],
                }
              : { total: 0, rows: [] },
          error: null,
        }),
      );
      draw();
      const list = screen.getByTestId(`safety-exceptions-${kind}`);
      const next = await within(list).findByRole("button", { name: word("prim.table.next") });
      await waitFor(() => expect(next).toBeEnabled());
      expect(within(list).getByTestId(`safety-exceptions-${kind}-total`)).toHaveTextContent(
        word("admin.safety.exceptions.total.other").replace("{count}", "2"),
      );
      expect(
        within(list).getByRole("button", { name: word("prim.table.previous") }),
      ).toBeDisabled();
      fireEvent.click(next);
      const second = await within(list).findByTestId(
        `safety-exceptions-${kind}-row-${kind === "held" ? "second-ad" : "second-appeal"}`,
      );
      expect(second).toHaveTextContent(
        word(
          kind === "held"
            ? "admin.safety.exceptions.held.review"
            : "admin.safety.exceptions.appeal.level2",
        ),
      );
      expect(state.rpc).toHaveBeenCalledWith("admin_screening_exceptions", {
        p_kind: kind,
        p_offset: 1,
      });
      expect(within(list).getByRole("button", { name: word("prim.table.next") })).toBeDisabled();
      fireEvent.click(within(list).getByRole("button", { name: word("prim.table.previous") }));
      expect(
        await within(list).findByTestId(
          `safety-exceptions-${kind}-row-${kind === "held" ? "held-ad" : "person-appeal"}`,
        ),
      ).toBeInTheDocument();
      expect(
        state.rpc.mock.calls
          .filter(([, args]) => args?.p_kind !== kind)
          .every(([, args]) => args?.p_offset === 0),
      ).toBe(true);
    });
  }
  it("SAF-E8 read-only hides every decision; the shared decide permission enables all four; no ad door hides ad links", async () => {
    state.permissions = [doorPermission("admin_screening_exceptions")];
    draw();
    expect(await screen.findByTestId("safety-exceptions-read-only")).toHaveTextContent(
      word("admin.safety.exceptions.readOnly"),
    );
    for (const key of Object.values(actionNames))
      expect(screen.queryByRole("button", { name: word(key) })).toBeNull();
    expect(screen.queryByRole("link", { name: word("admin.safety.exceptions.openAd") })).toBeNull();
    cleanup();
    state.permissions.push(doorPermission("admin_decide_exception"));
    draw();
    expect(
      (await screen.findAllByRole("button", { name: word(actionNames.release) })).length,
    ).toBeGreaterThan(0);
    for (const key of Object.values(actionNames))
      expect((await screen.findAllByRole("button", { name: word(key) })).length).toBeGreaterThan(0);
    expect(writes()).toHaveLength(0);
  });
  it("SAF-E9 a failed permission read shows its failure rather than pretending to deny access", async () => {
    state.error = new Error("permission read failed");
    state.permissions = [];
    draw();
    expect(await screen.findByTestId("safety-exceptions-permissions-error")).toBeInTheDocument();
    expect(state.rpc).not.toHaveBeenCalled();
    expect(screen.queryByTestId("safety-exceptions-read-only")).toBeNull();
  });
});
