/**
 * DEC-918 (cursor-s5-b contract 5) — THE SEARCH'S QUALITY, JUDGED. The files beside this one are frozen: 615 ads
 * (corpus.jsonl), 200 searches (set.jsonl) and the part of the catalogue they use (catalogue.json). A mark or a
 * search changes only by the operator's decision, never by a ruling, and never to turn a run green.
 */
export type Ad = {
  id: string;
  category: string;
  title: string;
  description: string;
  answers: Record<string, unknown>;
  price: { amount: number; currency: string };
  level: string;
  status: string;
  translations?: Record<string, { title: string; description: string }>;
};
export type Search = {
  id: string;
  group: string;
  kind: "find" | "none" | "hidden";
  q: string;
  expect: string[];
  forbid?: string[];
  note?: string;
};
/** What one search answered: the ads of its first page, in order, by the corpus's ids. */
export type Answer = { ads: string[]; usedQuery: string; relaxed: boolean };

/** The groups a mark is set on; every other group is a probe, reported and never judged. */
export const LAUNCH_GROUPS = ["en", "am", "am-latin", "mixed"] as const;
export const MARKS = { overall: 0.95, group: 0.9, emptyOf20: 19 } as const;

const parse = <T>(text: string): T[] =>
  text
    .split("\n")
    .filter((line) => line !== "")
    .map((line) => JSON.parse(line) as T);

/** The two files read and held to each other: a line that names an unknown ad, or says too little, is refused. */
export function readFiles(corpusText: string, setText: string): { ads: Ad[]; searches: Search[] } {
  const ads = parse<Ad>(corpusText);
  const searches = parse<Search>(setText);
  const known = new Set(ads.map((ad) => ad.id));
  if (known.size !== ads.length) throw new Error("search-quality: an ad's id is written twice");
  if (new Set(searches.map((search) => search.id)).size !== searches.length) {
    throw new Error("search-quality: a search's id is written twice");
  }
  for (const { id, kind, expect, forbid = [], q } of searches) {
    const stranger = [...expect, ...forbid].find((ad) => !known.has(ad));
    if (stranger !== undefined) throw new Error(`search-quality: ${id} names no ad ${stranger}`);
    if (q.trim() === "") throw new Error(`search-quality: ${id} searches for nothing`);
    if ((kind === "find") !== expect.length > 0 || (kind === "hidden") !== forbid.length > 0) {
      throw new Error(`search-quality: ${id} is ${kind} and its ads do not say so`);
    }
  }
  return { ads, searches };
}

type Tally = { passed: number; of: number };
export type Verdict = {
  groups: Record<string, Tally>;
  overall: Tally;
  empty: Tally;
  hiddenShown: string[];
  misses: string[];
  failures: string[];
};

const holds = (search: Search, answer: Answer) => {
  if (search.kind === "find") return search.expect.some((ad) => answer.ads.includes(ad));
  if (search.kind === "none") return answer.ads.length === 0;
  return !(search.forbid ?? []).some((ad) => answer.ads.includes(ad));
};

/** Every search against its answer, then the marks. A search with no answer is refused, never counted. */
export function judge(searches: Search[], answers: ReadonlyMap<string, Answer>): Verdict {
  const groups: Record<string, Tally> = {};
  const overall: Tally = { passed: 0, of: 0 };
  const empty: Tally = { passed: 0, of: 0 };
  const hiddenShown: string[] = [];
  const misses: string[] = [];
  const launch = new Set<string>(LAUNCH_GROUPS);
  for (const search of searches) {
    const answer = answers.get(search.id);
    if (answer === undefined) throw new Error(`search-quality: ${search.id} has no answer`);
    const passed = holds(search, answer);
    const count = (tally: Tally) => {
      tally.of += 1;
      if (passed) tally.passed += 1;
    };
    if (search.kind === "find") {
      count((groups[search.group] ??= { passed: 0, of: 0 }));
      if (launch.has(search.group)) count(overall);
    } else if (search.kind === "none") {
      count(empty);
    } else if (!passed) {
      hiddenShown.push(search.id);
    }
    if (!passed && launch.has(search.group)) {
      misses.push(
        `${search.id} ${search.group} ${search.kind} "${search.q}" (${search.note ?? ""}) read as "${answer.usedQuery}"${answer.relaxed ? ", shortened" : ""}: ${answer.ads.slice(0, 4).join(" ") || "no ad"}`,
      );
    }
  }
  const failures: string[] = [];
  const short = (name: string, { passed, of }: Tally, mark: number) => {
    if (of === 0 || passed / of < mark) failures.push(`${name}: ${passed} of ${of}, mark ${mark}`);
  };
  short("overall", overall, MARKS.overall);
  for (const group of LAUNCH_GROUPS) {
    short(group, groups[group] ?? { passed: 0, of: 0 }, MARKS.group);
  }
  if (empty.passed < empty.of - (20 - MARKS.emptyOf20)) {
    failures.push(`empty: ${empty.passed} of ${empty.of}, mark ${MARKS.emptyOf20} of 20`);
  }
  if (hiddenShown.length > 0) failures.push(`a hidden ad was shown: ${hiddenShown.join(" ")}`);
  return { groups, overall, empty, hiddenShown, misses, failures };
}

/** The verdict as the step's log and its failure lines print it. */
export function report(verdict: Verdict): string[] {
  const of = ({ passed, of: all }: Tally) => `${passed}/${all}`;
  return [
    `search-quality: overall ${of(verdict.overall)}, empty ${of(verdict.empty)}, hidden shown ${verdict.hiddenShown.length}`,
    ...Object.entries(verdict.groups).map(
      ([group, tally]) =>
        `search-quality: ${group} ${of(tally)}${(LAUNCH_GROUPS as readonly string[]).includes(group) ? "" : " (a probe: no mark)"}`,
    ),
    ...verdict.misses.map((miss) => `search-quality: missed ${miss}`),
    ...verdict.failures.map((failure) => `search-quality FAIL: ${failure}`),
  ];
}
