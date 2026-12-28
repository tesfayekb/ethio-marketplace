import { expect, it } from "vitest";

import {
  confirmSearch,
  contactSearch,
  helpContactSearch,
  helpSearch,
  requestsSearch,
  SUBJECT_MAX,
} from "./contact-search";
import { HELP_PLACES } from "./help-places";

const ID = "5d0f6c1e-3b7a-4e52-9c84-1f2a6b9d7e01";

it("CTS-1 Contact's address names a kind it offers, and drops any other", () => {
  expect(contactSearch({ about: "privacy" })).toEqual({ about: "privacy" });
  expect(contactSearch({ about: "place" })).toEqual({ about: "place" });
  for (const about of ["help", "legal", "", 1, null, undefined, ["place"]])
    expect(contactSearch({ about })).toEqual({});
});

it("CTS-4 Help's address names the open topic by a key's shape, beside what it is about, and drops any other (lovable-lx6)", () => {
  expect(contactSearch({ topic: "posting" })).toEqual({ topic: "posting" });
  expect(contactSearch({ about: "place", topic: "missing_place_2" })).toEqual({
    about: "place",
    topic: "missing_place_2",
  });
  for (const topic of [
    "",
    "P",
    "Posting",
    "a",
    "9lives",
    "a b",
    "a-b",
    "x".repeat(65),
    5,
    null,
    ["posting"],
  ])
    expect(contactSearch({ topic })).toEqual({});
});

it("CTS-2 the confirm address keeps a token of the link's own shape and length", () => {
  const token = "aB0_-".repeat(8);
  expect(confirmSearch({ token })).toEqual({ token });
  for (const other of ["", "a b", "a/b", "x".repeat(129), 5, undefined])
    expect(confirmSearch({ token: other })).toEqual({});
});

it("CTS-3 My requests opens a request by a uuid in any case, and nothing else", () => {
  expect(requestsSearch({ r: ` ${ID.toUpperCase()} ` })).toEqual({ r: ID });
  for (const r of ["", "1", `${ID}x`, 7, undefined]) expect(requestsSearch({ r })).toEqual({});
});

it("CTS-5 Contact us's address names what it is about, the topic, the answer opened last and the subject, each by its shape; a value of another shape is dropped and the others stay (lovable-lx8) uf:S30.7", () => {
  expect(
    helpContactSearch({
      about: "privacy",
      topic: "my_data",
      question: "how_to_post",
      s: "  lost password ",
    }),
  ).toEqual({ about: "privacy", topic: "my_data", question: "how_to_post", s: "lost password" });
  expect(helpContactSearch({})).toEqual({});
  for (const question of ["", "How", "a b", "a-b", "x".repeat(65), 7, null, ["how_to_post"]])
    expect(helpContactSearch({ topic: "posting", question })).toEqual({ topic: "posting" });
  expect(helpContactSearch({ about: "legal", topic: "Posting", question: "is_it_free" })).toEqual({
    question: "is_it_free",
  });
  // A typed message or an address is no value of this address.
  expect(helpContactSearch({ s: "words", text: "a letter", email: "a@b.example" })).toEqual({
    s: "words",
  });
});

it("CTS-6 the subject in the address is at most the subject's own limit, and holds no control character, no backslash and no link's scheme; an empty one is none uf:S30.7", () => {
  expect(SUBJECT_MAX).toBe(120);
  expect(helpContactSearch({ s: "x".repeat(SUBJECT_MAX) })).toEqual({ s: "x".repeat(SUBJECT_MAX) });
  // Characters are counted, not their bytes.
  expect(helpContactSearch({ s: "እ".repeat(SUBJECT_MAX) })).toEqual({
    s: "እ".repeat(SUBJECT_MAX),
  });
  for (const s of [
    "x".repeat(SUBJECT_MAX + 1),
    "",
    "   ",
    "a\u0007b",
    "line\nline",
    "a\u007fb",
    "see https://evil.example",
    "a\\b",
    9,
    null,
    ["words"],
  ])
    expect(helpContactSearch({ s })).toEqual({});
});

it("CTS-9 Help's address names one answer by a key's shape, beside the topic and what it is about, and drops any other (lovable-lx9)", () => {
  expect(helpSearch({ question: "is_it_free" })).toEqual({ question: "is_it_free" });
  expect(helpSearch({ about: "privacy", topic: "my_data", question: "data_what", s: "x" })).toEqual(
    { about: "privacy", topic: "my_data", question: "data_what" },
  );
  for (const question of ["", "How", "a b", "a-b", "x".repeat(65), "https://a.example", 7, null])
    expect(helpSearch({ question })).toEqual({});
});

it("CTS-10 every screen's Help link names an answer the address lets through (lovable-lx9)", () => {
  for (const question of Object.values(HELP_PLACES))
    expect(helpSearch({ question })).toEqual({ question });
});
