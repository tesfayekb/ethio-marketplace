import { cleanup, fireEvent, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { renderPanel as render } from "@/components/ui/dialog-parts-test-render";
import { en } from "@/i18n/locales/en";
import { ownValue } from "@/lib/own-key";
import { i18nStandIn } from "@/test/i18n-stand-in";

/**
 * lovable-lx6 (item 4) — a Help topic's editor (A47.6): what it asks, what it refuses before any
 * call, and that a changed topic sends back every stored field. The seam is `onSave`; the words
 * are the real English catalogue.
 */
const LANGUAGES = [
  { code: "en", name_en: "English", name_native: "English", rtl: false, sort: 1 },
  { code: "am", name_en: "Amharic", name_native: "Amharic", rtl: false, sort: 2 },
];
vi.mock("@/i18n", async (original) => ({
  ...(await original<typeof import("@/i18n")>()),
  useI18n: () => ({
    ...i18nStandIn((key) => ownValue(en, key), "en"),
    publicLanguages: LANGUAGES,
  }),
}));

import type { HelpTopicInput, HelpTopicRow } from "./inbox-service";
import { orderOf } from "./place-rules";
import { TopicEditor } from "./topic-editor";

const saved = vi.fn<(input: HelpTopicInput) => void>();
const cancelled = vi.fn();
const stored: HelpTopicRow = {
  key: "scratch_topic",
  // A name in a language the site no longer lists is kept as it came.
  names: { en: "Scratch topic", am: "ርዕስ", zz: "Scratch old language" },
  kind: "privacy",
  sort: 40,
  // A market the list no longer holds is kept by its code.
  countries: ["KE", "ZZ"],
  on: false,
  answers: 3,
};
function draw(topic: HelpTopicRow | null, over: { refusal?: string; busy?: boolean } = {}) {
  return render(
    <TopicEditor
      topic={topic}
      taken={["scratch_topic"]}
      languages={["en", "am"]}
      markets={["ET", "KE"]}
      busy={over.busy ?? false}
      refusal={over.refusal ?? null}
      onCancel={cancelled}
      onSave={saved}
    />,
  );
}
const type = (box: HTMLElement, words: string) =>
  fireEvent.change(box, { target: { value: words } });
const editor = () => screen.findByTestId("inbox-topic-editor");
const save = async () =>
  fireEvent.click(within(await editor()).getByRole("button", { name: "Save answer" }));

beforeEach(() => {
  saved.mockReset();
  cancelled.mockReset();
});
afterEach(cleanup);

describe("a Help topic's editor (lovable-lx6 item 4)", () => {
  it("LXT-2 a new topic asks its name in each of the site's languages, the kind, the order, the markets and whether it is on; its key is made from the base name by code, and a language left blank names none uf:A47.6", async () => {
    draw(null);
    const dialog = await editor();
    expect(dialog).toHaveTextContent("Add topic");
    type(
      within(dialog).getByRole("textbox", { name: /Topic name — English/ }),
      " Paying & refunds ",
    );
    expect(within(dialog).getByRole("textbox", { name: /Topic name — Amharic/ })).toHaveValue("");
    const kind = within(dialog).getByRole("combobox", { name: /Kind/ });
    expect(
      within(kind)
        .getAllByRole("option")
        .map((one) => one.textContent),
    ).toEqual(["A question or a problem", "Personal data", "A missing place"]);
    fireEvent.change(kind, { target: { value: "place" } });
    type(within(dialog).getByRole("textbox", { name: /Order/ }), "15");
    expect(within(dialog).getByRole("checkbox", { name: "Every market" })).toBeChecked();
    fireEvent.click(within(dialog).getByRole("checkbox", { name: "Kenya" }));
    expect(within(dialog).getByRole("checkbox", { name: "Every market" })).not.toBeChecked();
    expect(within(dialog).getByRole("switch", { name: /Shown and given/ })).toBeChecked();
    await save();
    expect(saved).toHaveBeenCalledWith({
      key: "paying_refunds",
      names: { en: "Paying & refunds" },
      kind: "place",
      sort: 15,
      countries: ["KE"],
      on: true,
    });
  });

  it("LXT-3 the limits are said before any call: a blank or over-long base name, a name that leaves no key, a key a topic already has, an over-long name in another language, and an order outside 0 to 10000 uf:A47.6", async () => {
    draw(null);
    const dialog = await editor();
    const name = within(dialog).getByRole("textbox", { name: /Topic name — English/ });
    const said = () => screen.getByTestId("inbox-topic-name-en-refusal");
    await save();
    expect(said()).toHaveTextContent(
      "Give a name in the site's main language, up to 60 characters.",
    );
    type(name, "x".repeat(61));
    expect(said()).toHaveTextContent(
      "Give a name in the site's main language, up to 60 characters.",
    );
    type(name, "ርዕስ");
    expect(said()).toHaveTextContent(
      "Give a name in the site's main language, up to 60 characters.",
    );
    type(name, "Scratch topic");
    expect(said()).toHaveTextContent("A topic already has this key. Change that topic instead.");
    type(name, "Scratch other topic");
    expect(screen.queryByTestId("inbox-topic-name-en-refusal")).toBeNull();

    type(within(dialog).getByRole("textbox", { name: /Topic name — Amharic/ }), "y".repeat(61));
    expect(screen.getByTestId("inbox-topic-name-am-refusal")).toHaveTextContent(
      "Give a name in the site's main language, up to 60 characters.",
    );
    type(within(dialog).getByRole("textbox", { name: /Topic name — Amharic/ }), "");

    const order = within(dialog).getByRole("textbox", { name: /Order/ });
    for (const bad of ["", "-1", "10001", "1.5", "ten"]) {
      type(order, bad);
      expect(screen.getByTestId("inbox-topic-order-refusal"), bad).toHaveTextContent(
        "Choose a whole number from 0 to 10000.",
      );
    }
    await save();
    expect(saved).not.toHaveBeenCalled();
    type(order, "10000");
    await save();
    expect(saved).toHaveBeenCalledTimes(1);
    expect([orderOf("0"), orderOf(" 7 "), orderOf("10000"), orderOf("10001")]).toEqual([
      0,
      7,
      10000,
      null,
    ]);
  });

  it("LXT-4 a changed topic keeps its key and sends back every stored field, shown or not: a name in a language the site no longer lists and a market the list no longer holds; switched off, never deleted uf:A47.6", async () => {
    draw(stored);
    const dialog = await editor();
    expect(dialog).toHaveTextContent("Change topic");
    expect(within(dialog).getByRole("textbox", { name: /Topic name — English/ })).toHaveValue(
      "Scratch topic",
    );
    expect(within(dialog).getByRole("combobox", { name: /Kind/ })).toHaveValue("privacy");
    expect(within(dialog).getByRole("textbox", { name: /Order/ })).toHaveValue("40");
    expect(within(dialog).getByRole("checkbox", { name: "Kenya" })).toBeChecked();
    // The market the list lacks is offered by its code's own name, ticked.
    expect(within(dialog).getByTestId("inbox-topic-markets-ZZ")).toBeChecked();
    expect(within(dialog).getByRole("switch", { name: /Shown and given/ })).not.toBeChecked();
    expect(within(dialog).queryByRole("button", { name: /Delete/ })).toBeNull();
    // The name alone changes; a renamed topic keeps its key.
    type(within(dialog).getByRole("textbox", { name: /Topic name — English/ }), "Scratch renamed");
    await save();
    expect(saved).toHaveBeenCalledWith({
      key: "scratch_topic",
      names: { en: "Scratch renamed", am: "ርዕስ", zz: "Scratch old language" },
      kind: "privacy",
      sort: 40,
      countries: ["KE", "ZZ"],
      on: false,
    });
  });

  it("LXT-5 the door's refusal stands above the buttons with the typed words; while a save is out nothing is pressed twice; Cancel sends nothing uf:A47.6", async () => {
    const first = draw(stored, { refusal: "Check the topic's names, kind, order and markets." });
    expect(await screen.findByTestId("inbox-topic-problem")).toHaveTextContent(
      "Check the topic's names, kind, order and markets.",
    );
    fireEvent.click(within(await editor()).getByRole("button", { name: "Cancel" }));
    expect(cancelled).toHaveBeenCalledTimes(1);
    expect(saved).not.toHaveBeenCalled();
    first.unmount();

    draw(stored, { busy: true });
    const dialog = await editor();
    expect(within(dialog).getByRole("button", { name: "Save answer" })).toBeDisabled();
    expect(within(dialog).getByRole("button", { name: "Cancel" })).toBeDisabled();
    expect(within(dialog).getByRole("textbox", { name: /Topic name — English/ })).toBeDisabled();
  });
});
