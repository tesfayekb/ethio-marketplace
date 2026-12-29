import { failureKind, KINDS, loadFailureReader } from "@/components/shell/failure-reason";
import { saveListing, unsaveListing } from "@/features/ad-page/save";
import { rpc } from "@/lib/supabase-door";

import { markOf, setMark } from "./saved-marks";

/**
 * STAGE 5, LANE L5C — THE HEART'S CALLS, on demand (saved-marks.ts): which of a page's ads the
 * viewer has saved, and the press. The heart fills at once; a refused press puts it back and the
 * card says why (heart-notice.tsx).
 */

/** What one call of `saved_state` takes. */
const AT_ONCE = 50;
/** What the address carries through sign-in: the ad to save on return. */
export const HEART_HASH = "#save-";

/** INC-1968 — a read that failed is said on each heart it was for; a press still answers. */
async function unread(viewerId: string, ids: readonly string[], error: unknown): Promise<void> {
  await loadFailureReader();
  const { kind, diagnostic } = failureKind(error);
  for (const id of ids)
    if (markOf(id).saved === null && !markOf(id).busy)
      setMark(viewerId, id, { failed: { reason: kind, diagnostic, words: KINDS[kind].words } });
}

export async function readSaved(viewerId: string, publicIds: readonly string[]): Promise<void> {
  for (let at = 0; at < publicIds.length; at += AT_ONCE) {
    const ids = publicIds.slice(at, at + AT_ONCE);
    try {
      const { data, error } = await rpc("saved_state", { p_public_ids: ids });
      const saved =
        data !== null && typeof data === "object" && !Array.isArray(data) ? data["saved"] : null;
      if (error !== null || !Array.isArray(saved)) {
        console.error("[save-error] saved_state", error?.message ?? "malformed answer");
        await unread(viewerId, ids, error ?? new Error("saved_state: malformed answer"));
        continue;
      }
      // a press made meanwhile knows better than this read
      for (const id of ids)
        if (markOf(id).saved === null && !markOf(id).busy)
          setMark(viewerId, id, { saved: saved.includes(id) });
    } catch (error) {
      console.error("[save-error] saved_state", error);
      await unread(viewerId, ids, error);
    }
  }
}

export async function pressHeart(
  viewerId: string,
  publicId: string,
  wish: boolean = markOf(publicId).saved !== true,
): Promise<void> {
  const before = markOf(publicId);
  if (before.busy) return;
  setMark(viewerId, publicId, { saved: wish, busy: true, refusal: null, failed: null });
  const answer = await (wish ? saveListing(publicId) : unsaveListing(publicId));
  if (answer.ok) {
    setMark(viewerId, publicId, { saved: answer.saved, busy: false });
    return;
  }
  const { ok: _ok, ...refusal } = answer;
  // an ad that is gone, or the viewer's own, is no saved ad
  const none = refusal.reason === "listingNotAvailable" || refusal.reason === "ownListing";
  setMark(viewerId, publicId, { saved: none ? false : before.saved, busy: false, refusal });
}

/** Back from sign-in with `#save-<ad>`: the ad is saved once and the address is itself again. */
export function saveOnReturn(viewerId: string): void {
  const { hash, pathname, search } = window.location;
  if (!hash.startsWith(HEART_HASH)) return;
  window.history.replaceState(window.history.state, "", pathname + search);
  const publicId = hash.slice(HEART_HASH.length);
  if (publicId !== "") void pressHeart(viewerId, publicId, true);
}
