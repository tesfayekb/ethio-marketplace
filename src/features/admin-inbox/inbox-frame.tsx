import type { ReactNode } from "react";

import { FailureNotice } from "@/components/shell/failure-notice";
import { TableActions } from "@/components/shell/table-actions";
import { sectionById, type AdminSectionId } from "@/features/admin/sections";
import { StepUpGate } from "@/features/auth/mfa/step-up-gate";
import type { GuardFn } from "@/features/auth/mfa/use-step-up";
import { useI18n } from "@/i18n";

import { InboxTabs, type InboxTabId } from "./inbox-tabs";

type InboxSection = Extract<
  AdminSectionId,
  "inbox" | "inboxReports" | "inboxDecisions" | "inboxConversations" | "inboxAnswers"
>;

/**
 * lovable-lx2 part 2a — THE FRAME EVERY PAGE OF THE INBOX DRAWS: its own second sign-in gate (as
 * the AI and safety pages mount theirs), the page's one heading, the area's row with the page's
 * purpose line, a failed permission read said as a failure, and the body only for a person the
 * page's door admits. The page itself draws its section's frame around this piece, written out
 * (`data-testid="admin-section-<id>"`: SEC-FR-1 reads it in the page's own text).
 */
export function InboxFrame({
  section,
  tab,
  mayRead,
  permissionsError,
  actions,
  children,
}: {
  section: InboxSection;
  tab: InboxTabId;
  mayRead: boolean;
  permissionsError: unknown;
  /** The page's own header actions (a New button), when it has one. */
  actions?: (guard: GuardFn) => ReactNode;
  children: (guard: GuardFn) => ReactNode;
}) {
  const { t } = useI18n();
  return (
    <StepUpGate>
      {(guard) => (
        <>
          <TableActions testid={`${section}-header`} title={t(sectionById(section).titleKey)}>
            {mayRead && actions !== undefined ? actions(guard) : null}
          </TableActions>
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
