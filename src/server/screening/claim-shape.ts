/**
 * Cursor stage 2, pull request B, part 2 (Part F) — THE SHAPES THE WORKER READS FROM ITS THREE DOORS.
 *
 * A door's answer is data of unknown shape: each reader here narrows it with a guard and answers
 * `null` for a shape it does not recognise, never a cast and never a sentinel (an unreadable answer
 * is a failed step, not an empty one). Pure; no import of a client.
 */

import { isReportReason } from "./report-judge";

export type StageName = "rules" | "first" | "second" | "appeal" | "apply";

const STAGES: readonly string[] = ["rules", "first", "second", "appeal", "apply"];

/**
 * One line of the rulebook the claim hands the worker for a market: a code, what it refuses and allows, and
 * the names people of that market use for what it refuses (INC-1959 (c); empty when staff entered none).
 */
export type PolicyLine = { code: string; refuses: string; allows: string; names: string };

/** A stored object's place, as the claim names it: the partition and the key (never a URL). */
export type PhotoCard = { partition: string; key: string };

/**
 * One photo of the ad as the claim names it (Stage 2 B6, DEC-611). `doubted` is the material's own word:
 * the upload check doubted the photo and no one has decided it, so it stays hidden until the second AI
 * has looked at it. `card` is its card variant and `order` its place in the ad (the label's number);
 * a `doubted` photo with neither is a photo that cannot be read, never one that is skipped.
 */
export type JudgePhoto = {
  /** The upload check's label, or null when it has none. */
  check: string | null;
  order: number | null;
  doubted: boolean;
  card: PhotoCard | null;
};

/** What the judges and the rules check read of an ad (the claim's `judge` part, narrowed). */
export type JudgePart = {
  category: readonly string[];
  /** The ad's answers as `[attribute key, written value]` pairs; values that are not text are written out. */
  answers: readonly (readonly [string, string])[];
  title: string;
  description: string;
  price: {
    mode: string;
    amount: string;
    currency: string;
    period: string;
    unit: string;
    unitText: string;
  };
  place: { name: string; country: string } | null;
  /** Each photo of the ad, in the claim's order (its display order). */
  photos: readonly JudgePhoto[];
};

/**
 * What a job is about, as the claim names it (`kind`): an ad of the live queue, a message (cursor-stage3-b2),
 * a public question or its answer (cursor-stage3-x1, DEC-672), or a scratch item of a language's test run.
 * The worker judges each with the judges its kind has; a claim that names another kind is a claim it
 * cannot read, never a guess.
 */
export type JobKind = "listing" | "message" | "question" | "test";

/** A word that names a kind: the narrowing the claim's parse reads, so no other word is ever read as one. */
function isJobKind(word: string): word is JobKind {
  return word === "listing" || word === "message" || word === "question" || word === "test";
}

export type ClaimedJob = {
  job: string;
  kind: JobKind;
  /**
   * The job's live claim, the token the claim door wrote at this claim (INC-1542): the record and apply
   * doors take only the holder of it. Carried to those two calls and nowhere else: never logged.
   */
  claim: string;
  stage: StageName;
  fingerprint: string;
  rulesVersion: string;
  judge: JudgePart | null;
  /**
   * The seller's sentence of the appeal this job reads (the material's `appeal.sentence`: a person's words,
   * quoted material), or null when the claim names none. A job at stage `appeal` with no sentence cannot be
   * judged: a failed try, never a guess.
   */
  appeal: string | null;
  /**
   * cursor-s2f1 (contract 4): the reasons, as codes, of the ad's reports in review; absent for a job no
   * report is read in. A job that has them is read at the second stage by the report's judge.
   */
  reports?: readonly string[];
};

export type ClaimAnswer = {
  jobs: readonly ClaimedJob[];
  policies: ReadonlyMap<string, readonly PolicyLine[]>;
  /**
   * The forcing word list by rules version, as `policies` is: each version's active words for its market
   * and for every market, in their cleaned, lower-case form. Only the rules check reads it; no judge's
   * material, instruction or log ever carries a word.
   */
  words: ReadonlyMap<string, readonly string[]>;
};

/** The claim's `appeal` part: the sentence as a non-empty text, else null. */
export function parseAppeal(value: unknown): string | null {
  if (!isRecord(value)) return null;
  const sentence = value["sentence"];
  return typeof sentence === "string" && sentence.trim() !== "" ? sentence : null;
}

/** The claim's `reports`: codes of the closed list; absent is none, any other shape is `null`. */
function parseReports(value: unknown): readonly string[] | null {
  if (value === undefined) return [];
  if (!Array.isArray(value)) return null;
  const reasons = value.filter(isReportReason);
  return reasons.length === value.length ? reasons : null;
}

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function text(value: unknown): string {
  return typeof value === "string" ? value : "";
}

function written(value: unknown): string {
  if (typeof value === "string") return value;
  if (typeof value === "number" || typeof value === "boolean") return String(value);
  if (Array.isArray(value)) {
    return value
      .map((entry) => (typeof entry === "string" || typeof entry === "number" ? String(entry) : ""))
      .filter((entry) => entry !== "")
      .join(", ");
  }
  return "";
}

/** A card variant's `{partition, key}`; null when the claim names none (or names a malformed one). */
function parseCard(value: unknown): PhotoCard | null {
  if (!isRecord(value)) return null;
  const partition = value["partition"];
  const key = value["key"];
  return typeof partition === "string" && typeof key === "string" && partition !== "" && key !== ""
    ? { partition, key }
    : null;
}

/**
 * One entry of the claim's `judge.photos`; `null` for an entry out of shape. An entry the claim gives
 * with a `doubted` that is no boolean, or that is no object, makes the judge part unreadable (see
 * `parseJudge`): a photo that cannot be read is never one that is left out, because the apply door
 * shows every doubted photo a code does not name once the verdict records that photos were read.
 */
function parsePhoto(value: unknown): JudgePhoto | null {
  if (!isRecord(value)) return null;
  const doubted = value["doubted"];
  if (doubted !== undefined && typeof doubted !== "boolean") return null;
  const order = value["order"];
  return {
    check: typeof value["check"] === "string" ? value["check"] : null,
    order: typeof order === "number" && Number.isInteger(order) && order >= 0 ? order : null,
    doubted: doubted === true,
    card: parseCard(value["card"]),
  };
}

/** The claim's `photos` list; a key that is absent is no photo, a list out of shape is `null`. */
function parsePhotos(value: unknown): readonly JudgePhoto[] | null {
  if (value === undefined) return [];
  if (!Array.isArray(value)) return null;
  const photos: JudgePhoto[] = [];
  for (const entry of value) {
    const photo = parsePhoto(entry);
    if (photo === null) return null;
    photos.push(photo);
  }
  return photos;
}

/** The claim's `judge` part, narrowed; `null` when it is not an object or its photos are out of shape. */
export function parseJudge(value: unknown): JudgePart | null {
  if (!isRecord(value)) return null;
  const photos = parsePhotos(value["photos"]);
  if (photos === null) return null;
  const price = isRecord(value["price"]) ? value["price"] : {};
  const place = isRecord(value["place"]) ? value["place"] : null;
  const answers = isRecord(value["answers"])
    ? Object.entries(value["answers"])
        .map(([key, entry]): readonly [string, string] => [key, written(entry)])
        .filter(([, entry]) => entry !== "")
    : [];
  return {
    category: Array.isArray(value["category"])
      ? value["category"].filter((part): part is string => typeof part === "string")
      : [],
    answers,
    title: text(value["title"]),
    description: text(value["description"]),
    price: {
      mode: text(price["mode"]),
      amount: written(price["amount"]),
      currency: text(price["currency"]),
      period: text(price["period"]),
      unit: text(price["unit"]),
      unitText: text(price["unit_text"]),
    },
    place: place === null ? null : { name: text(place["name"]), country: text(place["country"]) },
    photos,
  };
}

function parsePolicyLines(value: unknown): readonly PolicyLine[] | null {
  if (!Array.isArray(value)) return null;
  const lines: PolicyLine[] = [];
  for (const entry of value) {
    if (!isRecord(entry) || typeof entry["code"] !== "string") return null;
    lines.push({
      code: entry["code"],
      refuses: text(entry["refuses"]),
      allows: text(entry["allows"]),
      names: text(entry["names"]),
    });
  }
  return lines;
}

/** A version's words: a list of texts and nothing else; `null` for any other shape. */
function parseWordList(value: unknown): readonly string[] | null {
  if (!Array.isArray(value)) return null;
  const words: string[] = [];
  for (const entry of value) {
    if (typeof entry !== "string") return null;
    words.push(entry);
  }
  return words;
}

/** The claim's answer (its `jobs`, `policies` and `words`), narrowed; `null` when its shape is not the door's. */
export function parseClaim(data: unknown): ClaimAnswer | null {
  if (!isRecord(data) || data["ok"] !== true || !Array.isArray(data["jobs"])) return null;
  const policies = new Map<string, readonly PolicyLine[]>();
  if (isRecord(data["policies"])) {
    for (const [version, lines] of Object.entries(data["policies"])) {
      const parsed = parsePolicyLines(lines);
      if (parsed === null) return null;
      policies.set(version, parsed);
    }
  }
  // A malformed entry fails the claim as a malformed rulebook does. A version with no entry has no list:
  // the worker records a failed try for its rules stage, never a pass.
  const words = new Map<string, readonly string[]>();
  if (isRecord(data["words"])) {
    for (const [version, list] of Object.entries(data["words"])) {
      const parsed = parseWordList(list);
      if (parsed === null) return null;
      words.set(version, parsed);
    }
  }
  const jobs: ClaimedJob[] = [];
  for (const entry of data["jobs"]) {
    if (!isRecord(entry)) return null;
    const stage = entry["stage"];
    const material = entry["material"];
    const kind = entry["kind"];
    if (
      typeof entry["job"] !== "string" ||
      typeof kind !== "string" ||
      !isJobKind(kind) ||
      typeof entry["claim"] !== "string" ||
      entry["claim"] === "" ||
      typeof entry["fingerprint"] !== "string" ||
      typeof entry["rules_version"] !== "string" ||
      typeof stage !== "string" ||
      !STAGES.includes(stage)
    ) {
      return null;
    }
    const reports = parseReports(entry["reports"]);
    if (reports === null) return null;
    jobs.push({
      job: entry["job"],
      kind,
      claim: entry["claim"],
      stage: stageOf(stage),
      fingerprint: entry["fingerprint"],
      rulesVersion: entry["rules_version"],
      judge: isRecord(material) ? parseJudge(material["judge"]) : null,
      appeal: isRecord(material) ? parseAppeal(material["appeal"]) : null,
      ...(reports.length === 0 ? {} : { reports }),
    });
  }
  return { jobs, policies, words };
}

/** The stage a word names; any other word reads as `rules` (every caller has checked the word is a stage). */
export function stageOf(word: string): StageName {
  return word === "first" || word === "second" || word === "appeal" || word === "apply"
    ? word
    : "rules";
}

/** The next stage a record answer names, or null when the answer is not one the door gives. */
export function parseNext(data: unknown): StageName | "retry" | null {
  if (!isRecord(data) || data["ok"] !== true) return null;
  const next = data["next"];
  if (next === "retry") return "retry";
  return typeof next === "string" && STAGES.includes(next) ? stageOf(next) : null;
}
