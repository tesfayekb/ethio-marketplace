import type { AiImage } from "@/server/ai/tasks";
import type { ClaimedJob } from "./claim-shape";
import { isRecord } from "./claim-shape";
import type { DoorReply } from "./doors";
import { PHOTO_BYTES_MAX, photoLabel } from "./judge-fields";
import { doubtedPhotos } from "./judge-material";
import type { PhotosRead } from "./worker-types";

/**
 * Stage 2 B7 — THE TEST QUEUE'S PHOTOS READER: the images of a claimed test item's doubted photos, read
 * from the database through `screening_test_photos` under the item's live claim (a test photo is never in
 * storage). It lives apart from the job so the browser tests run the SAME reader (SPT-5) without loading
 * the gateway; the job (src/server/jobs/screening-test-run.ts) is its one caller in the app. Its imports
 * of values are this folder's own, by relative path, as the worker's are (the browser tests' loader reads
 * no `@/` value from here).
 */

const MIME: readonly AiImage["mime"][] = ["image/jpeg", "image/png", "image/webp"];

/** One photo of the answer of `screening_test_photos`, narrowed: its display order and its image. */
function photoOf(entry: unknown): { order: number; image: AiImage } | null {
  if (!isRecord(entry)) return null;
  const order = entry["order"];
  const data = entry["data"];
  const mime = MIME.find((known) => known === entry["mime"]);
  if (typeof order !== "number" || !Number.isInteger(order)) return null;
  if (mime === undefined || typeof data !== "string" || data === "") return null;
  let binary: string;
  try {
    binary = atob(data);
  } catch {
    return null;
  }
  if (binary.length === 0 || binary.length > PHOTO_BYTES_MAX) return null;
  const bytes = new Uint8Array(binary.length);
  for (let at = 0; at < binary.length; at += 1) bytes[at] = binary.charCodeAt(at);
  return { order, image: { bytes, mime } };
}

/**
 * The images of a claimed item's doubted photos, one for each, in the order `doubtedPhotos` lists them
 * (the worker's labels are made from the same list). Any difference between what the claim's material
 * names and what the database answers — a refusal, a missing or extra photo, another order, a type outside
 * the three, an empty or oversized image — is a failed read, never a call with fewer images. The log gets
 * the item, a place and a word: never a byte.
 */
export function testPhotos(
  read: (args: { p_job: string; p_claim: string }) => PromiseLike<DoorReply>,
  log: (line: string) => void,
): (job: ClaimedJob) => Promise<PhotosRead> {
  return async (job) => {
    if (job.judge === null) return { ok: false };
    const doubted = doubtedPhotos(job.judge);
    if (doubted === null) return { ok: false };
    // An item with no doubted photo reads nothing, as the live reader does.
    if (doubted.length === 0) return { ok: true, images: [] };
    const reply = await read({ p_job: job.job, p_claim: job.claim });
    const data = reply.error === null ? reply.data : null;
    const listed = isRecord(data) && data["ok"] === true ? data["photos"] : null;
    if (!Array.isArray(listed) || listed.length !== doubted.length) {
      log(`screening test item ${job.job} doubted photos not read: answer`);
      return { ok: false };
    }
    const images: AiImage[] = [];
    for (const [index, entry] of listed.entries()) {
      const photo = photoOf(entry);
      if (photo === null || photoLabel(photo.order) !== doubted[index]?.label) {
        log(`screening test item ${job.job} doubted photo ${index + 1} not read: shape`);
        return { ok: false };
      }
      images.push(photo.image);
    }
    return { ok: true, images };
  };
}
