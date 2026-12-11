import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

vi.mock("@/i18n", () => ({
  useI18n: () => ({ t: (key: string) => `t:${key}` }),
}));

const { SafetyCodeCell } = await import("./code-cell");

describe("the safety code cell (INC-1567)", () => {
  it("SCL-1 a known code draws its word with the code beside it", () => {
    render(<SafetyCodeCell code="child_safety" inline />);
    expect(screen.getByText("t:admin.safety.policy.code.childSafety")).toBeTruthy();
    expect(screen.getByText("child_safety")).toBeTruthy();
  });

  it("SCL-2 an unknown code draws the unknown word and the code, never the code alone", () => {
    render(<SafetyCodeCell code="new_code" />);
    expect(screen.getByText("t:admin.safety.policy.code.unknown")).toBeTruthy();
    expect(screen.getByText("new_code")).toBeTruthy();
  });
});
