import { PageCard } from "@/components/shell/page-card";
import { ChannelObjection } from "@/features/admin-channels/channel-objection";
import { HoldAction } from "@/features/admin-inbox/hold-action";
import type { GuardFn } from "@/features/auth/mfa/use-step-up";

/**
 * lovable-lx6 (items 6, 7) — THIS PERSON'S RECORDS: keeping their ads out of our channels
 * (privacy_requests:work) and holding the person from erasure (legal_requests:work). Each act is
 * drawn for a caller its door admits; no state is claimed here, the doors answer (law F3). The page
 * fetches the card on demand: few readers may do either.
 */
export function UserRecords({ person, guard }: { person: string; guard: GuardFn }) {
  return (
    <PageCard className="space-y-3" testid="user-records-card">
      <ChannelObjection person={person} guard={guard} />
      <HoldAction kind="person" id={person} guard={guard} />
    </PageCard>
  );
}
