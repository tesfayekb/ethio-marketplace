import { AUTH_DERIVED_ROOT } from "@/lib/query-keys";

/** The notices' query keys, kept apart from the service so the entry carries no database door. */
export const NOTICES_KEY = [AUTH_DERIVED_ROOT, "notices"] as const;
/** The Account panel's page. */
export const MEMBER_NOTICES_KEY = [...NOTICES_KEY, "member"] as const;
/** The Seller panel's page. */
export const SELLING_NOTICES_KEY = [...NOTICES_KEY, "selling"] as const;
/** The account card's three newest: a key of its own, so the page's pages never mix with it. */
export const CARD_NOTICES_KEY = [...NOTICES_KEY, "card"] as const;
export const STAFF_NOTICES_KEY = [...NOTICES_KEY, "staff"] as const;
export const UNSEEN_NOTICES_KEY = [...NOTICES_KEY, "unseen"] as const;
/** A person's notice settings, one read for the three panels' sections. */
export const NOTICE_PREFS_KEY = [...NOTICES_KEY, "prefs"] as const;
/** A person's Telegram link: whether one stands and since when (never a chat's id or a code). */
export const TELEGRAM_KEY = [...NOTICES_KEY, "telegram"] as const;
