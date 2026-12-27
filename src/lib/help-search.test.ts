import { expect, it } from "vitest";

import {
  helpSearchWords,
  searchHelp,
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
