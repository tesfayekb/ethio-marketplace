import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import type { ReactNode } from "react";
import { i18nStandIn } from "@/test/i18n-stand-in";
const track = vi.hoisted(() => vi.fn());
vi.mock("@/components/ui/dialog-parts-facade", () => ({
  StepTrack: (props: { steps: string[]; current: number }) => {
    track(props);
    return null;
  },
}));
import { beforeEach, describe, expect, it, vi } from "vitest";

import { enAdmin } from "@/i18n/locales/en-admin";

/**
 * L1 import-reason-words (IRW-1…7) — a refused commit or undo names its reason
 * from the shared dialog's one set of words; a code with its own error line
 * draws no reason line; any other code draws as data.
 */

const words = enAdmin as unknown as Record<string, string>;
const t = (key: string): string =>
  key.endsWith(".error.reason") ? "Reason: {reason}" : (words[key] ?? `T(${key})`);

vi.mock("@/i18n", () => ({
  useI18n: () => ({ ...i18nStandIn(t), has: (key: string) => key in words }),
}));

const callRoute = vi.fn();
vi.mock("@/lib/route-client", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/lib/route-client")>()),
  callRoute: (...args: unknown[]) => callRoute(...args),
}));

vi.mock("@/features/auth/mfa/mfa-service", () => ({ stepUpAbortKey: () => undefined }));

vi.mock("@/components/ui/category-modal", () => ({
  CategoryModal: ({
    children,
    footer,
    description,
  }: {
    children: ReactNode;
    footer: ReactNode;
    description: ReactNode;
  }) => (
    <div>
      {description}
      {children}
      {footer}
    </div>
  ),
}));

import { ImportDialog } from "./import-dialog";
import type { RefusalFamily } from "@/lib/refusal";

const ok = (payload: unknown) => ({ kind: "answered", ok: true, status: 200, payload });
const refused = (status: number, error: string, detail?: string) => ({
  kind: "answered",
  ok: false,
  status,
  error,
  detail: detail ?? null,
});
const PREVIEW = { digest: "d", counts: {}, refusals: [], ignored: [] };

function mount(refusals?: RefusalFamily) {
  render(
    <ImportDialog
      testid="imp"
      idPrefix="imp"
      title={t("admin.test.import.title")}
      path={"/api/admin/import" as never}
      keyPrefix="admin.test.import"
      files={[{ field: "csv", id: "imp-file", labelKey: "admin.test.import.file" as never }]}
      countFields={[]}
      reasonKeys={new Set()}
      family={"test" as never}
      scope={null}
      guard={(async (run: () => Promise<void>) => run()) as never}
      onClose={() => {}}
      {...(refusals === undefined ? {} : { refusals })}
    />,
  );
}

async function pick() {
  const file = new File(["a,b\n1,2"], "x.csv", { type: "text/csv" });
  fireEvent.change(screen.getByTestId("imp-file"), { target: { files: [file] } });
  await waitFor(() => expect(screen.getByTestId("imp-preview")).not.toBeDisabled());
}

/** Preview answers, then the commit answers `answer`. */
async function commitWith(answer: unknown, refusals?: RefusalFamily) {
  callRoute.mockResolvedValueOnce(ok(PREVIEW)).mockResolvedValueOnce(answer);
  mount(refusals);
  await pick();
  fireEvent.click(screen.getByTestId("imp-preview"));
  fireEvent.click(await screen.findByTestId("imp-confirm"));
  await screen.findByTestId("imp-error");
}

/** Preview and commit answer, then the undo answers `answer`. */
async function undoWith(answer: unknown) {
  callRoute
    .mockResolvedValueOnce(ok(PREVIEW))
    .mockResolvedValueOnce(ok({ batch_id: "b1", counts: {} }))
    .mockResolvedValueOnce(answer);
  mount();
  await pick();
  fireEvent.click(screen.getByTestId("imp-preview"));
  fireEvent.click(await screen.findByTestId("imp-confirm"));
  fireEvent.click(await screen.findByTestId("imp-undo"));
  await screen.findByTestId("imp-error");
}

const reasonLine = () => screen.queryByTestId("imp-error-reason")?.textContent ?? null;

beforeEach(() => {
  callRoute.mockReset();
  track.mockClear();
  document.body.innerHTML = "";
});

describe("import dialog reason words (L1)", () => {
  it("IRW-1 a refused commit's planHasRefusals draws its words", async () => {
    await commitWith(refused(400, "planHasRefusals"));
    expect(reasonLine()).toBe(
      "Reason: The file still has refused rows. Fix them and preview again.",
    );
  });

  it("IRW-2 a refused undo's batchAlreadyUndone draws its words", async () => {
    await undoWith(refused(409, "batchAlreadyUndone"));
    expect(reasonLine()).toBe("Reason: That import has already been undone.");
  });

  it("IRW-3 undoBlocked with detail hasRows draws its words, never the detail", async () => {
    await undoWith(refused(409, "undoBlocked", "hasRows"));
    expect(reasonLine()).toBe(
      "Reason: This import can no longer be undone: something added since depends on what it created.",
    );
    expect(reasonLine()).not.toContain("hasRows");
  });

  it("IRW-4 a refused undo's unknownBatch draws its words", async () => {
    await undoWith(refused(404, "unknownBatch"));
    expect(reasonLine()).toBe("Reason: That import is no longer on record.");
  });

  it.each([
    ["denied", 403, "planHasRefusals", "error.denied"],
    ["step-up", 428, "stepUpRequired", "error.stepUp"],
    ["wrong file", 400, "wrongFile", "error.wrongFile"],
    ["file changed", 409, "fileChanged", "error.fileChanged"],
    ["busy (code)", 409, "importRunning", "error.busy"],
    ["busy (literal)", 409, "import already running", "error.busy"],
    ["too large (status)", 413, "payloadTooLarge", "error.tooLarge"],
    ["too large (code)", 400, "fileTooLarge", "error.tooLarge"],
    ["too many rows", 400, "tooManyRows", "error.tooManyRows"],
    ["bad header", 400, "badHeader", "error.badHeader"],
    ["empty file", 400, "emptyFile", "error.emptyFile"],
  ])("IRW-5 %s draws its own error line and no reason line", async (_, status, code, line) => {
    await commitWith(refused(status, code));
    expect(screen.getByTestId("imp-error").textContent).toBe(`T(admin.test.import.${line})`);
    expect(reasonLine()).toBeNull();
  });

  it("IRW-8 INC-1274 an ended sign-in (the no-session answer, or the route's 401) says so, with no reason line", async () => {
    await commitWith({ kind: "signedOut" });
    expect(screen.getByTestId("imp-error").textContent).toBe("T(session.expired)");
    expect(reasonLine()).toBeNull();
    document.body.innerHTML = "";
    callRoute.mockReset();
    await commitWith(refused(401, "notSignedIn"));
    expect(screen.getByTestId("imp-error").textContent).toBe("T(session.expired)");
    expect(reasonLine()).toBeNull();
  });

  it("IRW-6 a code no family words draws no reason line, only the general line", async () => {
    await commitWith(refused(500, "somethingOdd", "x1"));
    expect(screen.getByTestId("imp-error").textContent).toBe("T(admin.test.import.error.failed)");
    expect(reasonLine()).toBeNull();
  });

  it("IRW-9 a door key's detail that is no short code still fills its sentence", async () => {
    await commitWith(
      refused(400, "admin.attributes.error.parentAfterChild", "cat-a: par_b → chi_c"),
    );
    expect(reasonLine()).toBe(
      "Reason: Order refused in cat-a: par_b → chi_c: the second attribute depends on the first and is asked before it. Put the first one above it.",
    );
  });

  it("IRW-7 a dialog's own refusals win for their codes", async () => {
    await commitWith(refused(400, "planHasRefusals"), {
      words: { planHasRefusals: "admin.import.reason.unknownBatch" as never },
    });
    expect(reasonLine()).toBe("Reason: That import is no longer on record.");
  });
});

it("DP-U22 import advances through preview and confirm, then both acts are done", async () => {
  callRoute
    .mockResolvedValueOnce(ok(PREVIEW))
    .mockResolvedValueOnce(ok({ batch_id: "b1", counts: {} }));
  mount();
  expect(track).toHaveBeenLastCalledWith(
    expect.objectContaining({
      steps: [t("admin.test.import.preview"), t("admin.test.import.confirm")],
      current: 0,
    }),
  );
  const preview = screen.getByTestId("imp-preview");
  expect(preview).toBeDisabled();
  await pick();
  const buttons = screen.getAllByRole("button");
  expect(buttons.slice(-2)).toEqual([screen.getByTestId("imp-discard"), preview]);
  fireEvent.click(preview);
  await screen.findByTestId("imp-confirm");
  expect(track).toHaveBeenLastCalledWith(expect.objectContaining({ current: 1 }));
  fireEvent.click(screen.getByTestId("imp-confirm"));
  await screen.findByTestId("imp-close");
  expect(track).toHaveBeenLastCalledWith(expect.objectContaining({ current: 2 }));
});
