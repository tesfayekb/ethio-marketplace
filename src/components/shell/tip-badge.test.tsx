import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, expect, it } from "vitest";

import { TipBadge, type TipTone } from "./tip-badge";

afterEach(() => cleanup());

/** DEC-556 — the tone is structure (`data-tone`), read by name and tip; never a colour class. */
it("TPB-1 each tone carries its own data-tone, and attention is read by its name and tip", () => {
  const tones: TipTone[] = ["secondary", "destructive", "outline", "attention"];
  for (const tone of tones) {
    render(<TipBadge variant={tone} label={`Word ${tone}`} tip={`Tip ${tone}`} testid={tone} />);
    const badge = screen.getByTestId(tone);
    expect(badge.getAttribute("data-tone")).toBe(tone);
    expect(screen.getByLabelText(`Word ${tone}: Tip ${tone}`)).toBe(badge);
    expect(badge.getAttribute("title")).toBe(`Tip ${tone}`);
    expect(badge).toHaveTextContent(`Word ${tone}`);
  }
});
