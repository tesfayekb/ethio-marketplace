import { UUID_RE } from "./uuid";

/**
 * lovable-lx6 (item 6) — OUR CHANNELS' ADDRESS: the channel whose posts are opened in place
 * (`?channel=<uuid>`), so Back returns to the list. Shape alone; the entry carries nothing but the
 * UUID's shape.
 */
export type ChannelsSearch = { channel?: string };

export function channelsSearch(search: Record<string, unknown>): ChannelsSearch {
  const channel = search["channel"];
  return typeof channel === "string" && UUID_RE.test(channel) ? { channel } : {};
}
