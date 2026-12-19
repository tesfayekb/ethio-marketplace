import { describe, expect, it } from "vitest";

import type { StorageDownload } from "@/server/media/storage";
import type { ClaimedJob, JudgePart, JudgePhoto } from "@/server/screening/claim-shape";
import { PHOTO_BYTES_MAX } from "@/server/screening/judge-fields";
import { screeningPhotos } from "./screening-photos";

/**
 * Cursor stage 2 B6 (DEC-611) — THE JOB'S PHOTO READER (SPH-1 to SPH-3). The service client is a counted
 * fake: the reader is judged on which objects it asks for, in which order, and on every way a read can
 * fail being one failed read, with a log line that names the photo's number and a word and nothing of it.
 */
type Reply = { data: Blob | null; error: { message: string } | null };

function client(replies: Record<string, Reply>): { service: StorageDownload; asked: string[] } {
  const asked: string[] = [];
  return {
    asked,
    service: {
      storage: {
        from: () => ({
          download: async (key: string) => {
            asked.push(key);
            return replies[key] ?? { data: null, error: null };
          },
        }),
      },
    },
  };
}

const blob = (bytes: number[], type: string): Reply => ({
  data: new Blob([new Uint8Array(bytes)], { type }),
  error: null,
});

const card = (order: number, partition = "default"): JudgePhoto => ({
  check: "unclear",
  order,
  doubted: true,
  card: { partition, key: `default/u/l/p${order}/card.webp` },
});
const keyOf = (order: number) => `default/u/l/p${order}/card.webp`;

function jobWith(photos: readonly JudgePhoto[] | null): ClaimedJob {
  const judge: JudgePart | null =
    photos === null
      ? null
      : {
          category: ["Home"],
          answers: [],
          title: "A red sofa",
          description: "Three seats.",
          price: {
            mode: "fixed",
            amount: "100",
            currency: "USD",
            period: "",
            unit: "",
            unitText: "",
          },
          place: null,
          photos,
        };
  return {
    job: "job-1",
    kind: "listing",
    claim: "claim-1",
    stage: "second",
    fingerprint: "fp",
    rulesVersion: "v+p",
    judge,
    appeal: null,
  };
}

describe("the job's photo reader (SPH-1 to SPH-4)", () => {
  it("SPH-1 reads each doubted photo's card variant, in the claim's order, as an image of its stored type; a photo not doubted is not read", async () => {
    const { service, asked } = client({
      [keyOf(2)]: blob([1], "image/webp"),
      [keyOf(4)]: blob([2, 2], "IMAGE/PNG"),
      [keyOf(5)]: blob([3, 3, 3], "image/jpeg; charset=binary"),
    });
    const clear: JudgePhoto = { check: "held", order: 1, doubted: false, card: null };
    const logs: string[] = [];
    const read = await screeningPhotos(service, (line) => logs.push(line))(
      jobWith([clear, card(2), card(4), card(5)]),
    );
    expect(read).toEqual({
      ok: true,
      images: [
        { bytes: new Uint8Array([1]), mime: "image/webp" },
        { bytes: new Uint8Array([2, 2]), mime: "image/png" },
        { bytes: new Uint8Array([3, 3, 3]), mime: "image/jpeg" },
      ],
    });
    expect(asked.sort()).toEqual([keyOf(2), keyOf(4), keyOf(5)]);
    expect(logs).toEqual([]);
    // an ad with no doubted photo reads nothing and answers no images
    const none = client({});
    expect(await screeningPhotos(none.service, () => undefined)(jobWith([clear]))).toEqual({
      ok: true,
      images: [],
    });
    expect(none.asked).toEqual([]);
  });

  it("SPH-2 one photo that cannot be read fails the whole read, with a log line of the job, the photo's number and a word", async () => {
    const good = blob([1], "image/webp");
    const cases: [string, Reply | undefined, string][] = [
      [
        "a failed call",
        { data: null, error: { message: "TypeError: Failed to fetch" } },
        "unavailable",
      ],
      ["no object", undefined, "unavailable"],
      [
        "a body over the ceiling",
        blob(new Array(PHOTO_BYTES_MAX + 1).fill(1), "image/webp"),
        "tooLarge",
      ],
      ["a type that is no image", blob([1], "text/html"), "type"],
      ["a type with no name", blob([1], ""), "type"],
      ["an empty body", blob([], "image/webp"), "empty"],
    ];
    for (const [name, bad, why] of cases) {
      const replies: Record<string, Reply> = { [keyOf(1)]: good, [keyOf(3)]: good };
      if (bad !== undefined) replies[keyOf(2)] = bad;
      const { service } = client(replies);
      const logs: string[] = [];
      const read = await screeningPhotos(service, (line) => logs.push(line))(
        jobWith([card(1), card(2), card(3)]),
      );
      expect(read, name).toEqual({ ok: false });
      expect(logs, name).toEqual([`screening job job-1 doubted photo 2 not read: ${why}`]);
      // the line holds no key and no byte
      expect(logs.join("\n"), name).not.toContain("default/");
    }
    // a partition outside its shape is refused by the storage mechanism before any call
    const { service, asked } = client({});
    const read = await screeningPhotos(
      service,
      () => undefined,
    )(jobWith([card(1, "Not A Partition")]));
    expect(read).toEqual({ ok: false });
    expect(asked).toEqual([]);
  });

  it("SPH-3 a job with no material, or whose doubted photos cannot be listed, is a failed read that asks for nothing", async () => {
    const { service, asked } = client({ [keyOf(1)]: blob([1], "image/webp") });
    const read = screeningPhotos(service, () => undefined);
    expect(await read(jobWith(null))).toEqual({ ok: false });
    expect(await read(jobWith([{ ...card(1), card: null }]))).toEqual({ ok: false });
    expect(await read(jobWith([{ ...card(1), order: null }]))).toEqual({ ok: false });
    expect(await read(jobWith([card(1), card(1)]))).toEqual({ ok: false });
    expect(asked).toEqual([]);
  });

  it("SPH-4 a read that throws is logged with the error's name beside the word: a network failure and a signing failure read apart, and the line holds no key (INC-1565)", async () => {
    const throwing = (error: Error): StorageDownload => ({
      storage: {
        from: () => ({
          download: async () => {
            throw error;
          },
        }),
      },
    });
    const signing = new Error(`cannot sign ${keyOf(1)}`);
    signing.name = "SignatureError";
    for (const [error, name] of [
      [new TypeError(`fetch failed for ${keyOf(1)}`), "TypeError"],
      [signing, "SignatureError"],
    ] as const) {
      const logs: string[] = [];
      const read = await screeningPhotos(throwing(error), (line) => logs.push(line))(
        jobWith([card(1)]),
      );
      expect(read).toEqual({ ok: false });
      expect(logs).toEqual([`screening job job-1 doubted photo 1 not read: unavailable ${name}`]);
      expect(logs.join("\n")).not.toContain("default/");
    }
  });
});
