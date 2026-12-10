import type { AiImage } from "@/server/ai/tasks";
import { readObject, type StorageDownload } from "@/server/media/storage";
import type { ClaimedJob } from "@/server/screening/claim-shape";
import { PHOTO_BYTES_MAX } from "@/server/screening/judge-fields";
import { doubtedPhotos } from "@/server/screening/judge-material";
import type { PhotosRead } from "@/server/screening/worker-types";

/**
 * Cursor stage 2, B6 (DEC-611) — THE JOB'S PHOTO READER: the card variants of a job's doubted photos, read
 * from storage as the images of the second judge's call. It is the `photos` dependency of the worker
 * (worker-types.ts), wired by the screening job beside the three doors and the two judges; the worker's
 * folder reads no storage itself.
 *
 * The photos are the list `doubtedPhotos` makes from the claim (the worker's labels are made from the same
 * list, so image n is the photo the material's label n names). Each one is read through `readObject` (the
 * one server read of a stored object) with the service role, inside the job only, under the same byte
 * ceiling the task declares; no URL is made. Every failure is a failed read, never a missing image: an
 * object that is missing, too large or unavailable, a content type outside the three the gateway
 * accepts, or an empty body fails the whole read, so the gateway can never drop an image the worker
 * counted. Reasons go to the log as words, never a key or a byte.
 */

/** The image types the gateway accepts (AiImage), by the stored content type's own name. */
const MIME: readonly AiImage["mime"][] = ["image/jpeg", "image/png", "image/webp"];

function mimeOf(contentType: string): AiImage["mime"] | null {
  const bare = (contentType.split(";")[0] ?? "").trim().toLowerCase();
  return MIME.find((mime) => mime === bare) ?? null;
}

/** One photo's image, or the word that says why it could not be read. */
async function imageOf(
  service: StorageDownload,
  card: { partition: string; key: string },
): Promise<{ ok: true; image: AiImage } | { ok: false; why: string }> {
  const read = await readObject(service, card.partition, card.key, PHOTO_BYTES_MAX);
  // INC-1565: a thrown read names its error (the name alone), so the log tells a network failure from a signing one.
  if (!read.ok)
    return {
      ok: false,
      why: read.detail === undefined ? read.reason : `${read.reason} ${read.detail}`,
    };
  const mime = mimeOf(read.contentType);
  if (mime === null) return { ok: false, why: "type" };
  if (read.bytes.byteLength === 0) return { ok: false, why: "empty" };
  return { ok: true, image: { bytes: read.bytes, mime } };
}

/** The reader over a service client; `log` gets one line for a failed read: the job, the photo's place, a word. */
export function screeningPhotos(
  service: StorageDownload,
  log: (line: string) => void,
): (job: ClaimedJob) => Promise<PhotosRead> {
  return async (job) => {
    if (job.judge === null) return { ok: false };
    const doubted = doubtedPhotos(job.judge);
    if (doubted === null) return { ok: false };
    const reads = await Promise.all(doubted.map((photo) => imageOf(service, photo.card)));
    const images: AiImage[] = [];
    for (const [index, read] of reads.entries()) {
      if (!read.ok) {
        log(`screening job ${job.job} doubted photo ${index + 1} not read: ${read.why}`);
        return { ok: false };
      }
      images.push(read.image);
    }
    return { ok: true, images };
  };
}
