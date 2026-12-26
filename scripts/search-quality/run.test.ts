import { readFileSync } from "node:fs";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

import { judge, readFiles, report, type Ad, type Answer, type Search } from "./judge";
import { answersOf, sqlOf } from "./run";

/** DEC-918 (cursor-s5-b contract 5) — SQT-1 to SQT-5: the search's quality judge, and the frozen files. */

const file = (name: string) => readFileSync(join(import.meta.dirname, name), "utf8");
const ad = (id: string): Ad => ({
  id,
  category: "tools",
  title: `it's ${id}`,
  description: "",
  answers: {},
  price: { amount: 1, currency: "ETB" },
  level: "regular",
  status: "active",
});
const find = (id: string, group: string, expected: string): Search => ({
  id,
  group,
  kind: "find",
  q: "saw",
  expect: [expected],
});
const jsonl = (rows: unknown[]) => rows.map((row) => JSON.stringify(row)).join("\n");
const answer = (...ads: string[]): Answer => ({ ads, usedQuery: "saw", relaxed: false });

describe("the search's quality judge (DEC-918)", () => {
  it("SQT-1 the frozen files are the ones the operator read: 615 ads and 200 searches in their groups", () => {
    const { ads, searches } = readFiles(file("corpus.jsonl"), file("set.jsonl"));
    const count = (group: string, kind: string) =>
      searches.filter((search) => search.group === group && search.kind === kind).length;
    expect([ads.length, searches.length]).toEqual([615, 200]);
    expect(
      ["en", "am", "am-latin", "mixed"].map((group) =>
        ["find", "none", "hidden"].map((kind) => count(group, kind)),
      ),
    ).toEqual([
      [38, 6, 6],
      [38, 6, 6],
      [22, 4, 4],
      [12, 4, 4],
    ]);
  });

  it("SQT-2 a line that names no ad, names one twice, or says too little is refused", () => {
    const ads = jsonl([ad("a")]);
    expect(() => readFiles(jsonl([ad("a"), ad("a")]), "")).toThrow("written twice");
    expect(() => readFiles(ads, jsonl([find("q", "en", "z")]))).toThrow("names no ad z");
    expect(() => readFiles(ads, jsonl([{ ...find("q", "en", "a"), expect: [] }]))).toThrow(
      "do not say so",
    );
    expect(() => readFiles(ads, jsonl([{ ...find("q", "en", "a"), q: " " }]))).toThrow(
      "searches for nothing",
    );
  });

  it("SQT-3 a group below its mark, a hidden ad shown and a missing answer each fail; a probe never does", () => {
    const launch = ["en", "am", "am-latin", "mixed"].map((group) => find(group, group, "a"));
    const probe = find("probe", "probe-om", "a");
    const hidden: Search = { ...find("h", "en", "a"), kind: "hidden", expect: [], forbid: ["b"] };
    const all = [...launch, probe, hidden];
    const good = new Map(all.map((search) => [search.id, answer("a")]));
    expect(judge(all, new Map([...good, ["probe", answer()]])).failures).toEqual([]);
    const low = judge(all, new Map([...good, ["mixed", answer("b")]]));
    expect(low.failures).toEqual(["overall: 3 of 4, mark 0.95", "mixed: 0 of 1, mark 0.9"]);
    expect(report(low)).toContain(
      'search-quality: missed mixed mixed find "saw" () read as "saw": b',
    );
    expect(judge(all, new Map([...good, ["h", answer("b")]])).failures).toEqual([
      "a hidden ad was shown: h",
    ]);
    expect(() => judge(all, new Map())).toThrow("has no answer");
  });

  it("SQT-4 of twenty empty searches one may answer an ad, two may not", () => {
    const launch = ["en", "am", "am-latin", "mixed"].map((group) => find(group, group, "a"));
    const none = Array.from(
      { length: 20 },
      (_, at): Search => ({ ...find(`n${at}`, "en", "a"), kind: "none", expect: [] }),
    );
    const with_ = (shown: number) =>
      new Map([
        ...launch.map((search) => [search.id, answer("a")] as const),
        ...none.map((search, at) => [search.id, at < shown ? answer("a") : answer()] as const),
      ]);
    expect(judge([...launch, ...none], with_(1)).failures).toEqual([]);
    expect(judge([...launch, ...none], with_(2)).failures).toEqual([
      "empty: 18 of 20, mark 19 of 20",
    ]);
  });

  it("SQT-5 the script is one transaction rolled back, quotes what it writes, and its answers come back by the test's ids", () => {
    const sql = sqlOf([ad("a")], [find("q", "en", "a")], {
      categories: [{ path: "tools", en: "Tools", am: "", om: null, posts: true, properties: [] }],
      properties: {},
    });
    expect(sql).toContain("'it''s a'");
    expect(sql.match(/^(BEGIN|COMMIT|ROLLBACK);$/gm)).toEqual(["BEGIN;", "ROLLBACK;"]);
    const uuid = /INSERT INTO public\.listings .* VALUES \('([0-9a-f-]{36})'/.exec(sql)?.[1] ?? "";
    const line = (id: string) =>
      `q\t${JSON.stringify({ cards: [{ id }], usedQuery: "saw", relaxed: false })}`;
    expect(answersOf(line(uuid), [ad("a")]).get("q")?.ads).toEqual(["a"]);
    expect(answersOf(line("stranger"), [ad("a")]).get("q")?.ads).toEqual(["stranger"]);
  });
});
