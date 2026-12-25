import type { RouteAnswer } from "@/lib/route-client";

/**
 * The dial's reset instant rides a route's answer under its own key (`resetsAt`); the one failure
 * reader takes it as the refusal's detail, so the rate words can say when. A module of its own,
 * with a type import alone: the send route's caller (messages-service.ts) and the contact route's
 * (src/features/contact/contact-service.ts) share it, and neither carries the other.
 */
export function withResetInstant(answer: RouteAnswer): RouteAnswer {
  if (answer.kind !== "answered" || answer.error !== "rateLimited") return answer;
  const resetsAt = answer.payload?.["resetsAt"];
  return typeof resetsAt === "string" && answer.detail === null
    ? { ...answer, detail: resetsAt }
    : answer;
}
