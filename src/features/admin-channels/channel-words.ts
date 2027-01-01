import type { MessageKey } from "@/i18n";

/**
 * lovable-lx6 (item 6) — OUR CHANNELS' LISTS OF CODES, each with its key. A code a list does not
 * hold is drawn as it came, never nothing.
 */

/** What the bot may not do yet in a channel: the check's answer, and a channel's last failure. */
export const CHECK_WORDS = {
  notFound: "admin.channels.check.notFound",
  notChannel: "admin.channels.check.notChannel",
  notAdmin: "admin.channels.check.notAdmin",
  cannotPost: "admin.channels.check.cannotPost",
  cannotEdit: "admin.channels.check.cannotEdit",
  cannotDelete: "admin.channels.check.cannotDelete",
} as const satisfies Record<string, MessageKey>;

/** Why the bot is not connected: the connection route's codes. */
export const BOT_WORDS = {
  notConfigured: "admin.channels.bot.notConfigured",
  providerRefused: "admin.channels.bot.providerRefused",
  providerUnavailable: "admin.channels.bot.providerUnavailable",
} as const satisfies Record<string, MessageKey>;

/** What became of a post (`channel_posts.state`). */
export const POST_STATE_WORDS = {
  queued: "admin.channels.posts.state.queued",
  posted: "admin.channels.posts.state.posted",
  marked: "admin.channels.posts.state.marked",
  removed: "admin.channels.posts.state.removed",
  skipped: "admin.channels.posts.state.skipped",
  failed: "admin.channels.posts.state.failed",
} as const satisfies Record<string, MessageKey>;

/** The public name of a channel as the provider has it, without "@" (`admin_site_channel_set`). */
export const CHANNEL_NAME = /^[A-Za-z][A-Za-z0-9_]{4,31}$/;

/** A good check stands for a day: Switch on is offered inside it. */
export const CHECK_STANDS_MS = 24 * 60 * 60 * 1000;
