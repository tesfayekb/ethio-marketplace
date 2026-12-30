import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { buildTree, type CategoryNode } from "@/features/categories/category-tree";
import { am } from "@/i18n/locales/am";
import { en } from "@/i18n/locales/en";
import { ownValue } from "@/lib/own-key";
import { failureReasonOf } from "@/test/failure-reason";
import { i18nStandIn } from "@/test/i18n-stand-in";

const state = vi.hoisted(() => ({ language: "en", fail: false, asked: [] as string[] }));
vi.mock("@/i18n", async (original) => ({
  ...(await original<typeof import("@/i18n")>()),
  useI18n: () => ({
    ...i18nStandIn(
      (key: string) => ownValue(state.language === "am" ? am : en, key),
      state.language,
    ),
    language: state.language,
    entities: { map: {}, lang: state.language },
  }),
}));
vi.mock("@/lib/route-client", async (original) => ({
  ...(await original<typeof import("@/lib/route-client")>()),
  callRoute: async (path: string) => {
    state.asked.push(path);
    if (state.fail) return { kind: "unreachable", reason: "network" };
    const lines = {
      cars: [
        { label_en: "Toyota", label_am: "ቶዮታ" },
        { label_en: "Suzuki", label_am: null },
      ],
    };
    return { kind: "answered", ok: true, status: 200, payload: { version: "v", lines } };
  },
}));
vi.mock("./posting-service", () => ({ readRecentCategories: async () => null }));

import { StepCategory } from "./step-category";

const row = (id: string, nameEn: string): CategoryNode => ({
  id,
  nameEn,
  nameAm: null,
  slug: id,
  icon: null,
  allowListings: true,
  isCatchall: false,
  imageUrl: null,
  imageThumbUrl: null,
  displayOrder: 0,
});
const tree = buildTree([row("cars", "Cars"), row("land", "Land")], []);
const step = (examplesOf: string | null | undefined) => (
  <StepCategory
    tree={tree}
    isLoading={false}
    treeError={false}
    onChoose={() => undefined}
    cursor={null}
    onCursor={() => undefined}
    term=""
    onTerm={() => undefined}
    showRecent={false}
    examplesOf={examplesOf}
  />
);

beforeEach(() => Object.assign(state, { language: "en", fail: false, asked: [] }));
afterEach(() => cleanup());

describe("the line of examples under a category's name (LWM)", () => {
  it("CXL-1 one read for the step: the market's line under its category, a category without one alone", async () => {
    const view = render(step(undefined));
    await act(async () => undefined);
    expect(state.asked).toEqual([]);
    view.rerender(step("KE"));
    const line = await screen.findByTestId("post-category-examples");
    expect(line).toHaveTextContent("Toyota, Suzuki");
    expect(line.closest("button")).toHaveAttribute("data-category", "cars");
    expect(screen.getAllByTestId("post-category-examples")).toHaveLength(1);
    expect(state.asked).toEqual(["/api/categories/examples?market=KE"]);
    view.rerender(step(null));
    await waitFor(() => expect(state.asked).toContain("/api/categories/examples"));
  });

  it("CXL-2 an answer with no translation reads in English", async () => {
    state.language = "am";
    render(step(null));
    expect(await screen.findByTestId("post-category-examples")).toHaveTextContent("ቶዮታ, Suzuki");
  });

  it("CXL-3 a failed read says so, the list stays usable, and Retry asks again", async () => {
    state.fail = true;
    render(step("KE"));
    expect(await failureReasonOf(await screen.findByTestId("post-category-examples-error"))).toBe(
      "network",
    );
    expect(screen.getAllByTestId("post-browse-leaf")).toHaveLength(2);
    state.fail = false;
    fireEvent.click(screen.getByTestId("post-category-examples-error-retry"));
    expect(await screen.findByTestId("post-category-examples")).toBeInTheDocument();
    expect(screen.queryByTestId("post-category-examples-error")).toBeNull();
  });
});
