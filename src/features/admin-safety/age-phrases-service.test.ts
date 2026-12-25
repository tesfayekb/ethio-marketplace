import { PROVIDER_ERRORS } from "@/test/provider-errors";
import { beforeEach, expect, it, vi } from "vitest";
import { ReaderError } from "@/lib/reader-failure";
const call = vi.hoisted(() => vi.fn());
vi.mock("@/lib/supabase-door", () => ({ rpc: call }));
import { agePhrasesOf, fetchAgePhrases, setAgePhrase } from "./safety-service";
beforeEach(() => call.mockReset());
it("AGP-S1 direct-array phrase reader preserves null market, unknown kind and disabled state", () => {
  expect(
    agePhrasesOf([
      { id: "a", language: "future", kind: "later", form: "words", country: null, on: false },
    ]),
  ).toEqual([
    { id: "a", language: "future", kind: "later", form: "words", country: null, on: false },
  ]);
  for (const bad of [
    null,
    {},
    [{ id: "a", language: "en", kind: "age", form: "words", country: 7, on: true }],
  ])
    expect(() => agePhrasesOf(bad)).toThrow(ReaderError);
});
it("AGP-S2 transport failure, returned refusal and malformed success are typed", async () => {
  call.mockResolvedValue({ data: null, error: PROVIDER_ERRORS.TypeError });
  await expect(fetchAgePhrases()).rejects.toBeInstanceOf(ReaderError);
  const input = {
    id: null,
    language: "en",
    kind: "age",
    form: "I am {n} years old",
    country: null,
    on: true,
  };
  for (const data of [
    { ok: false, message: "badValue:form", code: "P0D01" },
    { ok: true, id: 7 },
  ]) {
    call.mockResolvedValue({ data, error: null });
    await expect(setAgePhrase(input)).rejects.toBeInstanceOf(ReaderError);
  }
  call.mockResolvedValue({ data: { ok: true, id: "a" }, error: null });
  expect(await setAgePhrase(input)).toBe("a");
});
