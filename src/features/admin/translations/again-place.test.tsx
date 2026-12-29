import { afterEach, describe, expect, it } from "vitest";

import { TABLE_VIEW_PREFIX } from "@/components/shell/table-view-store";

import { AGAIN_PREFIX, forgetRun, keepRun, readKeptRun } from "./again-place";

/** Lane LRT, item 2 — where an unfinished "translate again" run stands, kept in this browser. */
afterEach(() => localStorage.clear());

describe("the kept place (lane LRT, item 2)", () => {
  const entity = { etype: "category" as const, elabel: "Coffee", eid: "1", efield: "name" };

  it("AGN-10 a place is read back per account, scope and language, and forgotten", () => {
    keepRun("u1", "ui", "sw", { after: "post.price", asked: 100, total: 300, person: true });
    keepRun("u1", "entity", "sw", { after: entity, asked: 200, total: 300, person: false });
    expect(readKeptRun("u1", "ui", "sw")).toEqual({
      after: "post.price",
      asked: 100,
      total: 300,
      person: true,
    });
    expect(readKeptRun("u1", "entity", "sw")?.after).toEqual(entity);
    expect(readKeptRun("u2", "ui", "sw")).toBeNull();
    expect(readKeptRun("u1", "ui", "ti")).toBeNull();
    forgetRun("u1", "ui", "sw");
    expect(readKeptRun("u1", "ui", "sw")).toBeNull();
    expect(AGAIN_PREFIX.startsWith(TABLE_VIEW_PREFIX)).toBe(false);
  });

  it("AGN-11 an entry of another shape is no run", () => {
    const good = { v: 1, after: "k", asked: 1, total: 2, person: false };
    const bad: unknown[] = [
      { ...good, v: 2 },
      { ...good, after: "" },
      { ...good, after: entity },
      { ...good, asked: 2 },
      { ...good, asked: 0 },
      { ...good, person: "yes" },
      { ...good, after: "k".repeat(401) },
      null,
      [],
    ];
    const slot = `${AGAIN_PREFIX}u1:ui:sw`;
    for (const entry of bad) {
      localStorage.setItem(slot, JSON.stringify(entry));
      expect(readKeptRun("u1", "ui", "sw"), JSON.stringify(entry).slice(0, 80)).toBeNull();
    }
    localStorage.setItem(slot, "{");
    expect(readKeptRun("u1", "ui", "sw")).toBeNull();
    localStorage.setItem(slot, JSON.stringify(good));
    expect(readKeptRun("u1", "ui", "sw")).not.toBeNull();
  });
});
