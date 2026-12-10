import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { doorPermission } from "@/features/permissions/use-may-call";
import { am } from "@/i18n/locales/am";
import { en } from "@/i18n/locales/en";
import { ownValue } from "@/lib/own-key";
import { readFailed } from "@/lib/reader-failure";
import { i18nStandIn } from "@/test/i18n-stand-in";

import type { Kit, KitEntry } from "./kit-service";

const state = vi.hoisted(() => ({
  read: vi.fn(),
  add: vi.fn(),
  change: vi.fn(),
  active: vi.fn(),
  guide: vi.fn(),
  permissions: [] as string[],
  language: "en",
}));
vi.mock("@/i18n", async (original) => ({
  ...(await original<typeof import("@/i18n")>()),
  useI18n: () => ({
    ...i18nStandIn(
      (key: string) => ownValue(state.language === "am" ? am : en, key),
      state.language,
    ),
    language: state.language,
  }),
}));
vi.mock("@/features/permissions/usePermissions", () => ({
  usePermissions: () => ({ permissions: state.permissions, loading: false, error: null }),
}));
vi.mock("./kit-service", async (original) => ({
  ...(await original<typeof import("./kit-service")>()),
  readKit: state.read,
  addKitEntry: state.add,
  changeKitEntry: state.change,
  setKitEntryActive: state.active,
  setKitGuide: state.guide,
}));
import { KitPanel } from "./kit-panel";

const VIEW = doorPermission("admin_translation_kit");
const MANAGE = doorPermission("admin_set_translation_term");
const IMPORT = doorPermission("admin_import_translation_terms");
const WIDTHS = [360, 768, 1280] as const;

function entry(over: Partial<KitEntry> = {}): KitEntry {
  return {
    id: "11111111-1111-4111-8111-111111111111",
    langCode: "am",
    kind: "term",
    source: "Scratch source",
    target: "Scratch target",
    note: "Scratch note",
    active: true,
    updatedAt: "2026-12-09T00:00:00Z",
    ...over,
  };
}
const KIT: Kit = {
  guide: "Scratch guide",
  entries: [
    entry(),
    entry({ id: "k1", kind: "keep", source: "Scratch keep", target: null }),
    entry({ id: "s1", kind: "keep", langCode: null, source: "Scratch shared", target: null }),
    entry({ id: "r1", source: "Scratch retired", active: false }),
  ],
};
const refused = (message: string) => readFailed({ code: "P0D01", message, details: "", hint: "" });
const word = (key: string) => ownValue(state.language === "am" ? am : en, key) ?? key;

function draw() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={client}>
      <KitPanel lang="am" rtl={false} guard={async (action) => action()} />
    </QueryClientProvider>,
  );
}

beforeEach(() => {
  state.language = "en";
  state.permissions = [VIEW, MANAGE];
  state.read.mockReset().mockResolvedValue(KIT);
  state.add.mockReset().mockResolvedValue("added");
  state.change.mockReset().mockResolvedValue("changed");
  state.active.mockReset().mockResolvedValue("changed");
  state.guide.mockReset().mockResolvedValue(undefined);
});
afterEach(() => {
  cleanup();
  Object.defineProperty(window, "innerWidth", { configurable: true, value: 1024 });
});

/** The list is read again after a save: a read beyond the ones made before it. */
const readAgainAfter = (before: number) =>
  waitFor(() => expect(state.read.mock.calls.length).toBeGreaterThan(before));

for (const [width, language] of WIDTHS.flatMap((width) =>
  (["en", "am"] as const).map((language) => [width, language] as const),
)) {
  describe(`the kit at ${width}px ${language} (LTR-1)`, () => {
    beforeEach(() => {
      Object.defineProperty(window, "innerWidth", { configurable: true, value: width });
      state.language = language;
    });

    it(`KIT-1 ${width}px ${language} loading, the three lists and the guide; failed with Retry; each list empty uf:A14.14`, async () => {
      state.language = language;
      let release: (kit: Kit) => void = () => undefined;
      state.read.mockImplementationOnce(() => new Promise<Kit>((resolve) => (release = resolve)));
      draw();
      expect(await screen.findByText(word("admin.translations.kit.loading"))).toBeTruthy();
      release(KIT);
      const terms = await screen.findByTestId("kit-list-term");
      expect(within(terms).getByText("Scratch source")).toBeTruthy();
      expect(within(terms).getByText("Scratch target")).toBeTruthy();
      expect(within(terms).queryByText("Scratch retired")).toBeNull();
      expect(within(screen.getByTestId("kit-list-keep")).getByText("Scratch keep")).toBeTruthy();
      expect(
        within(screen.getByTestId("kit-list-shared")).getByText("Scratch shared"),
      ).toBeTruthy();
      expect(screen.getByTestId("kit-guide-text")).toHaveProperty("value", "Scratch guide");
      cleanup();

      state.read.mockRejectedValueOnce(new Error("network down"));
      draw();
      expect(await screen.findByTestId("kit-read-error")).toBeTruthy();
      state.read.mockResolvedValueOnce({ guide: null, entries: [] });
      fireEvent.click(screen.getByTestId("kit-read-error-retry"));
      for (const list of ["term", "keep", "shared"])
        expect(await screen.findByTestId(`kit-empty-${list}`)).toBeTruthy();
    });

    it(`KIT-2 ${width}px ${language} add, change, retire and restore, each said; the shared list says it holds for every language uf:A14.15`, async () => {
      draw();
      fireEvent.click(await screen.findByTestId("kit-add-term"));
      let reads = state.read.mock.calls.length;
      fireEvent.change(screen.getByTestId("kit-source"), { target: { value: " New word " } });
      fireEvent.change(screen.getByTestId("kit-target"), { target: { value: "New target" } });
      fireEvent.click(screen.getByTestId("kit-save"));
      expect((await screen.findByTestId("kit-notice")).textContent).toBe(
        word("admin.translations.kit.added"),
      );
      await readAgainAfter(reads);
      expect(state.add).toHaveBeenCalledWith({
        lang: "am",
        kind: "term",
        source: "New word",
        target: "New target",
        note: null,
      });

      fireEvent.click(within(screen.getByTestId("kit-list-term")).getByTestId("kit-entry-edit"));
      fireEvent.change(screen.getByTestId("kit-note"), { target: { value: "Changed note" } });
      reads = state.read.mock.calls.length;
      fireEvent.click(screen.getByTestId("kit-save"));
      expect((await screen.findByTestId("kit-notice")).textContent).toBe(
        word("admin.translations.kit.changed"),
      );
      await readAgainAfter(reads);
      expect(state.change).toHaveBeenCalledWith(KIT.entries[0]?.id, {
        lang: "am",
        kind: "term",
        source: "Scratch source",
        target: "Scratch target",
        note: "Changed note",
      });

      state.change.mockResolvedValueOnce("unchanged");
      fireEvent.click(within(screen.getByTestId("kit-list-term")).getByTestId("kit-entry-edit"));
      fireEvent.click(screen.getByTestId("kit-save"));
      expect((await screen.findByTestId("kit-notice")).textContent).toBe(
        word("admin.translations.kit.unchanged"),
      );

      reads = state.read.mock.calls.length;
      fireEvent.click(within(screen.getByTestId("kit-list-term")).getByTestId("kit-entry-retire"));
      expect((await screen.findByTestId("kit-notice")).textContent).toBe(
        word("admin.translations.kit.retiredDone"),
      );
      await readAgainAfter(reads);
      expect(state.active).toHaveBeenCalledWith(KIT.entries[0], false);

      fireEvent.click(screen.getByTestId("kit-show-retired"));
      const retired = within(screen.getByTestId("kit-list-term"))
        .getAllByTestId("kit-entry")
        .find((row) => row.getAttribute("data-active") === "false");
      expect(retired).toBeDefined();
      if (retired === undefined) throw new Error("the retired entry was not drawn");
      expect(within(retired).getByTestId("kit-entry-retired")).toBeTruthy();
      reads = state.read.mock.calls.length;
      fireEvent.click(within(retired).getByTestId("kit-entry-restore"));
      expect((await screen.findByTestId("kit-notice")).textContent).toBe(
        word("admin.translations.kit.restoredDone"),
      );
      await readAgainAfter(reads);

      fireEvent.click(screen.getByTestId("kit-add-shared"));
      expect(screen.getByTestId("kit-shared-note").textContent).toBe(
        word("admin.translations.kit.shared.note"),
      );
      expect(screen.queryByTestId("kit-target")).toBeNull();
      fireEvent.change(screen.getByTestId("kit-source"), { target: { value: "ethio" } });
      fireEvent.click(screen.getByTestId("kit-save"));
      await screen.findByTestId("kit-notice");
      expect(state.add).toHaveBeenLastCalledWith({
        lang: null,
        kind: "keep",
        source: "ethio",
        target: null,
        note: null,
      });
    });

    it(`KIT-B1 ${width}px ${language} a save is busy and sent once; required answers stop the call uf:A14.15`, async () => {
      let release: (result: string) => void = () => undefined;
      state.add.mockImplementationOnce(
        () =>
          new Promise<string>((resolve) => {
            release = resolve;
          }),
      );
      draw();
      fireEvent.click(await screen.findByTestId("kit-add-term"));
      fireEvent.click(screen.getByTestId("kit-save"));
      expect(state.add).not.toHaveBeenCalled();
      expect(screen.getByTestId("kit-source").getAttribute("aria-invalid")).toBe("true");
      expect(screen.getByTestId("kit-target").getAttribute("aria-invalid")).toBe("true");
      fireEvent.change(screen.getByTestId("kit-source"), { target: { value: "s" } });
      fireEvent.change(screen.getByTestId("kit-target"), { target: { value: "t" } });
      fireEvent.click(screen.getByTestId("kit-save"));
      expect(screen.getByTestId("kit-save")).toBeDisabled();
      expect(screen.getByTestId("kit-cancel")).toBeDisabled();
      expect(screen.getByTestId("kit-guide-save")).toBeDisabled();
      fireEvent.click(screen.getByTestId("kit-save"));
      expect(state.add).toHaveBeenCalledTimes(1);
      await act(async () => release("added"));
      expect((await screen.findByTestId("kit-notice")).textContent).toBe(
        word("admin.translations.kit.added"),
      );
    });

    const cases: ReadonlyArray<[string, string, string | null]> = [
      ["termExists", "admin.translations.kit.error.termExists", null],
      ["tooManyRows", "admin.translations.kit.error.tooManyRows", null],
      ["unknownTerm", "admin.translations.kit.error.unknownTerm", null],
      ["badLanguage", "admin.translations.error.badLanguage", null],
      ["baseLocked", "admin.translations.error.baseLocked", null],
      ["permissionDenied", "admin.translations.error.permission", null],
      ["required:source", "post.refusal.required", "source"],
      ["required:target", "post.refusal.required", "target"],
      ["tooLong:source", "post.refusal.tooLong", "source"],
      ["tooLong:target", "post.refusal.tooLong", "target"],
      ["tooLong:note", "post.refusal.tooLong", "note"],
      ["badValue:source", "admin.translations.kit.error.badValue", "source"],
      ["badValue:target", "admin.translations.kit.error.badValue", "target"],
      ["badValue:note", "admin.translations.kit.error.badValue", "note"],
    ];
    for (const [code, key, field] of cases)
      it(`KIT-3 ${width}px ${language} ${code}: its own words at the field or the form; a gone entry rereads the list uf:A14.16`, async () => {
        state.add.mockRejectedValueOnce(refused(code));
        draw();
        fireEvent.click(await screen.findByTestId("kit-add-term"));
        fireEvent.change(screen.getByTestId("kit-source"), { target: { value: "w" } });
        fireEvent.change(screen.getByTestId("kit-target"), { target: { value: "t" } });
        const reads = state.read.mock.calls.length;
        fireEvent.click(screen.getByTestId("kit-save"));
        if (field === null) {
          expect((await screen.findByTestId("kit-editor-error")).textContent, code).toBe(word(key));
        } else {
          const line = await screen.findByTestId("form-field-refusal");
          expect(line.getAttribute("data-field"), code).toBe(`kit-term-new-${field}`);
          expect(line.textContent, code).toBe(word(key));
          expect(screen.queryByTestId("kit-editor-error")).toBeNull();
          expect(screen.getByTestId(`kit-${field}`).getAttribute("aria-invalid")).toBe("true");
        }
        if (code === "unknownTerm") expect(state.read.mock.calls.length).toBeGreaterThan(reads);
        expect(state.add).toHaveBeenCalledTimes(1);
        expect(screen.queryByTestId("kit-notice")).toBeNull();
      });

    it(`KIT-4 ${width}px ${language} the guide's length against the limit, saved, an empty guide's removal said first, too long at the box uf:A14.17`, async () => {
      draw();
      const box = await screen.findByTestId("kit-guide-text");
      expect(box.getAttribute("maxLength")).toBe("4000");
      fireEvent.change(box, { target: { value: "Write plainly." } });
      expect(screen.getByTestId("kit-guide-count").textContent).toBe(
        word("admin.translations.kit.limit")
          .replace("{count}", new Intl.NumberFormat(language).format(14))
          .replace("{max}", new Intl.NumberFormat(language).format(4000)),
      );
      const reads = state.read.mock.calls.length;
      fireEvent.click(screen.getByTestId("kit-guide-save"));
      expect((await screen.findByTestId("kit-notice")).textContent).toBe(
        word("admin.translations.kit.style.saved"),
      );
      await readAgainAfter(reads);
      expect(state.guide).toHaveBeenLastCalledWith("am", "Write plainly.");

      fireEvent.change(box, { target: { value: "" } });
      expect(screen.getByTestId("kit-guide-remove-note").textContent).toBe(
        word("admin.translations.kit.style.removeNote"),
      );
      fireEvent.click(screen.getByTestId("kit-guide-save"));
      expect((await screen.findByTestId("kit-notice")).textContent).toBe(
        word("admin.translations.kit.style.removed"),
      );
      expect(state.guide).toHaveBeenLastCalledWith("am", "");

      state.guide.mockRejectedValueOnce(refused("tooLong:guide"));
      fireEvent.change(box, { target: { value: "x" } });
      fireEvent.click(screen.getByTestId("kit-guide-save"));
      const line = await screen.findByTestId("form-field-refusal");
      expect(line.getAttribute("data-field")).toBe("kit-guide-am");
    });

    it(`KIT-5 ${width}px ${language} a reader who may only read sees the lists and the guide as text, no writing control; one who may not read sees nothing uf:A14.18`, async () => {
      state.permissions = [VIEW];
      draw();
      expect(await screen.findByTestId("kit-list-term")).toBeTruthy();
      expect(screen.getByText("Scratch guide")).toBeTruthy();
      for (const id of [
        "kit-add-term",
        "kit-add-keep",
        "kit-add-shared",
        "kit-entry-edit",
        "kit-entry-retire",
        "kit-guide-save",
        "kit-guide-text",
        "kit-import",
      ])
        expect(screen.queryByTestId(id), id).toBeNull();
      cleanup();
      state.permissions = [];
      draw();
      expect(screen.queryByTestId("kit-panel")).toBeNull();
      expect(state.read).toHaveBeenCalledTimes(1);
    });
    it(`KIT-I1 ${width}px ${language} the file import shows only when its own door may be called uf:A14.24`, async () => {
      state.permissions = [VIEW];
      draw();
      expect(await screen.findByTestId("kit-list-term")).toBeTruthy();
      expect(screen.queryByTestId("kit-import")).toBeNull();
      cleanup();
      state.permissions = [VIEW, IMPORT];
      draw();
      expect(await screen.findByTestId("kit-import")).toBeTruthy();
      expect(
        screen.getByRole("button", { name: word("admin.translations.kit.import.open") }),
      ).toBeTruthy();
    });
  });
}
