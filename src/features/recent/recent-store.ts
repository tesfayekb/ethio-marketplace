import { PUBLIC_ID_RE } from "@/features/ad-page/address";

/**
 * STAGE 5, LANE L5C — THE ADS THIS DEVICE OPENED: the last thirty public ids, newest first, in the
 * browser's own storage and nowhere else. The server learns the ids only when the row is drawn,
 * keeps nothing of them, and Clear empties the list. A device that refuses storage remembers none.
 */
const KEY = "ethio.recent";
const MOST = 30;

export function recentAds(): string[] {
  try {
    const held: unknown = JSON.parse(window.localStorage.getItem(KEY) ?? "[]");
    if (!Array.isArray(held)) return [];
    return [
      ...new Set(
        held.filter((id): id is string => typeof id === "string" && PUBLIC_ID_RE.test(id)),
      ),
    ].slice(0, MOST);
  } catch {
    return [];
  }
}

export function rememberAd(publicId: string): void {
  if (!PUBLIC_ID_RE.test(publicId)) return;
  try {
    const next = [publicId, ...recentAds().filter((id) => id !== publicId)].slice(0, MOST);
    window.localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    // Blocked storage remembers nothing; the page is the same without it.
  }
}

export function forgetAds(): void {
  try {
    window.localStorage.removeItem(KEY);
  } catch {
    // Nothing was kept.
  }
}
