import { render, screen } from "@testing-library/react";
import { expect, it, vi } from "vitest";

import { i18nStandIn } from "@/test/i18n-stand-in";

vi.mock("@/i18n", async (original) => ({
  ...(await original<typeof import("@/i18n")>()),
  useI18n: () => ({ ...i18nStandIn() }),
}));

import { DetailPanel } from "./detail-panel";

it("DPL-1 a definition list's groups hold only a term and its description; the hint sits in the description (L12, INC-1462)", () => {
  const { container } = render(
    <DetailPanel
      pairs={[
        { label: "Status", value: "Live", hint: "Shown to buyers" },
        { label: "Owner", value: "Abebe" },
      ]}
    />,
  );
  const list = container.querySelector("dl");
  expect(list).not.toBeNull();
  for (const group of Array.from(list?.children ?? [])) {
    expect(group.tagName).toBe("DIV");
    expect(Array.from(group.children, (child) => child.tagName)).toEqual(["DT", "DD"]);
  }
  expect(screen.getByText("Shown to buyers").closest("dd")).toHaveTextContent(
    "LiveShown to buyers",
  );
  expect(screen.getByText("Abebe").closest("dd")?.children).toHaveLength(0);
});
