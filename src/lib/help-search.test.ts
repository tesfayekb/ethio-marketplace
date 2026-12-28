import { expect, it } from "vitest";

import {
  helpSearchWords,
  searchHelp,
  suggestHelp,
  type SearchedAnswer,
  type SearchedTopic,
} from "./help-search";

const FREE = { key: "is_it_free", question: "Is it free?", answer: "Yes.\nPosting is FREE." };
const PASSWORD = {
  key: "password",
  question: "I forgot my password",
  answer: "Ask for a new one.",
};
const TOPICS: readonly SearchedTopic<SearchedAnswer>[] = [
  {
    key: "posting",
    name: "Posting an ad",
    answers: [
      { key: "how_to_post", question: "How do I post?", answer: "Press Post listing." },
      FREE,
    ],
  },
  {
    key: "account",
    name: "Your account",
    answers: [FREE, PASSWORD],
  },
];

it("HSF-1 every word typed must stand in the question or the answer, in any case; a found answer names its topic uf:S26.6", () => {
  expect(searchHelp(TOPICS, "free posting").map((one) => [one.topic, one.answer.key])).toEqual([
    ["posting", "is_it_free"],
  ]);
  expect(searchHelp(TOPICS, "  PASSWORD ")).toEqual([
    { topic: "account", topicName: "Your account", answer: PASSWORD },
  ]);
  expect(searchHelp(TOPICS, "post").map((one) => one.answer.key)).toEqual([
    "how_to_post",
    "is_it_free",
  ]);
});

it("HSF-2 an answer that stands under two topics is found once, under the first; nothing found is an empty list uf:S26.6", () => {
  expect(searchHelp(TOPICS, "free").map((one) => one.topic)).toEqual(["posting"]);
  expect(searchHelp(TOPICS, "free refund")).toEqual([]);
  expect(searchHelp([], "free")).toEqual([]);
});

it("HSF-3 a search of fewer than two characters reads nothing, and its words are split at any space", () => {
  expect(helpSearchWords("")).toEqual([]);
  expect(helpSearchWords(" p ")).toEqual([]);
  expect(helpSearchWords("Is  it\tFree")).toEqual(["is", "it", "free"]);
  expect(searchHelp(TOPICS, "p")).toEqual([]);
});

it("HSF-4 what a person is writing names the answers that may fit, the best first and three at most: a word no answer holds and a word most answers hold tell nothing; an answer needs two telling words, or the one there is; a word in the question counts twice (lovable-lx8) uf:S30.3", () => {
  const answer = (key: string, question: string, text: string) => ({ key, question, answer: text });
  const many: readonly SearchedTopic<SearchedAnswer>[] = [
    {
      key: "account",
      name: "Your account",
      answers: [
        answer("password", "I forgot my password", "Ask for a new one on the sign-in page."),
        answer(
          "email",
          "How do I change my address?",
          "Open the settings page. Your password stays.",
        ),
        answer("delete", "How do I delete my account?", "Open the settings page."),
      ],
    },
    {
      key: "posting",
      name: "Posting an ad",
      answers: [
        answer("photos", "How many photos can the ad have?", "Ten on a page."),
        answer("edit", "How do I change the ad?", "Open the ad's page and press Edit."),
        answer("delete", "How do I delete my account?", "Open the settings page."),
      ],
    },
  ];
  const keys = (typed: string) => suggestHelp(many, typed).map((one) => one.answer.key);
  // One telling word is enough when it is the only one; the question's answer comes first.
  expect(keys("Password!")).toEqual(["password", "email"]);
  expect(suggestHelp(many, "password")[0]).toEqual({
    topic: "account",
    topicName: "Your account",
    answer: many[0]?.answers[0],
  });
  // "page" stands in most answers and "zebra" in none: neither tells.
  expect(keys("page")).toEqual([]);
  expect(keys("zebra page")).toEqual([]);
  // With two telling words an answer that holds one alone is not named.
  expect(keys("I forgot my password, what now?")).toEqual(["password"]);
  // An answer under two topics is named once.
  expect(keys("delete account")).toEqual(["delete"]);
  // Four fit, three are named: the one whose question holds the words first, then the page's order.
  const other = (n: number) => answer(`other_${n}`, `Something else ${n}`, "Nothing of it.");
  const fits = (n: number) => answer(`fits_${n}`, `A thing ${n}`, "About a refund of a ticket.");
  const wide: readonly SearchedTopic<SearchedAnswer>[] = [
    {
      key: "all",
      name: "All",
      answers: [
        fits(1),
        other(1),
        fits(2),
        other(2),
        fits(3),
        other(3),
        answer("best", "The refund of a ticket", "Ask us."),
        other(4),
      ],
    },
  ];
  expect(suggestHelp(wide, "Refund, ticket").map((one) => one.answer.key)).toEqual([
    "best",
    "fits_1",
    "fits_2",
  ]);
  expect(suggestHelp(wide, "refund ticket", 1).map((one) => one.answer.key)).toEqual(["best"]);
  expect(keys("")).toEqual([]);
  expect(keys("a ?")).toEqual([]);
  expect(suggestHelp([], "password")).toEqual([]);
});
