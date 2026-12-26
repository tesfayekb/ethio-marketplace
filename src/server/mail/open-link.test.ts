import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

import { noticeLine } from "@/features/notices/notice-words";
import { NOTICE_EVENTS } from "@/lib/notice-events";

import { openHref, openPath, stringFacts } from "./open-link";

/**
 * Stage 3 a2 (ruling 1, premise 6) — A MAIL OPENS WHERE THE NOTICE ROW LEADS. The job imports the
 * notice rows' own builder; this test holds that for every event of scripts/notices/events.txt the
 * mail's address is the builder's, so the two cannot drift.
 */
const LISTING = "00000000-0000-4000-8000-0000000000c1";
const FACTS: Record<string, Record<string, string>> = {
  "appeal.result": { listing: LISTING, state: "upheld" },
  "listing.held": { listing: LISTING },
  "listing.needs_edits": { listing: LISTING },
  "listing.person_decision": { listing: LISTING, decision: "approved" },
  "listing.refused": { listing: LISTING },
  "staff.item_failed": { item: "x" },
  "staff.setting_changed": { action: "screening.stop" },
  "staff.severe_hold": { item: "x" },
};

function listedEvents(): Array<{ event: string; audience: "member" | "staff" }> {
  return readFileSync("scripts/notices/events.txt", "utf8")
    .split("\n")
    .filter((line) => line.trim() !== "" && !line.startsWith("#"))
    .map((line) => line.split("|").map((cell) => cell.trim()))
    .map(([event = "", audience = ""]) => ({
      event,
      audience: audience === "staff" ? "staff" : "member",
    }));
}

describe("where a mail opens (Stage 3 a2)", () => {
  it("MSD-8a for every event of the events list the mail's address is the notice builder's", () => {
    const events = listedEvents();
    expect(events.map((row) => row.event).sort()).toEqual([...NOTICE_EVENTS].sort());
    for (const { event, audience } of events) {
      const facts = FACTS[event] ?? {};
      const link = noticeLine({ event, facts }).link;
      const expected =
        link === undefined
          ? null
          : "params" in link
            ? `/my-listings/${link.params.listingId}`
            : link.to;
      const path = openPath(event, facts, audience);
      if (expected !== null) expect(path, event).toBe(expected);
      expect(path.startsWith("/"), event).toBe(true);
      expect(openHref("https://site.example", event, facts, audience), event).toBe(
        `https://site.example${path}`,
      );
    }
  });

  it("MSD-8b the ad notices lead to the ad's page and a staff item to the exceptions page", () => {
    expect(openPath("listing.held", { listing: LISTING }, "member")).toBe(
      `/my-listings/${LISTING}`,
    );
    expect(openPath("staff.item_failed", {}, "staff")).toBe("/admin/safety/exceptions");
  });

  it("MSD-8c an event whose facts name no page opens the panel's notifications page", () => {
    expect(openPath("listing.held", {}, "member")).toBe("/my-listings/notifications");
    expect(openPath("listing.held", { listing: "not-a-uuid" }, "member")).toBe(
      "/my-listings/notifications",
    );
    expect(openPath("staff.setting_changed", { action: "unknown" }, "staff")).toBe("/admin/safety");
    expect(openPath("something.else", {}, "member")).toBe("/my-listings/notifications");
  });

  it("MSD-8d an origin that is not a web origin gives no address, and a fact is a string or nothing", () => {
    expect(openHref("javascript:x", "listing.held", {}, "member")).toBeNull();
    expect(openHref("", "listing.held", {}, "member")).toBeNull();
    expect(stringFacts({ a: "x", b: 5, c: null, d: { e: "f" }, g: ["h"] })).toEqual({ a: "x" });
  });

  it("MSD-8e a notice with no link leads to its place, with the place's own search", () => {
    const id = "00000000-0000-4000-8000-0000000000c2";
    for (const [event, facts, path] of [
      ["messages.received_buying", { conversation: id }, `/account/messages?c=${id}`],
      ["messages.received_shop", { shop: id }, `/my-listings/messages?shop=${id}`],
      ["cases.answered", { case: id }, `/account/requests?r=${id}`],
      ["cases.answered", {}, "/account/requests"],
      ["questions.to_answer", {}, "/my-listings/messages?view=questions"],
      ["questions.published", { listing: "abcdefgh23" }, "/l/abcdefgh23"],
      ["standing.paused", {}, "/account"],
      ["shop.strike", {}, "/my-listings/shop"],
    ] as const) {
      expect(openPath(event, facts, "member"), event).toBe(path);
    }
  });
});
