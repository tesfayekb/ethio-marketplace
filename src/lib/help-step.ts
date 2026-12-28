import { contactSearch, type ContactAbout } from "./contact-search";
import { safeHref, type SafeHref } from "./safe-href";

/**
 * lovable-lx6 (item 1) — WHERE A HELP ANSWER'S ONE BUTTON LEADS. Its step is a page of our own
 * site, read through the one reader of a link from data (safe-href.ts): anything else draws no
 * button. A step to the form (`/contact`, Help's own address, or the form's own, /help/contact)
 * leads to "Contact us" with what its address says (`about`, `topic`); every other page is a link.
 */
export type HelpStep =
  | Readonly<{ kind: "form"; about: ContactAbout | null; topic: string | null }>
  | Readonly<{ kind: "link"; href: SafeHref }>;

const FORM_PAGES: readonly string[] = ["/contact", "/help", "/help/contact"];

export function helpStep(step: string | null): HelpStep | null {
  const href = safeHref(step);
  // Our own site alone: a root-relative path, never another scheme or a fragment.
  if (href === null || !href.startsWith("/")) return null;
  const [beforeMark = ""] = href.split("#");
  const [path = "", query = ""] = beforeMark.split("?");
  if (!FORM_PAGES.includes(path.replace(/\/$/, ""))) return { kind: "link", href };
  const said = contactSearch(Object.fromEntries(new URLSearchParams(query)));
  return { kind: "form", about: said.about ?? null, topic: said.topic ?? null };
}
