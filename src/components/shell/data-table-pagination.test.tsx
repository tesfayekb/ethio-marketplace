import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { i18nStandIn } from "@/test/i18n-stand-in";

import { DataTablePagination } from "./data-table";
import { pageWindow } from "./page-window";

/** BUNDLE 9 B3 — the page run and the pager's two optional controls. */
vi.mock("@/i18n", () => ({
  useI18n: () => ({
    ...i18nStandIn(),
    language: "en",
    setLanguage: () => {},
    publicLanguages: [],
  }),
}));

vi.mock("@tanstack/react-router", () => ({
  useNavigate: () => vi.fn(),
  Link: ({ children }: { children?: React.ReactNode }) => <span>{children}</span>,
}));

describe("pageWindow", () => {
  it("count 1 is one page", () => {
    expect(pageWindow(0, 1)).toEqual([1]);
  });
  it("count 7 is all seven", () => {
    expect(pageWindow(3, 7)).toEqual([1, 2, 3, 4, 5, 6, 7]);
  });
  it("count 12 at the first page", () => {
    expect(pageWindow(0, 12)).toEqual([1, 2, "gap", 12]);
  });
  it("count 12 in the middle", () => {
    expect(pageWindow(4, 12)).toEqual([1, "gap", 4, 5, 6, "gap", 12]);
  });
  it("count 12 at the last page", () => {
    expect(pageWindow(11, 12)).toEqual([1, "gap", 11, 12]);
  });
});

function pager(props: Partial<React.ComponentProps<typeof DataTablePagination>> = {}) {
  return render(
    <DataTablePagination
      offset={0}
      pageSize={25}
      total={300}
      onPrevious={() => {}}
      onNext={() => {}}
      {...props}
    />,
  );
}

describe("DataTablePagination", () => {
  it("draws no page button and no size control without the new props", () => {
    pager();
    expect(screen.queryByTestId("data-table-pagination-page-1")).toBeNull();
    expect(screen.queryByTestId("data-table-pagination-size")).toBeNull();
  });

  it("draws the run with aria-current and calls onPage zero-based", () => {
    const onPage = vi.fn();
    pager({ offset: 25, onPage });
    expect(screen.getByTestId("data-table-pagination-page-2")).toHaveAttribute(
      "aria-current",
      "page",
    );
    expect(screen.getByTestId("data-table-pagination-page-1")).not.toHaveAttribute("aria-current");
    fireEvent.click(screen.getByTestId("data-table-pagination-page-12"));
    expect(onPage).toHaveBeenCalledWith(11);
  });

  it("the size control calls onPageSize with a number", () => {
    const onPageSize = vi.fn();
    pager({ pageSizeOptions: [10, 25, 50], onPageSize });
    fireEvent.change(screen.getByTestId("data-table-pagination-size"), {
      target: { value: "50" },
    });
    expect(onPageSize).toHaveBeenCalledWith(50);
  });

  it("HS-18 the arrows are icon tiles named by their words; the page run waits for md (D132)", () => {
    pager({ offset: 25, onPage: vi.fn() });
    const prev = screen.getByTestId("data-table-pagination-prev");
    const next = screen.getByTestId("data-table-pagination-next");
    expect(prev).toHaveAccessibleName("prim.table.previous");
    expect(next).toHaveAccessibleName("prim.table.next");
    expect(prev.className).toContain("size-11");
    const run = screen.getByTestId("data-table-pagination-page-1").parentElement!;
    expect(run.className).toContain("hidden");
    expect(run.className).toContain("md:flex");
  });
});

describe("DataTablePagination — an unanswered total (INC-1144)", () => {
  it("PGN-U1 an unknown total draws no range and no page run; the page size stays", () => {
    pager({ total: undefined, onPage: () => {}, pageSizeOptions: [25, 50], onPageSize: () => {} });
    expect(screen.queryByTestId("data-table-pagination-range")).toBeNull();
    expect(screen.queryByTestId("data-table-pagination-page-1")).toBeNull();
    expect(screen.getByTestId("data-table-pagination-size")).toBeTruthy();
    expect(screen.getByTestId("data-table-pagination").textContent).not.toMatch(/\d+–\d+/);
  });

  it("PGN-U2 an unknown total disables Previous and Next", () => {
    pager({ total: undefined, offset: 25 });
    expect(screen.getByTestId("data-table-pagination-prev")).toHaveProperty("disabled", true);
    expect(screen.getByTestId("data-table-pagination-next")).toHaveProperty("disabled", true);
  });
});
