/**
 * Stage 3 b1 (DEC-681, contract 7) — THE LINK RULE of a message: a message may point at a page of
 * this site and at nothing else. Stage 3 x3 (DEC-739, contract 17): the rule is `src/lib/links.ts`,
 * the one the screens and every door read; this name stays for its server callers.
 */
export { findLinks, foreignLinks, isOurPage, OUR_HOSTS } from "@/lib/links";
