import { render } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { tableViewTestShell } from "@/components/shell/table-view-test-shell";
import { forgetTableViewsForTests } from "@/components/shell/table-view-store";
import { i18nStandIn } from "@/test/i18n-stand-in";

const seams = vi.hoisted(() => ({
  stats: { data: undefined, isSuccess: false, isError: true, isPending: false } as {
    data: unknown;
    isSuccess: boolean;
    isError: boolean;
    isPending: boolean;
  },
  approve: vi.fn(),
  idle: () => ({ data: undefined, isLoading: false, isSuccess: false, error: null }),
  mutation: () => ({ mutateAsync: () => Promise.resolve(), isPending: false }),
}));
vi.mock("@/i18n", () => ({ useI18n: () => ({ ...i18nStandIn(), language: "en" }) }));
vi.mock("./use-translations", async (original) => ({
  ...(await original<typeof import("./use-translations")>()),
  useAiTranslateEntities: seams.mutation,
  useEntityTranslations: seams.idle,
  useEntityTranslationStats: () => seams.stats,
  useEntityTranslationStatusAction: seams.mutation,
  useSaveEntityTranslation: seams.mutation,
}));
vi.mock("./ai-bulk-bar", () => ({ AiBulkBar: () => null }));
vi.mock("./approve-bar", () => ({
  ApproveAllBar: (props: unknown) => {
    seams.approve(props);
    return null;
  },
}));
import { DataScope } from "./data-scope";

beforeEach(() => {
  seams.stats = { data: undefined, isSuccess: false, isError: true, isPending: false };
  seams.approve.mockClear();
});
afterEach(() => {
  localStorage.clear();
  forgetTableViewsForTests();
});

function draw() {
  return render(
    <DataScope
      lang="xx"
      rtl={false}
      query=""
      mayUpdate={false}
      mayApprove={false}
      mayApproveAll
      mayMachine={false}
      mark="all"
      onMark={vi.fn()}
      aiApproval={undefined}
      guard={vi.fn()}
    />,
    { wrapper: tableViewTestShell("data-counts") },
  );
}

it("INC-1471 an unread reviewable count draws no approve bar; an answered zero draws it", () => {
  const { unmount } = draw();
  expect(seams.approve).not.toHaveBeenCalled();
  unmount();
  seams.stats = {
    data: [{ langCode: "xx", machineCount: 0, edited: 0 }],
    isSuccess: true,
    isError: false,
    isPending: false,
  };
  draw();
  expect(seams.approve).toHaveBeenCalled();
  expect(seams.approve.mock.calls.at(-1)?.[0]).toMatchObject({ reviewable: 0 });
});
