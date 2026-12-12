import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { am } from "@/i18n/locales/am";
import { en } from "@/i18n/locales/en";
import { ownValue } from "@/lib/own-key";
import { i18nStandIn } from "@/test/i18n-stand-in";

const state = vi.hoisted(() => ({ language: "en" }));

vi.mock("@/i18n", async (original) => ({
  ...(await original<typeof import("@/i18n")>()),
  useI18n: () =>
    i18nStandIn((key: string) => ownValue(state.language === "am" ? am : en, key), state.language),
}));

import { AdTranslationNote } from "./ad-translation-note";

const word = (key: string) => ownValue(state.language === "am" ? am : en, key) ?? key;

afterEach(cleanup);

describe("Stage 2 C2 — the translated ad's note (screen law 10)", () => {
  for (const language of ["en", "am"])
    it(`ATN-1 ${language} says it was translated automatically and offers the original, then the translation again`, () => {
      state.language = language;
      const onToggle = vi.fn();
      const { rerender } = render(
        <AdTranslationNote showingOriginal={false} onToggle={onToggle} />,
      );
      expect(screen.getByTestId("ad-translation-note")).toHaveTextContent(
        word("adPage.translation.auto"),
      );
      const toggle = screen.getByTestId("ad-translation-toggle");
      expect(toggle).toHaveTextContent(word("adPage.translation.seeOriginal"));
      expect(toggle).toHaveAttribute("aria-pressed", "false");
      fireEvent.click(toggle);
      expect(onToggle).toHaveBeenCalledTimes(1);
      rerender(<AdTranslationNote showingOriginal onToggle={onToggle} />);
      expect(screen.getByTestId("ad-translation-toggle")).toHaveTextContent(
        word("adPage.translation.seeTranslation"),
      );
      expect(screen.getByTestId("ad-translation-toggle")).toHaveAttribute("aria-pressed", "true");
    });
});
