import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import { i18nStandIn } from "@/test/i18n-stand-in";

const mocks = vi.hoisted(() => ({ preview: vi.fn() }));
const reports = vi.hoisted(() => ({ report: vi.fn() }));
vi.mock("@/lib/error-report", () => ({ reportBrowserFailure: reports.report }));
vi.mock("@/i18n", () => ({ useI18n: () => ({ ...i18nStandIn(), language: "en" }) }));
vi.mock("./translations-service", async (importOriginal) => ({
  ...(await importOriginal<typeof import("./translations-service")>()),
  languageDeletePreview: mocks.preview,
}));
import { DeleteLanguageDialog } from "./delete-language-dialog";
import type { LanguageRow } from "./translations-service";

const row = { code: "scratch-x", nameNative: "Scratch X", nameEn: "Scratch X" } as LanguageRow;

it("DLD-U1 failed counts show the notice with Retry; the counts sentence returns once they arrive", async () => {
  mocks.preview.mockRejectedValueOnce(new TypeError("TypeError: Failed to fetch"));
  mocks.preview.mockResolvedValue({ uiRows: 1, entityRows: 2, revisions: 3, assignments: 4 });
  render(
    <QueryClientProvider
      client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}
    >
      <DeleteLanguageDialog
        row={row}
        guard={async (run) => run()}
        onClose={vi.fn()}
        onDeleted={vi.fn()}
      />
    </QueryClientProvider>,
  );
  const retry = await waitFor(() => screen.getByTestId("lang-delete-counts-error-scratch-x-retry"));
  expect(screen.getByTestId("lang-delete-counts-error-scratch-x")).toHaveTextContent(
    "admin.translations.delete.countsError",
  );
  fireEvent.click(retry);
  await waitFor(() =>
    expect(screen.getByTestId("lang-delete-counts-scratch-x")).toHaveTextContent(
      "admin.translations.delete.counts",
    ),
  );
  expect(screen.queryByTestId("lang-delete-counts-error-scratch-x")).toBeNull();
  expect(mocks.preview).toHaveBeenCalledTimes(2);
});

it("NRP-4 a preview's server failure is reported once by the notice; an offline one is not (LS2)", async () => {
  const { loadFailureReader } = await import("@/components/shell/failure-reason");
  await loadFailureReader();
  const draw = () =>
    render(
      <QueryClientProvider
        client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}
      >
        <DeleteLanguageDialog
          row={row}
          guard={async (run) => run()}
          onClose={vi.fn()}
          onDeleted={vi.fn()}
        />
      </QueryClientProvider>,
    );
  reports.report.mockClear();
  const server = Object.assign(new Error("upstream unavailable"), { status: 503 });
  mocks.preview.mockReset();
  mocks.preview.mockRejectedValue(server);
  const first = draw();
  await waitFor(() => expect(reports.report).toHaveBeenCalledTimes(1));
  expect(reports.report.mock.calls[0]?.[0]).toMatchObject({ kind: "notice", error: server });
  first.unmount();
  reports.report.mockClear();
  mocks.preview.mockReset();
  mocks.preview.mockRejectedValue(new TypeError("Failed to fetch"));
  draw();
  expect(await screen.findByTestId("lang-delete-counts-error-scratch-x")).toBeVisible();
  expect(reports.report).not.toHaveBeenCalled();
});
