import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { AnswerText } from "./answer-text";

afterEach(cleanup);

describe("a Help answer's words (lovable-lx10, DEC-751)", () => {
  it("HAT-1 each menu item, button or link an answer names in quotation marks is drawn in the site's green with its marks, in English and in Amharic; the text reads the same letter for letter and holds no link; an answer that names nothing is drawn plain uf:S26.13", () => {
    const en = 'Open "My settings", then choose "Sign-in and security".';
    render(
      <p data-testid="scratch-answer">
        <AnswerText text={en} />
      </p>,
    );
    expect(screen.getByTestId("scratch-answer").textContent).toBe(en);
    const names = screen.getAllByTestId("contact-answer-name");
    expect(names.map((name) => name.textContent)).toEqual([
      '"My settings"',
      '"Sign-in and security"',
    ]);
    for (const name of names) expect(name.className).toBe("font-medium text-primary");
    expect(screen.queryByRole("link")).toBeNull();
    cleanup();

    const am = "ምን ያህል እንደቀረዎት «የእኔ ማስታወቂያዎች» ላይ ይታያል።";
    render(
      <p data-testid="scratch-answer">
        <AnswerText text={am} />
      </p>,
    );
    expect(screen.getByTestId("scratch-answer").textContent).toBe(am);
    expect(screen.getAllByTestId("contact-answer-name").map((name) => name.textContent)).toEqual([
      "«የእኔ ማስታወቂያዎች»",
    ]);
    cleanup();

    render(
      <p data-testid="scratch-answer">
        <AnswerText text={"Yes. Posting is free.\nA second line."} />
      </p>,
    );
    expect(screen.getByTestId("scratch-answer").textContent).toBe(
      "Yes. Posting is free.\nA second line.",
    );
    expect(screen.queryByTestId("contact-answer-name")).toBeNull();
  });
});
