import { beforeEach, describe, expect, it, vi } from "vitest";

const rpc = vi.fn();
vi.mock("@/lib/supabase-door", () => ({ rpc: (...args: unknown[]) => rpc(...args) }));
const { readPublicQuestions } = await import("./public-questions");
const { ReaderError, readerFailure } = await import("@/lib/reader-failure");

const LISTING = "ab12cd34ef";
/** A row key by key as `listing_questions` builds it (20261223230100_8e41b7d2: question, text, answer, published_at). */
const raw = (id: string, at: string) => ({
  question: id,
  text: "Does it have papers?",
  answer: "Yes, all of them.",
  published_at: at,
});
const Q1 = "00000000-0000-4000-8000-000000000001";
const Q2 = "00000000-0000-4000-8000-000000000002";

/** lovable-lx2 part 1 (DEC-672) — the one read of `listing_questions`. */
describe("readPublicQuestions", () => {
  beforeEach(() => rpc.mockReset());

  it("PQR-1 asks for the ad's first five pairs by its public id, and for the page after the last pair's time and id", async () => {
    const at = "2026-12-20T09:30:00+00:00";
    rpc.mockResolvedValueOnce({
      data: { rows: [raw(Q1, "2026-12-21T00:00:00+00:00"), raw(Q2, at)], more: true },
      error: null,
    });
    const page = await readPublicQuestions(LISTING);
    expect(rpc).toHaveBeenLastCalledWith("listing_questions", {
      p_listing: LISTING,
      p_before: null,
      p_before_id: null,
      p_limit: 5,
    });
    expect(page?.items[0]).toEqual({
      question: Q1,
      text: "Does it have papers?",
      answer: "Yes, all of them.",
      publishedAt: "2026-12-21T00:00:00+00:00",
      askerName: null,
    });
    expect(page?.next).toEqual({ before: at, beforeId: Q2 });
    rpc.mockResolvedValueOnce({ data: { rows: [], more: false }, error: null });
    await expect(readPublicQuestions(LISTING, page?.next)).resolves.toEqual({
      items: [],
      next: null,
    });
    expect(rpc).toHaveBeenLastCalledWith("listing_questions", {
      p_listing: LISTING,
      p_before: at,
      p_before_id: Q2,
      p_limit: 5,
    });
  });

  it("PQR-2 the door's null (an ad that is not live) reads as null; a row that carries asker_name gives it, a blank one none", async () => {
    rpc.mockResolvedValueOnce({ data: null, error: null });
    await expect(readPublicQuestions(LISTING)).resolves.toBeNull();
    rpc.mockResolvedValueOnce({
      data: {
        rows: [
          { ...raw(Q1, "2026-12-21T00:00:00+00:00"), asker_name: "Hana T." },
          { ...raw(Q2, "2026-12-20T00:00:00+00:00"), asker_name: "  " },
        ],
        more: false,
      },
      error: null,
    });
    const page = await readPublicQuestions(LISTING);
    expect(page?.items.map((item) => item.askerName)).toEqual(["Hana T.", null]);
  });

  it("PQR-3 a door error is a typed failure, and an answer out of shape a malformed one, never a half-read pair", async () => {
    rpc.mockResolvedValueOnce({
      data: null,
      error: { message: "badValue", code: "P0001", details: "", hint: "" },
    });
    await expect(readPublicQuestions(LISTING)).rejects.toBeInstanceOf(ReaderError);
    for (const data of [
      "none",
      [],
      { rows: "none", more: false },
      { rows: [], more: "no" },
      { rows: [{ ...raw(Q1, "2026-12-21T00:00:00+00:00"), answer: "" }], more: false },
      { rows: [{ ...raw(Q1, "2026-12-21T00:00:00+00:00"), asker_name: 7 }], more: false },
      { rows: [null], more: false },
    ]) {
      rpc.mockResolvedValueOnce({ data, error: null });
      const failure = await readPublicQuestions(LISTING).catch((error: unknown) => error);
      expect(failure).toBeInstanceOf(ReaderError);
      expect(readerFailure(failure).class).toBe("malformed");
    }
  });
});
