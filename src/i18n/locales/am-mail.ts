import type { enMail } from "./en-mail";

/** lovable-lx2 part 2b (decision D) — the mail layer in Amharic; typed to every English mail key (en-mail.ts). */
export const amMail: { [K in keyof typeof enMail]: string } = {};
