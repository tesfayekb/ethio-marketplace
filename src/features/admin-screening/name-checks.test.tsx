import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import type { ReactNode } from "react";
import { describe, expect, it, vi } from "vitest";
import { i18nStandIn } from "@/test/i18n-stand-in";

import type { GuardFn } from "@/features/auth/mfa/use-step-up";

/** N1b-3c (INC-977) — the queue and the job line as staff read them. */
vi.mock("@/i18n", () => ({
  // The paused line keeps its placeholders, so the reason drawn into it can be read.
  useI18n: () => ({
    ...i18nStandIn((key: string) =>
      key === "admin.screening.job.paused" ? `${key} {time}: {reason}` : key,
    ),
    language: "en",
  }),
}));
vi.mock("@tanstack/react-router", () => ({
  useNavigate: () => vi.fn(),
  Link: ({ children }: { children: ReactNode }) => <a href="/admin/users/x">{children}</a>,
}));
const state = vi.hoisted(() => ({ queue: vi.fn(), job: vi.fn() }));
vi.mock("./use-name-checks", async (real) => ({
  ...(await real<typeof import("./use-name-checks")>()),
  useNameQueue: state.queue,
  useJobLine: state.job,
}));

import { JobHealthLine } from "./job-line";
import { NameChecks } from "./name-checks";

const guard = vi.fn() as unknown as GuardFn;
const wrap = (node: ReactNode) =>
  render(<QueryClientProvider client={new QueryClient()}>{node}</QueryClientProvider>);
const answered = (data: unknown) => ({
  data,
  error: null,
  isLoading: false,
  isFetching: false,
  refetch: vi.fn(),
});
/** INC-994 — markup with no closing tag: drawn as text, it must never become an element. */
const PAYLOAD = "<img src=x onerror=alert(1)>";
const row = {
  profileId: "p1",
  subject: "alias" as const,
  name: "CocaColaShop",
  checkedText: "cocacolashop",
  of: PAYLOAD,
  nameHidden: false,
  since: "2026-10-29T10:00:00Z",
  attempts: 1,
};

describe("NCQ-U the queue section", () => {
  it("NCQ-U3 a failed read shows the error, never 'none'", () => {
    state.queue.mockReturnValue({
      ...answered(undefined),
      error: new Error("permission denied"),
    });
    wrap(
      <NameChecks
        mayList
        mayClear
        mayRename
        mayViewJob={false}
        mayResumeJob={false}
        guard={guard}
      />,
    );
    expect(screen.getByTestId("admin-name-checks-error").textContent).toBe(
      "admin.screening.names.error",
    );
    expect(screen.queryByTestId("admin-name-checks-empty")).toBeNull();
  });

  it("NCQ-U4 `of` is drawn as text; a hold without one says no reason; a hidden name shows no of line", () => {
    state.queue.mockReturnValue(
      answered({
        rows: [
          row,
          { ...row, profileId: "p2", of: null },
          { ...row, profileId: "p3", name: null, checkedText: null, of: null, nameHidden: true },
        ],
        next: null,
      }),
    );
    const { container } = wrap(
      <NameChecks
        mayList
        mayClear
        mayRename
        mayViewJob={false}
        mayResumeJob={false}
        guard={guard}
      />,
    );
    const lines = screen.getAllByTestId("admin-name-check-of").map((node) => node.textContent);
    expect(lines).toContain("admin.screening.names.of".replace("{of}", PAYLOAD));
    expect(lines).toContain("admin.screening.names.noReason");
    // INC-994 — the payload is shown as its literal text and never becomes an element.
    expect(container.querySelector("img")).toBeNull();
    expect(screen.getAllByText("admin.screening.names.nameHidden").length).toBeGreaterThan(0);
  });

  it("NCQ-U7 the owner cell draws the owner's name beside the id; a hidden name draws its hidden word (INC-1562)", () => {
    state.queue.mockReturnValue(
      answered({
        rows: [
          row,
          { ...row, profileId: "p3", name: null, checkedText: null, of: null, nameHidden: true },
        ],
        next: null,
      }),
    );
    wrap(
      <NameChecks
        mayList
        mayClear
        mayRename
        mayViewJob={false}
        mayResumeJob={false}
        guard={guard}
      />,
    );
    const names = screen.getAllByTestId("admin-name-check-owner-name").map((n) => n.textContent);
    const ids = screen.getAllByTestId("admin-name-check-owner-id").map((n) => n.textContent);
    expect(new Set(names)).toEqual(new Set(["CocaColaShop", "admin.screening.names.nameHidden"]));
    expect(new Set(ids)).toEqual(new Set(["p1", "p3"]));
  });

  it("NCQ-U5 without the listings section's door nothing is read or drawn", () => {
    state.queue.mockClear();
    state.queue.mockReturnValue(answered(undefined));
    wrap(
      <NameChecks
        mayList={false}
        mayClear
        mayRename
        mayViewJob={false}
        mayResumeJob={false}
        guard={guard}
      />,
    );
    expect(state.queue).toHaveBeenLastCalledWith(null, false);
    expect(screen.queryByTestId("admin-name-checks")).toBeNull();
  });
});

describe("JHL-U the job line", () => {
  it("JHL-U3 a failed read says so, never healthy, and offers no Resume", () => {
    state.job.mockReturnValue({ ...answered(undefined), error: new Error("boom") });
    wrap(<JobHealthLine mayView mayResume guard={guard} onNotice={vi.fn()} />);
    const line = screen.getByTestId("admin-job-line");
    expect(line.getAttribute("data-state")).toBe("error");
    expect(line.textContent).toContain("admin.screening.job.error");
    expect(line.textContent).not.toContain("admin.screening.job.outcome.ok");
    expect(screen.queryByTestId("admin-job-resume")).toBeNull();
  });

  it("JHL-U4 a pause names its reason and offers Resume only with the resume door (admin_job_resume)", () => {
    state.job.mockReturnValue(
      answered({ kind: "paused", reason: "rate_limit", since: "2026-10-29T09:00:00Z" }),
    );
    const { unmount } = wrap(<JobHealthLine mayView mayResume guard={guard} onNotice={vi.fn()} />);
    expect(screen.getByTestId("admin-job-line").textContent).toContain(
      "admin.screening.job.pause.rate_limit",
    );
    expect(screen.getByTestId("admin-job-resume")).toBeTruthy();
    unmount();
    wrap(<JobHealthLine mayView mayResume={false} guard={guard} onNotice={vi.fn()} />);
    expect(screen.queryByTestId("admin-job-resume")).toBeNull();
  });
});

/** L18 — the widest column's header carries the largest share (no exact percentage). */
function expectLargestShare(key: string) {
  const header = screen.getAllByTestId(`data-table-col-${key}`)[0] as HTMLElement;
  const table = header.closest("table") as HTMLTableElement;
  const shares = Array.from(table.querySelectorAll<HTMLElement>("thead th"))
    .map((th) => Number.parseFloat(th.style.width))
    .filter((share) => !Number.isNaN(share));
  expect(Number.parseFloat(header.style.width)).toBe(Math.max(...shares));
}

describe("column shares (L18)", () => {
  it("NCQ-U6 the Name column, which wraps, carries the largest share", () => {
    state.queue.mockReturnValue(answered({ rows: [row], next: null }));
    wrap(
      <NameChecks
        mayList
        mayClear
        mayRename
        mayViewJob={false}
        mayResumeJob={false}
        guard={guard}
      />,
    );
    expectLargestShare("name");
  });
});

it("DP-U24 the name subject exists only while its opener holds the name", async () => {
  state.queue.mockReturnValue(answered({ rows: [row], next: null }));
  wrap(
    <NameChecks mayList mayClear mayRename mayViewJob={false} mayResumeJob={false} guard={guard} />,
  );
  fireEvent.pointerDown(
    within(screen.getByTestId("admin-name-check-p1")).getByTestId(
      "admin-name-check-p1-actions-more",
    ),
    { button: 0, ctrlKey: false },
  );
  fireEvent.click(await screen.findByTestId("admin-name-check-p1-actions-more-allow"));
  const panel = await screen.findByTestId("admin-name-check-allow");
  expect(panel.querySelector("[data-panel-subject]")).toHaveTextContent(row.name);
  fireEvent.keyDown(document.body, { key: "Escape" });
  await waitFor(() => expect(screen.queryByTestId("admin-name-check-allow")).toBeNull());
});
