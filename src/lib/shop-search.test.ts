import { expect, it } from "vitest";

import { sellerMessagesSearch } from "./shop-search";

const C = "5d0f6c1e-3b7a-4e52-9c84-1f2a6b9d7e01";
const S = "0b7f2a94-6c1d-4f38-a5e2-93d4c8b1e602";

it("SHS-1 a conversation's address keeps its shop and filter, and never the questions", () => {
  expect(sellerMessagesSearch({ c: ` ${C.toUpperCase()} `, shop: S, who: "mine" })).toEqual({
    c: C,
    shop: S,
    who: "mine",
  });
  expect(sellerMessagesSearch({ c: C, view: "questions" })).toEqual({ c: C });
});

it("SHS-2 the questions' address names nothing else", () => {
  expect(sellerMessagesSearch({ view: "questions", shop: S, who: "nobody" })).toEqual({
    view: "questions",
  });
});

it("SHS-3 a value of another shape is dropped", () => {
  for (const bad of ["", "1", `${S}x`, 7, null, undefined])
    expect(sellerMessagesSearch({ c: bad, shop: bad })).toEqual({});
  for (const who of ["all", "", 1, undefined]) expect(sellerMessagesSearch({ who })).toEqual({});
  expect(sellerMessagesSearch({ view: "messages" })).toEqual({});
});
