import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { am } from "@/i18n/locales/am";
import { en } from "@/i18n/locales/en";
import { formatNumber } from "@/lib/format";
import { ownValue } from "@/lib/own-key";
import { readFailed } from "@/lib/reader-failure";
import { i18nStandIn } from "@/test/i18n-stand-in";

import type { KitImportResult } from "./kit-service";

const state = vi.hoisted(() => ({ send: vi.fn(), written: vi.fn(), language: "en" }));
vi.mock("@/i18n", async (original) => ({
  ...(await original<typeof import("@/i18n")>()),
  useI18n: () => ({
    ...i18nStandIn(
      (key: string) => ownValue(state.language === "am" ? am : en, key),
      state.language,
    ),
    language: state.language,
    publicLanguages: [],
  }),
}));
vi.mock("./kit-service", async (original) => ({
  ...(await original<typeof import("./kit-service")>()),
  importKitEntries: state.send,
}));
import { KitImport } from "./kit-import";
import { KIT_LIMITS, KIT_REFUSALS } from "./kit-service";

const WIDTHS = [360, 768, 1280] as const;
const HEAD = "kind,source,target,note";
const CSV = `${HEAD}\nterm,Scratch one,Scratch two,\nkeep,=cmd|' /C calc'!A0,,\n`;
const word = (key: string) => ownValue(state.language === "am" ? am : en, key) ?? key;
const fill = (key: string, values: Record<string, string | number>) =>
  Object.entries(values).reduce(
    (text, [name, value]) => text.replace(`{${name}}`, String(value)),
    word(key),
  );
const num = (value: number) => formatNumber(value, state.language);
const refused = (message: string) => readFailed({ code: "P0D01", message, details: "", hint: "" });
const ANSWER: KitImportResult = {
  added: 1,
  changed: 1,
  unchanged: 0,
  refused: [],
  refusedCount: 0,
};

function draw() {
  return render(
    <KitImport
      lang="am"
      guard={async (action) => action()}
      disabled={false}
      onWritten={state.written}
    />,
  );
}

function pick(text: string) {
  const input = screen.getByTestId("kit-import-input");
  Object.defineProperty(input, "files", {
    configurable: true,
    value: [{ name: "kit.csv", text: async () => text }],
  });
  fireEvent.change(input);
}

async function confirm() {
  fireEvent.click(await screen.findByTestId("kit-import-start"));
  fireEvent.click(await screen.findByTestId("kit-import-confirm-action"));
}

beforeEach(() => {
  state.language = "en";
  state.send.mockReset().mockResolvedValue(ANSWER);
  state.written.mockReset().mockResolvedValue(undefined);
});
afterEach(() => {
  cleanup();
  Object.defineProperty(window, "innerWidth", { configurable: true, value: 1024 });
});

for (const [width, language] of WIDTHS.flatMap((width) =>
  (["en", "am"] as const).map((language) => [width, language] as const),
)) {
  describe(`the term list's file import at ${width}px ${language} (LTI)`, () => {
    beforeEach(() => {
      Object.defineProperty(window, "innerWidth", { configurable: true, value: width });
      state.language = language;
    });

    it(`LTI-1 ${width}px ${language} no file: the control and its help, nothing sent uf:A14.24`, () => {
      draw();
      expect(
        screen.getByRole("button", { name: word("admin.translations.kit.import.open") }),
      ).toBeTruthy();
      expect(screen.getByText(word("admin.translations.kit.import.help"))).toBeTruthy();
      expect(screen.getByTestId("kit-import-input").getAttribute("accept")).toBe(".csv,text/csv");
      expect(screen.queryByTestId("kit-import-read")).toBeNull();
      expect(state.send).not.toHaveBeenCalled();
    });

    it(`LTI-2 ${width}px ${language} a file read says how many entries it holds; Cancel forgets it uf:A14.24`, async () => {
      draw();
      pick(CSV);
      expect(
        await screen.findByText(fill("admin.translations.kit.import.read", { count: num(2) })),
      ).toBeTruthy();
      fireEvent.click(screen.getByTestId("kit-import-cancel"));
      expect(screen.queryByTestId("kit-import-read")).toBeNull();
      expect(state.send).not.toHaveBeenCalled();
    });

    it(`LTI-3 ${width}px ${language} each file refused before any call, in words uf:A14.25`, async () => {
      draw();
      const many = `${HEAD}\n${"term,a,b,\n".repeat(KIT_LIMITS.importRows + 1)}`;
      const cases: [string, string][] = [
        ["key,translation\nx,y\n", word("admin.translations.kit.import.badFile")],
        [`${HEAD}\n`, word("admin.translations.kit.import.empty")],
        [
          many,
          fill("admin.translations.kit.import.tooMany", {
            count: num(KIT_LIMITS.importRows + 1),
            limit: num(KIT_LIMITS.importRows),
          }),
        ],
        [
          `${HEAD}\nterm,a,b,\nterm,a,b,c,d\n`,
          fill("admin.translations.kit.import.tooManyCells", { place: num(2) }),
        ],
      ];
      for (const [text, words] of cases) {
        pick(text);
        expect((await screen.findByTestId("kit-import-error")).textContent).toBe(words);
        expect(screen.queryByTestId("kit-import-start")).toBeNull();
      }
      expect(state.send).not.toHaveBeenCalled();
    });

    it(`LTI-4 ${width}px ${language} the confirmation names the language and the number; Cancel sends nothing uf:A14.24`, async () => {
      draw();
      pick(CSV);
      fireEvent.click(await screen.findByTestId("kit-import-start"));
      const dialog = await screen.findByTestId("kit-import-confirm");
      expect(
        within(dialog).getByText(
          fill("admin.translations.kit.import.confirmTitle", {
            language: word("admin.legal.lang.am"),
          }),
        ),
      ).toBeTruthy();
      expect(
        within(dialog).getByText(
          fill("admin.translations.kit.import.confirmBody", { count: num(2) }),
        ),
      ).toBeTruthy();
      fireEvent.click(within(dialog).getByTestId("kit-import-confirm-cancel"));
      await waitFor(() => expect(screen.queryByTestId("kit-import-confirm")).toBeNull());
      expect(state.send).not.toHaveBeenCalled();
      expect(screen.getByTestId("kit-import-read")).toBeTruthy();
    });

    it(`LTI-5 ${width}px ${language} sending: the control says so and is held; one call uf:A14.24`, async () => {
      let release: (answer: KitImportResult) => void = () => undefined;
      state.send.mockImplementationOnce(
        () => new Promise<KitImportResult>((resolve) => (release = resolve)),
      );
      draw();
      pick(CSV);
      await confirm();
      const control = await screen.findByRole("button", {
        name: word("admin.translations.kit.import.sending"),
      });
      expect(control).toHaveProperty("disabled", true);
      release(ANSWER);
      expect(await screen.findByTestId("kit-import-result")).toBeTruthy();
      expect(state.send).toHaveBeenCalledTimes(1);
    });

    it(`LTI-6 ${width}px ${language} a result with nothing refused: the three numbers; the list read again uf:A14.26`, async () => {
      state.send.mockResolvedValueOnce({ ...ANSWER, added: 1200 });
      draw();
      pick(CSV);
      await confirm();
      const result = await screen.findByTestId("kit-import-result");
      expect(
        within(result).getByText(
          fill("admin.translations.kit.import.result", {
            added: num(1200),
            changed: num(1),
            unchanged: num(0),
          }),
        ),
      ).toBeTruthy();
      expect(screen.queryByTestId("kit-import-refused")).toBeNull();
      await waitFor(() => expect(state.written).toHaveBeenCalledTimes(1));
    });

    it(`LTI-7 ${width}px ${language} every refused entry by its number with its own reason uf:A14.26`, async () => {
      const rows: [string, string | null, string, number | undefined][] = [
        ["required", "source", "reason.required.source", undefined],
        ["required", "target", "reason.required.target", undefined],
        ["tooLong", "source", "reason.tooLong.source", KIT_LIMITS.source],
        ["tooLong", "target", "reason.tooLong.target", KIT_LIMITS.target],
        ["tooLong", "note", "reason.tooLong.note", KIT_LIMITS.note],
        ["badValue", "kind", "reason.badKind", undefined],
        ["badValue", "source", "reason.sourceBreak", undefined],
        ["badValue", "target", "reason.keepTarget", undefined],
        ["termExists", null, "reason.termExists", undefined],
        ["tooManyRows", null, "reason.listFull", undefined],
        ["badValue", "item", "reason.badRow", undefined],
      ];
      state.send.mockResolvedValueOnce({
        ...ANSWER,
        refused: rows.map(([code, detail], index) => ({ place: index + 1, code, detail })),
        refusedCount: rows.length,
      });
      draw();
      pick(CSV);
      await confirm();
      expect((await screen.findByTestId("kit-import-refused")).textContent).toBe(
        fill("admin.translations.kit.import.refused", { count: num(rows.length) }),
      );
      expect(screen.getByText(word("admin.translations.kit.import.placeNote"))).toBeTruthy();
      const drawn = screen.getAllByTestId("kit-import-row");
      expect(drawn).toHaveLength(rows.length);
      rows.forEach(([, , key, limit], index) => {
        const reason = fill(
          `admin.translations.kit.import.${key}`,
          limit === undefined ? {} : { limit: num(limit) },
        );
        expect(drawn[index]?.textContent, key).toBe(
          fill("admin.translations.kit.import.row", { place: num(index + 1), reason }),
        );
      });
      expect(screen.queryByTestId("kit-import-more")).toBeNull();
    });

    it(`LTI-8 ${width}px ${language} refused entries beyond the listed ones are counted uf:A14.26`, async () => {
      state.send.mockResolvedValueOnce({
        ...ANSWER,
        refused: Array.from({ length: 50 }, (_, index) => ({
          place: index + 1,
          code: "termExists",
          detail: null,
        })),
        refusedCount: 73,
      });
      draw();
      pick(CSV);
      await confirm();
      expect((await screen.findByTestId("kit-import-more")).textContent).toBe(
        fill("admin.translations.kit.import.more", { count: num(23) }),
      );
      expect(screen.getAllByTestId("kit-import-row")).toHaveLength(50);
    });

    it(`LTI-9 ${width}px ${language} a cell with a formula sign is sent as the file holds it uf:A14.26`, async () => {
      draw();
      pick(CSV);
      await confirm();
      await screen.findByTestId("kit-import-result");
      expect(state.send).toHaveBeenCalledWith("am", [
        { kind: "term", source: "Scratch one", target: "Scratch two", note: "" },
        { kind: "keep", source: "=cmd|' /C calc'!A0", target: "", note: "" },
      ]);
    });

    it(`LTI-10 ${width}px ${language} each refusal of the whole call in words, no number said uf:A14.27`, async () => {
      const cases: [string, string][] = [
        [
          "tooManyRows",
          fill("admin.translations.kit.import.tooMany", {
            count: num(2),
            limit: num(KIT_LIMITS.importRows),
          }),
        ],
        ["badValue:items", word("admin.translations.kit.import.badItems")],
        ["badLanguage", word(KIT_REFUSALS.words.badLanguage)],
        ["baseLocked", word(KIT_REFUSALS.words.baseLocked)],
        ["permissionDenied", word(KIT_REFUSALS.words.permissionDenied)],
      ];
      for (const [message, words] of cases) {
        cleanup();
        state.send.mockRejectedValueOnce(refused(message));
        draw();
        pick(CSV);
        await confirm();
        expect((await screen.findByTestId("kit-import-error")).textContent, message).toBe(words);
        expect(screen.queryByTestId("kit-import-result")).toBeNull();
        expect(screen.queryByTestId("kit-import-failed")).toBeNull();
      }
    });

    it(`LTI-11 ${width}px ${language} a failed call says so, reads the list again and offers the same file uf:A14.27`, async () => {
      state.send.mockRejectedValueOnce(readFailed(new Error("network down")));
      draw();
      pick(CSV);
      await confirm();
      const failed = await screen.findByTestId("kit-import-failed");
      expect(within(failed).getByText(word("admin.translations.kit.import.failed"))).toBeTruthy();
      await waitFor(() => expect(state.written).toHaveBeenCalledTimes(1));
      fireEvent.click(within(failed).getByTestId("kit-import-retry"));
      fireEvent.click(await screen.findByTestId("kit-import-confirm-action"));
      expect(await screen.findByTestId("kit-import-result")).toBeTruthy();
      expect(state.send).toHaveBeenCalledTimes(2);
      expect(state.send.mock.calls[1]).toEqual(state.send.mock.calls[0]);
    });

    it(`LTI-12 ${width}px ${language} an answer of another shape is a failed call uf:A14.27`, async () => {
      state.send.mockRejectedValueOnce(
        readFailed(new Error("admin_import_translation_terms: unexpected answer")),
      );
      draw();
      pick(CSV);
      await confirm();
      expect(await screen.findByTestId("kit-import-failed")).toBeTruthy();
      expect(screen.queryByTestId("kit-import-result")).toBeNull();
    });

    it(`LTI-13 ${width}px ${language} the file is forgotten once the result is shown uf:A14.26`, async () => {
      draw();
      pick(CSV);
      await confirm();
      await screen.findByTestId("kit-import-result");
      expect(screen.queryByTestId("kit-import-read")).toBeNull();
      expect(screen.queryByTestId("kit-import-start")).toBeNull();
    });

    it(`LTI-14 ${width}px ${language} every control is a 44 px target uf:A14.24`, async () => {
      draw();
      pick(CSV);
      await screen.findByTestId("kit-import-start");
      for (const id of ["kit-import-open", "kit-import-start", "kit-import-cancel"])
        expect(screen.getByTestId(id).className, id).toContain("min-h-11");
    });
  });
}
