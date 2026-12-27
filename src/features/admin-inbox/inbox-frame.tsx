import type { ReactNode } from "react";

import { FailureNotice } from "@/components/shell/failure-notice";
import type { AdminSectionId } from "@/features/admin/sections";
import { StepUpGate } from "@/features/auth/mfa/step-up-gate";
import type { GuardFn } from "@/features/auth/mfa/use-step-up";

import { InboxTabs, type InboxTabId } from "./inbox-tabs";

type InboxSection = Extract<
  AdminSectionId,
  | "inbox"
  | "inboxReports"
  | "inboxDecisions"
  | "inboxConversations"
  | "inboxAnswers"
  | "inboxDrafts"
  | "inboxHolds"
>;

/**
 * lovable-lx2 part 2a — THE FRAME EVERY PAGE OF THE INBOX DRAWS: its own second sign-in gate (as
 * the AI and safety pages mount theirs), the page's one heading (the page draws it, with its own
 * actions, and hands it in), the area's row with the page's purpose line, a failed permission read said as a failure, and the body only for a person the
 * page's door admits. The page itself draws its section's frame around this piece, written out
 * (`data-testid="admin-section-<id>"`: SEC-FR-1 reads it in the page's own text).
 */
export function InboxFrame({
  section,
  tab,
  mayRead,
  permissionsError,
  header,
  children,
}: {
  section: InboxSection;
  tab: InboxTabId;
  mayRead: boolean;
  permissionsError: unknown;
  /** The page's one heading in the header (TableActions), with the page's own actions. */
  header: ReactNode;
  children: (guard: GuardFn) => ReactNode;
}) {
  return (
    <StepUpGate>
      {(guard) => (
        <>
          {header}
          <InboxTabs active={tab} />
          {permissionsError == null ? null : (
            <FailureNotice
              error={permissionsError}
              testid={`${section}-permissions-error`}
              size="line"
            />
          )}
          {mayRead ? children(guard) : null}
        </>
      )}
    </StepUpGate>
  );
}

export default InboxFrame;
