import { describe, expect, it, vi } from "vitest";
import { i18nStandIn } from "@/test/i18n-stand-in";

const rpc = vi.hoisted(() => vi.fn());
const startScreening = vi.hoisted(() => vi.fn());
vi.mock("./screen-start", () => ({ startScreening }));
vi.mock("@/integrations/supabase/client", () => ({ supabase: { rpc } }));
vi.mock("@/lib/supabase-door", () => ({ rpc }));

import { en } from "@/i18n/locales/en";

import {
  legalReasonOf,
  runAction,
  ACTION_KEY,
  actionKey,
  ASKS_FIRST,
  BULK_ACTIONS,
  BULK_BODY_KEY,
  bulkLabelKey,
  bulkTargets,
  confirmKeys,
  DELETED_KEY,
  primaryAction,
  rowActionsFor,
  soldWordsOf,
  doneKey,
  SELL_KEY,
  SOLD_DONE_KEY,
  actionErrorKey,
  actionsFor,
  DONE_KEY,
  parseHistory,
  parseListingCounts,
  parseMyListing,
  sellerLines,
  STATUS_WORD,
  EDITABLE_STATUSES,
  promotable,
  type MyListing,
} from "./my-listing";
import { REASON_WORD, REMOVAL_REASON, SOLD_ON, stateLine } from "./state-line";
import {
  actionErrorRead,
  actionOutcomeText,
  readHistory,
  readListingCounts,
  readMyListing,
} from "./my-listing";
import { ReaderError, readerFailure } from "@/lib/reader-failure";

/** Bundle 16 turn 3 — one ad's answer, its history and its actions. */
const row = {
  id: "00000000-0000-4000-8000-000000000001",
  publicId: null as string | null,
  status: "active",
  title: "Corolla 2015",
  categoryId: "00000000-0000-4000-8000-0000000000c1",
  coverPhotoId: null,
  photosSoon: false,
  priceMode: "fixed",
  priceAmount: 1500000,
  priceCurrency: "ETB",
  pricePeriod: "once",
  priceBp: null,
  priceNegotiable: false,
  priceUnit: null,
  priceUnitText: null,
  priceWas: null,
  reserved: false,
  publishedFirstAt: "2026-10-01T08:00:00+00:00",
  publishedAt: "2026-10-01T08:00:00+00:00",
  renewedAt: null,
  expiresAt: "2026-10-31T08:00:00+00:00",
  daysLeft: 17,
  daysKept: null,
  soldAt: null,
  soldWord: "sold" as const,
  createdAt: "2026-09-30T08:00:00+00:00",
  updatedAt: "2026-10-14T08:00:00+00:00",
  staffReason: null,
  level: "regular",
  levelUntil: null,
  levelSource: null,
  reach: null,
  reachUntil: null,
};
const answer = {
  listing: row,
  group: "live",
  resumeStatus: null,
  countryCode: "ET",
  renewAllowed: true,
  renewDays: 30,
};

const ad = (listing: Partial<typeof row>, extra: Partial<MyListing> = {}): MyListing => ({
  ...(parseMyListing(answer) as MyListing),
  listing: { ...row, ...listing },
  ...extra,
});

describe("my_listing answer", () => {
  it("ML-U5 a well-formed answer is read field for field; a broken one is refused whole", () => {
    expect(parseMyListing(answer)).toEqual(answer);
    expect(parseMyListing({ ...answer, group: "paused" })).toBeNull();
    expect(parseMyListing({ ...answer, resumeStatus: "screening" })).toBeNull();
    expect(parseMyListing({ ...answer, renewDays: 0 })).toBeNull();
    expect(parseMyListing({ ...answer, renewAllowed: "yes" })).toBeNull();
    expect(parseMyListing({ ...answer, listing: { ...row, reserved: "no" } })).toBeNull();
    expect(parseMyListing(null)).toBeNull();
  });

  it("ML-U21 a row without publicId parses with null, a row with one keeps it", () => {
    const { publicId: _absent, ...bare } = row;
    expect(parseMyListing({ ...answer, listing: bare })?.listing.publicId).toBeNull();
    expect(
      parseMyListing({ ...answer, listing: { ...row, publicId: "abcdefghjk" } })?.listing.publicId,
    ).toBe("abcdefghjk");
    expect(parseMyListing({ ...answer, listing: { ...row, publicId: 7 } })).toBeNull();
  });

  it("ML-U6 each status offers its actions, in the page's order; every ad but a removed one can be deleted, last", () => {
    expect(actionsFor(ad({}))).toEqual(["reserve", "sell", "close", "delete"]);
    expect(actionsFor(ad({ status: "reduced", reserved: true }))).toEqual([
      "unreserve",
      "sell",
      "close",
      "delete",
    ]);
    expect(actionsFor(ad({ status: "closed" }, { resumeStatus: "active" }))).toEqual([
      "reopen",
      "sell",
      "delete",
    ]);
    expect(actionsFor(ad({ status: "expired" }))).toEqual(["renew", "delete"]);
    expect(actionsFor(ad({ status: "expired" }, { renewAllowed: false }))).toEqual(["delete"]);
    for (const status of ["draft", "screening", "held", "rejected", "sold"]) {
      expect(actionsFor(ad({ status }))).toEqual(["delete"]);
    }
    expect(actionsFor(ad({ status: "removed" }))).toEqual([]);
    expect([...ASKS_FIRST].sort()).toEqual(["delete", "sell"]);
  });

  it("ML-U7 a door's refusal is said in words, and every word exists", () => {
    // F1-5a — the shell's codes (`code[:detail]`), each with the words the screen drew for its sentence.
    const words: [string, string][] = [
      ["rateLimited", "myListings.error.rateLimited"],
      ["accountDeactivated", "myListings.error.deactivated"],
      ["nothingChanged", "myListings.editBox.nothing"],
      ["inReview", "myListings.ad.waiting"],
      ["residencyUnknown", "post.refusal.residencyUnknown"],
      ["noFreeSlot", "post.refusal.noFreeSlot"],
      ["renewOff", "myListings.renewOff"],
      ["severeRemove", "myListings.error.severe"],
      ["notYourListing", "myListings.error.notYours"],
      ["listingNotFound", "myListings.error.notYours"],
      ["illegalTransition:sold-closed", "myListings.error.changed"],
      ["notLive", "myListings.error.changed"],
      ["ownerOnly:closed-active", "myListings.error.changed"],
      ["renewNeedsExpired", "myListings.error.changed"],
      ["notPaused", "myListings.error.changed"],
      ["notCopied:draft", "myListings.refusal.notCopiedDraft"],
      ["notEditable:category_id", "myListings.refusal.notEditable"],
      ["draftNotEdited", "myListings.refusal.draftNotEdited"],
      ["renewFirst", "myListings.refusal.renewFirst"],
      ["listingNotEditable:sold", "myListings.refusal.notEditable"],
    ];
    for (const [code, key] of words) expect(actionErrorKey(code), code).toBe(key);
    // A code no screen reads (no words yet), a sentence and an unknown message draw the generic line.
    for (const message of [
      "noSuchCode",
      "ownerDeleted",
      "reviewerOnly:screening-active",
      "something else",
      "account is deactivated",
      "not your listing",
      "toString",
    ])
      expect(actionErrorKey(message), message).toBe("myListings.error.failed");
    const keys = [
      ...Object.values(ACTION_KEY).filter(
        (key): key is Exclude<typeof key, typeof ACTION_KEY.renew> => key !== ACTION_KEY.renew,
      ),
      ...Object.values(DONE_KEY),
      ...Object.values(SELL_KEY),
      ...Object.values(SOLD_DONE_KEY),
      ...Object.values(SOLD_ON),
      ...(["sold", "rented", "filled"] as const).flatMap((word) =>
        Object.values(confirmKeys("sell", word)),
      ),
      ...Object.values(confirmKeys("delete", "sold")),
      "myListings.error.severe" as const,
      ...Object.values(STATUS_WORD),
      ...Object.values(REASON_WORD),
    ];
    for (const key of keys) expect(en[key], key).toBeTruthy();
    for (const [reason, key] of Object.entries(REMOVAL_REASON))
      expect(REASON_WORD[reason]).toBe(key);
  });

  it("ML-U8 the history is read line for line; a broken line refuses it whole", () => {
    const line = {
      at: "2026-10-14T08:00:00+00:00",
      kind: "state",
      by: "you",
      from: null,
      to: null,
      reserved: true,
      fields: ["reserved"],
      reason: null,
      note: null,
    };
    expect(parseHistory([line])).toEqual([line]);
    expect(parseHistory([])).toEqual([]);
    expect(parseHistory([{ ...line, by: "Abebe" }])).toBeNull();
    expect(parseHistory([{ ...line, reserved: "true" }])).toBeNull();
    expect(parseHistory([{ ...line, fields: [1] }])).toBeNull();
    expect(parseHistory({})).toBeNull();
  });

  it("ML-U9 a change of reach (active and reduced) or of review queue (screening and held) is not the seller's line", () => {
    const base = {
      at: "2026-10-14T08:00:00+00:00",
      kind: "state",
      by: "staff" as const,
      reserved: null,
      fields: [] as string[],
      reason: null,
      note: null,
    };
    const reach = { ...base, from: "active", to: "reduced" };
    const queue = { ...base, from: "screening", to: "held" };
    const closed = { ...base, by: "you" as const, from: "active", to: "closed" };
    const approved = { ...base, from: "held", to: "active" };
    expect(sellerLines([reach, queue, closed, approved])).toEqual([closed, approved]);
  });

  it("ML-U10 a sold ad's word follows its category: Mark as sold, rented or filled, its confirm and its done line", () => {
    expect(actionKey("sell", "sold")).toBe("myListings.action.sell");
    expect(actionKey("sell", "rented")).toBe("myListings.action.rent");
    expect(actionKey("sell", "filled")).toBe("myListings.action.fill");
    expect(actionKey("close", "rented")).toBe("myListings.action.close");
    expect(doneKey("sell", "filled")).toBe("myListings.done.fill");
    expect(doneKey("reserve", "filled")).toBe("myListings.done.reserve");
    expect(confirmKeys("sell", "rented")).toEqual({
      title: "myListings.confirm.rentTitle",
      body: "myListings.confirm.rentBody",
      yes: "myListings.action.rent",
    });
    expect(confirmKeys("delete", "filled")).toEqual({
      title: "myListings.confirm.deleteTitle",
      body: "myListings.confirm.deleteBody",
      yes: "myListings.action.delete",
    });
    expect(
      parseMyListing({ ...answer, listing: { ...row, soldWord: "filled" } })?.listing.soldWord,
    ).toBe("filled");
    expect(parseMyListing({ ...answer, listing: { ...row, soldWord: "gone" } })).toBeNull();
  });
});

describe("the list's actions (bundle 16 turn R1, D181, D182)", () => {
  it("STS-5 only an ok renewal sent to screening starts; a renewal live at once, refusals, errors, malformed answers and other actions do not", async () => {
    const listing = ad({}, { resumeStatus: "active" });
    startScreening.mockClear();
    rpc.mockResolvedValueOnce({ data: { ok: true, status: "screening" }, error: null });
    expect(await runAction(listing, "renew")).toEqual({ ok: true });
    expect(startScreening).toHaveBeenCalledExactlyOnceWith(row.id);
    startScreening.mockClear();
    rpc.mockResolvedValueOnce({ data: { ok: true, status: "active" }, error: null });
    expect(await runAction(listing, "renew")).toEqual({ ok: true });
    expect(startScreening).not.toHaveBeenCalled();
    for (const action of [
      "renew",
      "reserve",
      "unreserve",
      "sell",
      "close",
      "reopen",
      "resume",
      "delete",
    ] as const) {
      startScreening.mockClear();
      rpc.mockResolvedValueOnce({ data: { ok: true, status: "screening" }, error: null });
      expect(await runAction(listing, action)).toEqual({ ok: true });
      if (action === "renew") expect(startScreening).toHaveBeenCalledExactlyOnceWith(row.id);
      else expect(startScreening).not.toHaveBeenCalled();
    }
    for (const result of [
      { data: { ok: false, refusals: [{ reason: "renewOff" }] }, error: null },
      { data: null, error: { message: "rateLimited" } },
      { data: null, error: null },
      { data: { ok: "yes" }, error: null },
    ]) {
      startScreening.mockClear();
      rpc.mockResolvedValueOnce(result);
      await runAction(listing, "renew");
      expect(startScreening).not.toHaveBeenCalled();
    }
  });
  const STATUSES = [
    "active",
    "reduced",
    "closed",
    "expired",
    "draft",
    "screening",
    "held",
    "rejected",
    "removed",
    "sold",
  ];

  it("ML-U14 a row offers what its ad's page offers, for every status, with renewing on or off", () => {
    for (const status of STATUSES) {
      for (const reserved of [false, true]) {
        for (const renewAllowed of [false, true]) {
          const page = actionsFor(
            ad({ status, reserved }, { resumeStatus: "active", renewAllowed }),
          );
          expect(rowActionsFor({ ...row, status, reserved }, renewAllowed), status).toEqual(page);
        }
      }
    }
    // A closed ad's reopening status is not in the list: Reopen is offered, and the ad is read again first.
    expect(rowActionsFor({ ...row, status: "closed" }, false)).toEqual([
      "reopen",
      "sell",
      "delete",
    ]);
  });

  it("ML-U15 ticked ads: each action for the ads that offer it; Mark as sold by their one word, or all three", () => {
    expect(BULK_ACTIONS).toEqual(["sell", "close", "renew", "delete"]);
    const live = { ...row, id: "a", status: "active" };
    const rented = { ...row, id: "b", status: "active", soldWord: "rented" as const };
    const closed = { ...row, id: "c", status: "closed" };
    const expired = { ...row, id: "d", status: "expired" };
    const removed = { ...row, id: "e", status: "removed" };
    const ticked = [live, rented, closed, expired, removed];
    const ids = (rows: { id: string }[]) => rows.map((entry) => entry.id);
    expect(ids(bulkTargets(ticked, "sell", true))).toEqual(["a", "b", "c"]);
    expect(ids(bulkTargets(ticked, "close", true))).toEqual(["a", "b"]);
    expect(ids(bulkTargets(ticked, "renew", true))).toEqual(["d"]);
    expect(ids(bulkTargets(ticked, "renew", false))).toEqual([]);
    expect(ids(bulkTargets(ticked, "delete", true))).toEqual(["a", "b", "c", "d"]);
    expect(soldWordsOf([rented, live])).toEqual(["sold", "rented"]);
    expect(bulkLabelKey("sell", ["rented"])).toBe("myListings.action.rent");
    expect(bulkLabelKey("sell", ["sold", "rented"])).toBe("myListings.bulk.sellMixed");
    expect(bulkLabelKey("close", ["sold"])).toBe("myListings.action.close");
    expect(bulkLabelKey("delete", [])).toBe("myListings.action.delete");
    const keys = [
      ...Object.values(BULK_BODY_KEY).filter(
        (key): key is Exclude<typeof key, typeof BULK_BODY_KEY.renew> =>
          key !== BULK_BODY_KEY.renew,
      ),
      DELETED_KEY,
      "myListings.bulk.sellMixed" as const,
      "myListings.bulk.done" as const,
      "myListings.bulk.refused" as const,
    ];
    for (const key of keys) expect(en[key], key).toBeTruthy();
    // L11c — the messages with forms: both forms of each, in English.
    for (const stem of [BULK_BODY_KEY.renew, "myListings.bulk.title"] as const)
      for (const form of [`${stem}.one`, `${stem}.other`] as const)
        expect(en[form], form).toBeTruthy();
  });

  it("ML-U16 the ad page's main next step is filled: Reopen, then Renew, then Mark as sold", () => {
    expect(primaryAction(["reserve", "sell", "close", "delete"])).toBe("sell");
    expect(primaryAction(["reopen", "sell", "delete"])).toBe("reopen");
    expect(primaryAction(["renew", "delete"])).toBe("renew");
    expect(primaryAction(["delete"])).toBeNull();
    expect(primaryAction([])).toBeNull();
  });
});

it("ML-U22 listing_counts parses four non-negative integers; a missing or negative one is refused", () => {
  const counts = { views: 3, shares: 0, contacts: 1, saves: 2 };
  expect(parseListingCounts({ ...counts, shares_by_channel: { telegram: 2 } })).toEqual(counts);
  for (const value of [
    { ...counts, views: -1 },
    { ...counts, views: "3" },
    {},
    { ...counts, contacts: 0.5 },
    { ...counts, shares: Infinity },
    { ...counts, contacts: undefined },
    { ...counts, saves: undefined },
    { ...counts, saves: -1 },
  ])
    expect(parseListingCounts(value)).toBeNull();
});

it("ML-U24 the free-slot law's refusal (resume, renew, reopen, the edit into review) is said in the wizard's words", () => {
  expect(actionErrorKey("noFreeSlot")).toBe("post.refusal.noFreeSlot");
});

it("ML-U25 a paused ad offers Resume first, Mark as sold and Delete, and is edited; its line is the pause with its kept days", () => {
  const base = ad({ status: "paused" }, { group: "attention", resumeStatus: "active" });
  const paused = { ...base, listing: { ...base.listing, daysKept: 10 } };
  expect(actionsFor(paused)).toEqual(["resume", "sell", "delete"]);
  expect(primaryAction(actionsFor(paused))).toBe("resume");
  expect(rowActionsFor(paused.listing, true)).toEqual(["resume", "sell", "delete"]);
  expect(EDITABLE_STATUSES.has("paused")).toBe(true);
  expect(ACTION_KEY.resume).toBe("myListings.ad.resume");
  expect(STATUS_WORD["paused"]).toBe("myListings.paused");
  const words = i18nStandIn(en);
  expect(stateLine(paused.listing, words, () => "")).toBe(
    `${en["myListings.paused"]} · Days kept: 10`,
  );
  expect(stateLine({ ...paused.listing, daysKept: null }, words, () => "")).toBe(
    en["myListings.paused"],
  );
  expect(actionErrorKey("notPaused")).toBe("myListings.error.changed");
  expect(actionErrorKey("listingNotFound")).toBe("myListings.error.notYours");
  // Cursor bundle C2a — a renewal while staff paused posting reads the paused words, detail and all.
  expect(actionErrorKey("paused:posting")).toBe("post.refusal.postingPaused");
});

it("ML-U26 a live ad whose level has an end says when it ends, through the date it is given", () => {
  const words = i18nStandIn(en);
  const day = (iso: string | null) => (iso === null ? "" : `day(${iso})`);
  const live = {
    ...ad({ status: "active", daysLeft: 5 }).listing,
    levelUntil: "2026-12-01T00:00:00Z",
  };
  expect(stateLine(live, words, day)).toBe("Days left: 5 · Level ends day(2026-12-01T00:00:00Z)");
  expect(stateLine({ ...live, levelUntil: null }, words, day)).toBe("Days left: 5");
});

it("ML-U31 a rejected or a removed ad says the staff's reason in its line; no reason, or a word the list does not hold, says the plain state", () => {
  const words = i18nStandIn(en);
  const line = (status: "rejected" | "removed", staffReason: string | null) =>
    stateLine({ ...ad({ status }).listing, staffReason }, words, () => "");
  const photo = en["admin.listings.reason.photo"];
  expect(line("rejected", "photo")).toBe(
    en["myListings.notApprovedBecause"].replace("{reason}", photo),
  );
  expect(line("removed", "photo")).toBe(en["myListings.removedBecause"].replace("{reason}", photo));
  expect(line("rejected", null)).toBe(en["myListings.notApproved"]);
  expect(line("removed", null)).toBe(en["myListings.removed"]);
  expect(line("rejected", "constructor")).toBe(en["myListings.notApproved"]);
});

it("ML-U28 Promote is offered on a live or paused ad only, one rule for the row menu and the page (P-2 (b) E9)", () => {
  const offered = ["active", "reduced", "paused"];
  for (const status of [
    ...offered,
    "closed",
    "expired",
    "draft",
    "screening",
    "held",
    "rejected",
    "removed",
    "sold",
  ])
    expect(promotable(status), status).toBe(offered.includes(status));
});

describe("the seller doors' legal reason (INC-1189)", () => {
  it("RRD-6 the reason is the code before the first colon; another word is none", () => {
    expect(legalReasonOf(" acceptanceRequired:v1 ")).toBe("acceptanceRequired");
    expect(legalReasonOf("certificationRequired")).toBe("certificationRequired");
    expect(legalReasonOf("acceptanceRequiredSoon")).toBeUndefined();
  });
});

describe("L22b RTW-13", () => {
  it("RTW-13 my listings: a reset still to come says when; no instant keeps the plain words", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-11-21T04:00:00Z"));
    try {
      const words = (key: string) => (key.endsWith("When") ? "{when}" : "plain");
      const read = actionErrorRead("rateLimited:2026-11-21T05:00:00Z");
      expect(read.key).toBe("myListings.error.rateLimited");
      expect(actionOutcomeText({ key: read.key, read }, words, "en")).toBe("in 1 hour");
      const plain = actionErrorRead("rateLimited");
      expect(actionOutcomeText({ key: plain.key, read: plain }, words, "en")).toBe("plain");
      expect(actionOutcomeText({ key: "myListings.error.rateLimited" }, words, "en")).toBe("plain");
    } finally {
      vi.useRealTimers();
    }
  });
});

describe("the seller's reads fail as one typed failure (DEC-429)", () => {
  it("MYL-R1 a failed my_listing, listing_history or listing_counts throws a ReaderError classed by the door's mark; notYourListing is still notYours", async () => {
    const reads = [
      () => readMyListing("l1"),
      () => readHistory("l1"),
      () => readListingCounts("l1"),
    ];
    for (const read of reads) {
      for (const [error, failureClass] of [
        [{ message: "permissionDenied", code: "P0D01", status: 403 }, "refused"],
        [{ message: "notSignedIn", code: "P0D01", status: 401 }, "auth"],
        [{ message: "Unavailable", status: 503 }, "server"],
      ] as const) {
        rpc.mockResolvedValueOnce({ data: null, error });
        const thrown = await read().catch((caught: unknown) => caught);
        expect(thrown).toBeInstanceOf(ReaderError);
        expect(readerFailure(thrown), error.message).toMatchObject({
          class: failureClass,
          message: error.message,
        });
      }
    }
    rpc.mockResolvedValueOnce({ data: null, error: { message: "notYourListing", code: "P0D01" } });
    expect(await readMyListing("l1")).toBe("notYours");
  });
});

it("HPF-2 renewal, resume and reopening preserve a held posting's end, in either answer shape", async () => {
  const until = new Date(Date.now() + 3_600_000 + 30_000).toISOString();
  for (const action of ["renew", "resume", "reopen"] as const) {
    for (const returned of [false, true]) {
      rpc.mockResolvedValueOnce(
        returned
          ? {
              data: {
                ok: false,
                refusals: [{ field: "door", reason: "postingHeld", detail: until }],
              },
              error: null,
            }
          : { data: null, error: { message: `postingHeld:${until}` } },
      );
      const outcome = await runAction(ad({}, { resumeStatus: "active" }), action);
      expect(outcome.ok).toBe(false);
      if (outcome.ok) throw new Error("held posting was accepted");
      expect(outcome.key).toBe("post.refusal.postingHeld");
      expect(
        actionOutcomeText(outcome, (key) => (key.endsWith("When") ? "{when}" : key), "en"),
      ).toBe("in 1 hour");
    }
  }
  expect(actionErrorKey("anotherUnknownCode")).toBe("myListings.error.failed");
});
