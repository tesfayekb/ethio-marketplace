import { renderPanel as render } from "@/components/ui/dialog-parts-test-render";
import { fireEvent, screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { i18nStandIn } from "@/test/i18n-stand-in";

import { en } from "@/i18n/locales/en";
import { ownValue } from "@/lib/own-key";
import { readFailed } from "@/lib/reader-failure";
import { failureReasonOf } from "@/test/failure-reason";

import { FilterChips } from "./filter-chips";
import type { TableChoices, TableFilter } from "./table-filters";

/** Whether the words are the English catalogue's, or each key by its own name. */
const words = vi.hoisted(() => ({ read: false }));
vi.mock("@/i18n", () => ({
  useI18n: () => ({
    ...(words.read ? i18nStandIn((key: string) => ownValue(en, key), "en") : i18nStandIn()),
    language: "en",
    setLanguage: () => {},
  }),
}));

const select = (id: string, choices: TableChoices): TableFilter => ({
  kind: "select",
  choices,
  id,
  chipKey: id,
  name: id,
  kept: true,
  options: [],
  value: [],
  onChange: () => {},
  clear: () => {},
  changed: () => {},
});
const failedRead = (failure: unknown, retry: () => void = vi.fn()): TableChoices => ({
  testid: "levels-error",
  ready: true,
  failure,
  retry,
});

describe("INC-1346 a select whose choices fail says so once", () => {
  it("UFF-1 a failed choices read draws its notice with the network words, even with no chip", () => {
    render(
      <FilterChips
        testid="f"
        filters={[select("tier", failedRead(new TypeError("Failed to fetch")))]}
      />,
    );
    expect(screen.getByTestId("levels-error")).toHaveTextContent("failure.network");
    expect(screen.queryByTestId("f")).toBeNull();
  });
  it("UFF-9 each notice opens with its own filter's name, so two that fail together are told apart (INC-1827)", () => {
    words.read = true;
    const failed = (testid: string) => ({
      ...failedRead(new TypeError("Failed to fetch")),
      testid,
    });
    render(
      <FilterChips
        testid="f"
        filters={[
          select("Country", failed("countries-error")),
          select("Role", failed("roles-error")),
        ]}
      />,
    );
    for (const [testid, name] of [
      ["countries-error", "Country"],
      ["roles-error", "Role"],
    ] as const)
      expect(screen.getByTestId(testid)).toHaveTextContent(
        `The choices of “${name}” could not be read.`,
      );
    words.read = false;
  });
  it("UFF-2 the notice's Retry reads the choices again", () => {
    const retry = vi.fn();
    render(
      <FilterChips
        testid="f"
        filters={[select("tier", failedRead(new TypeError("Failed to fetch"), retry))]}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "common.retry" }));
    expect(retry).toHaveBeenCalledTimes(1);
  });
  it("UFF-3 a refused choices read is said as refused and offers no Retry", async () => {
    render(
      <FilterChips
        testid="f"
        filters={[
          select("tier", failedRead(readFailed({ code: "P0D01", message: "badValue:x" }, 400))),
        ]}
      />,
    );
    expect(await failureReasonOf(await screen.findByTestId("levels-error"))).toBe("refused");
    expect(screen.queryByRole("button", { name: "common.retry" })).toBeNull();
  });
  it("UFF-4 two filters fed by one failed read draw one notice; a fixed list draws none", () => {
    const shared = failedRead(new TypeError("Failed to fetch"));
    render(
      <FilterChips
        testid="f"
        filters={[select("a", shared), select("b", shared), select("c", { fixed: true })]}
      />,
    );
    expect(screen.getAllByTestId("levels-error")).toHaveLength(1);
  });
});
