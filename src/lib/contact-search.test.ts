import { expect, it } from "vitest";

import { confirmSearch, contactSearch, requestsSearch } from "./contact-search";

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
