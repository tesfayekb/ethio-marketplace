import { beforeEach, expect, it } from "vitest";

import { clearDraft, draftOf, draftOwner, hasDraft, keepDraft } from "./contact-draft";

const EMPTY = { subject: "", words: "", email: "", place: "" };

beforeEach(clearDraft);

it("HDR-1 what a person typed waits in the page's memory, part by part, and is emptied after Send; reading it writes nothing (lovable-lx8) uf:S30.1", () => {
  expect(draftOf("u1")).toEqual(EMPTY);
  expect(hasDraft("u1")).toBe(false);
  keepDraft("u1", { subject: "Scratch subject" });
  keepDraft("u1", { words: "Scratch message" });
  expect(draftOf("u1")).toEqual({ ...EMPTY, subject: "Scratch subject", words: "Scratch message" });
  expect(hasDraft("u1")).toBe(true);
  // A box emptied again is an empty part, and a draft of empty parts is none.
  keepDraft("u1", { subject: "", words: "" });
  expect(hasDraft("u1")).toBe(false);
  keepDraft("u1", { email: "scratch@example.test" });
  clearDraft();
  expect(draftOf("u1")).toEqual(EMPTY);
});

it("HDR-2 a draft belongs to the one who typed it: another account, a visitor after sign-out and a person after sign-in read nothing of it, and it is emptied when the reader changes uf:S30.1", () => {
  keepDraft("u1", { words: "Typed by the first person" });
  expect(draftOf("u2")).toEqual(EMPTY);
  expect(draftOf(null)).toEqual(EMPTY);
  expect(hasDraft(null)).toBe(false);
  // The same person is still the reader: the words stay.
  draftOwner("u1");
  expect(draftOf("u1").words).toBe("Typed by the first person");
  // Signed out: the words go, and the first person coming back finds none.
  draftOwner(null);
  expect(draftOf("u1")).toEqual(EMPTY);
  // A visitor's words do not follow them into an account, nor another's key press keep them.
  keepDraft(null, { words: "Typed signed out", email: "scratch@example.test" });
  keepDraft("u2", { subject: "Another person" });
  expect(draftOf(null)).toEqual(EMPTY);
  expect(draftOf("u2")).toEqual({ ...EMPTY, subject: "Another person" });
});
