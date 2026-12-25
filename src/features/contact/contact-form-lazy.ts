import { resilientLazy } from "@/lib/resilient-lazy";

/**
 * lovable-lx2 part 2b — Contact's form on its own chunk: the page's first download carries the
 * common questions and the page's frame, and the form (the box, its refusals, the route's caller)
 * arrives beside it. A failed download reports through the shell's one notice (INC-911).
 */
export const LazyContactForm = resilientLazy(
  () => import("./contact-form").then((module) => module.ContactForm),
  "the contact form",
  () => null,
);
