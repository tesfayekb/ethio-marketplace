import { permissionsOf, type CallTarget } from "@/features/permissions/use-may-call";

/** The one permission a target asks, read from the manifest: a test never types one (DPM-7). */
function only(target: CallTarget): string {
  const [first] = permissionsOf(target) ?? [];
  if (first === undefined) throw new Error("the target asks no permission");
  return first;
}

/** The permissions the channels' tests hold, each named by the door or route that asks it. */
export const HELD = {
  view: only({ door: "admin_site_channels" }),
  manage: only({ door: "admin_site_channel_set" }),
  objection: only({ door: "admin_channel_objection_set" }),
} as const;

type Row = Record<string, unknown>;

export const CHANNEL_ID = "5a0e2f44-6d1b-4c2a-9f3e-1b7c8d9e0a11";
export const OTHER_ID = "5a0e2f44-6d1b-4c2a-9f3e-1b7c8d9e0a12";
export const POST_ID = "7b1f3a55-7e2c-4d3b-8a4f-2c8d9e0f1b22";

/**
 * One row of `admin_site_channels`, key by key as the door builds it (COMPOSED from its
 * `jsonb_build_object`, migration 20261227110400; I1: no value of a real channel).
 */
export const channelRow = (over: Row = {}): Row => ({
  id: CHANNEL_ID,
  service: "telegram",
  name: "scratch_channel",
  country: "ET",
  category: null,
  place: null,
  language: "en",
  on: false,
  checked_at: null,
  posted: 0,
  marked: 0,
  removed: 0,
  failed: 0,
  last_failure: null,
  ...over,
});

/** One row of `admin_site_channel_posts`, key by key as the door builds it. */
export const postRow = (over: Row = {}): Row => ({
  id: POST_ID,
  listing: "scratch-ad-1",
  state: "posted",
  failure: null,
  at: "2026-12-20T08:00:00+00:00",
  ...over,
});

/** A door's own refusal, as `door_refused` answers it. */
export const refused = (reason: string, detail?: string): Row => ({
  ok: false,
  refusals: [detail === undefined ? { reason } : { reason, detail }],
});
