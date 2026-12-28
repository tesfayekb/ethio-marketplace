/**
 * lovable-lx9 — THE SCREENS THAT LEAD TO ONE HELP ANSWER, in one list: a place on our screens and
 * the key of the Help answer that fits it (`desk_answers.key`). The answers themselves are data,
 * scoped to markets and kept by staff, so this list decides nothing: Help opens the answer when its
 * read holds the key, and draws its topics when it does not (switched off, or another market's).
 */
export const HELP_PLACES = {
  /** Every sign-in screen, and "Can't sign in?" on Contact us. */
  signIn: "acc_cant",
  /** The screen that waits for the e-mail with the confirmation link. */
  mail: "acc_mail",
  /** A refused ad's result, in My listings. */
  adRefused: "ad_refused",
  /** The account standing while a limit or a pause holds. */
  limited: "acc_limit",
} as const;

export type HelpPlace = keyof typeof HELP_PLACES;
