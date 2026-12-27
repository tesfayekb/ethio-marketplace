import { cleanup, fireEvent, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { renderPanel as render } from "@/components/ui/dialog-parts-test-render";
import { en } from "@/i18n/locales/en";
import { ownValue } from "@/lib/own-key";
import { i18nStandIn } from "@/test/i18n-stand-in";

/**
 * lovable-lx6 (item 4) — where an answer stands on the Help page (A47.7): one place for all the
 * languages of a question. The seam is `onSave`; the page's own test (LXP-4, answers-page.test.tsx)
 * sends it through the door and the second sign-in.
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

import { AnswerPlaceEditor } from "./answer-place-editor";
import type { AnswerPlaceInput, DeskAnswer, HelpTopicRow } from "./inbox-service";
import { stepOk } from "./place-rules";

const saved = vi.fn<(input: AnswerPlaceInput) => void>();
const answer = (over: Partial<DeskAnswer> = {}): DeskAnswer => ({
  key: "how_do_i_post",
  language: "en",
  question: "How do I post?",
  answer: "Choose Post listing.",
  on: true,
  approvedByName: null,
  approvedAt: null,
  topic: null,
  sort: 0,
  step: null,
  countries: [],
  button: null,
  ...over,
});
const TOPICS: HelpTopicRow[] = [
  {
    key: "scratch_topic",
    names: { en: "Scratch topic" },
    kind: "help",
    sort: 10,
    countries: [],
    on: true,
    answers: 1,
  },
];
function draw(answers: DeskAnswer[]) {
  return render(
    <AnswerPlaceEditor
      answers={answers}
      topics={TOPICS}
      markets={["ET", "KE"]}
      busy={false}
      refusal={null}
      onCancel={() => undefined}
      onSave={saved}
    />,
  );
}
const BOTH = [answer(), answer({ language: "am", question: "Scratch second-language question" })];
const type = (box: HTMLElement, words: string) =>
  fireEvent.change(box, { target: { value: words } });
const editor = () => screen.findByTestId("inbox-answer-place");
const save = async () =>
  fireEvent.click(within(await editor()).getByRole("button", { name: "Save answer" }));

beforeEach(() => saved.mockReset());
afterEach(cleanup);

describe("where an answer stands on the Help page (lovable-lx6 item 4)", () => {
  it("LXP-1 one place for every language of the question: the topic or Staff only, the order, the markets, the button's page and its words in each language the answer has uf:A47.7", async () => {
    draw(BOTH);
    const dialog = await editor();
    expect(dialog).toHaveTextContent("How do I post?");
    const topic = within(dialog).getByRole("combobox", { name: /Topic/ });
    expect(
      within(topic)
        .getAllByRole("option")
        .map((one) => one.textContent),
    ).toEqual(["Staff only, not on the Help page", "Scratch topic"]);
    expect(topic).toHaveValue("");
    fireEvent.change(topic, { target: { value: "scratch_topic" } });
    type(within(dialog).getByRole("textbox", { name: /Order/ }), "25");
    fireEvent.click(within(dialog).getByRole("checkbox", { name: "Ethiopia" }));
    type(within(dialog).getByRole("textbox", { name: /Button's page/ }), " /post ");
    type(within(dialog).getByRole("textbox", { name: /Button's words — English/ }), "Post an ad");
    type(within(dialog).getByRole("textbox", { name: /Button's words — Amharic/ }), "ለጥፍ");
    await save();
    expect(saved).toHaveBeenCalledWith({
      key: "how_do_i_post",
      topic: "scratch_topic",
      sort: 25,
      step: "/post",
      buttons: { en: "Post an ad", am: "ለጥፍ" },
      countries: ["ET"],
    });
  });

  it("LXP-2 a page without words in every language, and words without a page, are refused before the call; with both empty the answer has no button uf:A47.7", async () => {
    draw(BOTH);
    const dialog = await editor();
    const step = within(dialog).getByRole("textbox", { name: /Button's page/ });
    const english = within(dialog).getByRole("textbox", { name: /Button's words — English/ });
    const PAIR =
      "Give a page and button words in every language of this answer, or leave both empty.";
    type(step, "/post");
    type(english, "Post an ad");
    await save();
    // The second language has no words yet.
    expect(screen.getByTestId("inbox-answer-place-step-refusal")).toHaveTextContent(PAIR);
    type(step, "");
    expect(screen.getByTestId("inbox-answer-place-step-refusal")).toHaveTextContent(PAIR);
    expect(saved).not.toHaveBeenCalled();
    type(english, "");
    expect(screen.queryByTestId("inbox-answer-place-step-refusal")).toBeNull();
    await save();
    expect(saved).toHaveBeenCalledWith({
      key: "how_do_i_post",
      topic: null,
      sort: 0,
      step: null,
      buttons: {},
      countries: [],
    });
  });

  it("LXP-3 the page is a path of our own site that begins with one /: any other address is refused before the call; every stored field is shown and sent back, a topic the read lacks by its key uf:A47.7", async () => {
    draw([
      answer({
        topic: "scratch_later",
        sort: 70,
        step: "/help?topic=scratch_topic",
        button: "Open Help",
        countries: ["KE", "ZZ"],
      }),
    ]);
    const dialog = await editor();
    const step = within(dialog).getByRole("textbox", { name: /Button's page/ });
    expect(step).toHaveValue("/help?topic=scratch_topic");
    expect(within(dialog).getByRole("combobox", { name: /Topic/ })).toHaveValue("scratch_later");
    expect(within(dialog).getByRole("textbox", { name: /Button's words — English/ })).toHaveValue(
      "Open Help",
    );
    expect(within(dialog).queryByRole("textbox", { name: /Button's words — Amharic/ })).toBeNull();
    for (const bad of [
      "https://example.test/x",
      "//example.test",
      "post",
      "/a//b",
      "/a b",
      "/x<y",
    ]) {
      type(step, bad);
      await save();
      expect(screen.getByTestId("inbox-answer-place-step-refusal"), bad).toHaveTextContent(
        "Use a path of our own site beginning with one /.",
      );
    }
    expect(saved).not.toHaveBeenCalled();
    type(step, "/help?topic=scratch_topic");
    await save();
    expect(saved).toHaveBeenCalledWith({
      key: "how_do_i_post",
      topic: "scratch_later",
      sort: 70,
      step: "/help?topic=scratch_topic",
      buttons: { en: "Open Help" },
      countries: ["KE", "ZZ"],
    });
    expect(
      ["/", "/post", "/help?about=privacy#x", `/${"a".repeat(199)}`].map((one) => stepOk(one)),
    ).toEqual([true, true, true, true]);
    expect([`/${"a".repeat(200)}`, "", "javascript:x", "/\\x"].map((one) => stepOk(one))).toEqual([
      false,
      false,
      false,
      false,
    ]);
  });
});
