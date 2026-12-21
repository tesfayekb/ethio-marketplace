import { resilientLazy } from "@/lib/resilient-lazy";

/**
 * LX1 part 3 — the conversation's dialogs on demand: each arrives on the first tap that opens it,
 * never with the messages page. A failed download reports through the shell's one notice (INC-911).
 */
export const LazyReportMessageDialog = resilientLazy(
  () => import("./report-message-dialog").then((module) => module.ReportMessageDialog),
  "the report message dialog",
  () => null,
);

export const LazyConversationConfirm = resilientLazy(
  () => import("./conversation-confirm").then((module) => module.ConversationConfirm),
  "the conversation confirm",
  () => null,
);

export const LazySavedRepliesPicker = resilientLazy(
  () => import("./saved-replies-picker").then((module) => module.SavedRepliesPicker),
  "the saved replies picker",
  () => null,
);
