import { expect, it } from "vitest";
import { agePhraseProblem, AGE_KIND, SCHOOL_KIND } from "./age-phrase-form";
it("AGP-F1 an age needs exactly one number place", () => {
  expect(agePhraseProblem("I am {n} years old", AGE_KIND)).toBeNull();
  for (const value of ["I am years old", "I am {n} or {n}"])
    expect(agePhraseProblem(value, AGE_KIND)).toBe("badValue");
});
it("AGP-F2 a school year permits no number place but never two", () => {
  expect(agePhraseProblem("I am in primary school", SCHOOL_KIND)).toBeNull();
  expect(agePhraseProblem("I am in year {n}", SCHOOL_KIND)).toBeNull();
  expect(agePhraseProblem("year {n} or {n}", SCHOOL_KIND)).toBe("badValue");
});
it("AGP-F3 at least three characters besides the number place and at most 120 overall", () => {
  expect(agePhraseProblem("ab{n}", AGE_KIND)).toBe("badValue");
  expect(agePhraseProblem("abc{n}", AGE_KIND)).toBeNull();
  expect(agePhraseProblem("a".repeat(117) + "{n}", AGE_KIND)).toBeNull();
  expect(agePhraseProblem("a".repeat(118) + "{n}", AGE_KIND)).toBe("badValue");
});
