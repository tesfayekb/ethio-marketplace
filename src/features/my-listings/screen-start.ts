import { callRoute } from "@/lib/route-client";

/** Start the check after a successful seller write, without holding up the seller. */
export async function startScreening(listingId: string): Promise<void> {
  let warning: string;
  try {
    const answer = await callRoute("/api/listings/screen", {
      auth: "required",
      json: { listingId },
    });
    if (answer.kind === "answered" && answer.ok) return;
    warning =
      answer.kind === "answered"
        ? `${answer.kind} ${answer.status}`
        : answer.kind === "unreachable"
          ? `${answer.kind} ${answer.reason}`
          : answer.kind;
  } catch {
    warning = "thrown callRoute";
  }
  console.warn("[screen-start]", warning);
}
