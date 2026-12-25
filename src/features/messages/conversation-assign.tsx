import { Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { FailureNotice } from "@/components/shell/failure-notice";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
} from "@/components/ui/dropdown-menu";
import { SHOPS_KEY, readShopMembers } from "@/features/shops/shops-service";
import { useI18n } from "@/i18n";
import { ActionFailure } from "./action-failure";
import { assignConversation } from "./messages-service";
import { SHOP_MESSAGE_REFUSALS } from "./shop-message-refusals";
export function ConversationAssign({
  shop,
  conversation,
  assignee,
  onChanged,
}: {
  shop: string;
  conversation: string;
  assignee: string | null;
  onChanged: () => void;
}) {
  const { t, tv } = useI18n();
  const members = useQuery({
    queryKey: [...SHOPS_KEY, shop, "members"],
    queryFn: () => readShopMembers(shop),
    retry: false,
  });
  const [held, setHeld] = useState<{ name: string | null; me: boolean } | null>(null),
    [busy, setBusy] = useState(false),
    [failure, setFailure] = useState<unknown>(undefined),
    [attempt, setAttempt] = useState<{ member: string | null; me: boolean } | null>(null);
  useEffect(() => {
    setHeld(null);
  }, [assignee]);
  const name = held === null ? assignee : held.name;
  const run = async (member: string | null, me: boolean) => {
    if (busy) return;
    setBusy(true);
    setFailure(undefined);
    setAttempt({ member, me });
    try {
      setHeld({ name: await assignConversation(conversation, member), me });
      onChanged();
    } catch (error) {
      setFailure(error);
    } finally {
      setBusy(false);
    }
  };
  const mine = members.data?.find((member) => member.me);
  return (
    <div className="space-y-2" data-testid="conversation-assignment">
      {members.error ? (
        <FailureNotice
          error={members.error}
          onRetry={() =>
            void (attempt === null ? members.refetch() : run(attempt.member, attempt.me))
          }
          testid="conversation-members-failed"
        />
      ) : (
        <DropdownMenu modal={false}>
          <DropdownMenuTrigger asChild>
            <Button
              variant="outline"
              size="touch"
              disabled={busy || members.isPending}
              data-testid="conversation-assign-open"
            >
              {name === null
                ? t("shop.messages.give")
                : held?.me
                  ? t("shop.messages.withYou")
                  : tv("shop.messages.with", { name })}
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            {mine === undefined ? null : (
              <DropdownMenuItem
                data-testid="conversation-take"
                onSelect={() => void run(mine.member, true)}
              >
                {t("shop.messages.take")}
              </DropdownMenuItem>
            )}
            {members.data
              ?.filter((member) => !member.me)
              .map((member) => (
                <DropdownMenuItem
                  key={member.member}
                  data-testid={`conversation-give-${member.member}`}
                  onSelect={() => void run(member.member, false)}
                >
                  {member.name ?? t("shop.person.left")}
                </DropdownMenuItem>
              ))}
            <DropdownMenuItem
              data-testid="conversation-unassign"
              onSelect={() => void run(null, false)}
            >
              {t("shop.messages.noPerson")}
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      )}
      {failure === undefined ? null : (
        <ActionFailure
          failure={failure}
          family={SHOP_MESSAGE_REFUSALS}
          testid="conversation-assign-failed"
          onRetry={() =>
            void (attempt === null ? members.refetch() : run(attempt.member, attempt.me))
          }
          steps={{
            twoStepRequired: (
              <Link
                to="/settings"
                className="inline-flex min-h-11 items-center text-primary underline"
              >
                {t("head.settings.title")}
              </Link>
            ),
            shopNotFound: (
              <Link
                to="/my-listings/messages"
                className="inline-flex min-h-11 items-center text-primary underline"
              >
                {t("messages.back")}
              </Link>
            ),
            conversationNotFound: (
              <Link
                to="/my-listings/messages"
                search={{ shop }}
                className="inline-flex min-h-11 items-center text-primary underline"
              >
                {t("messages.back")}
              </Link>
            ),
            memberNotFound: (
              <Button variant="outline" size="touch" onClick={() => void members.refetch()}>
                {t("common.retry")}
              </Button>
            ),
            nothingChanged: (
              <Button variant="outline" size="touch" onClick={onChanged}>
                {t("common.retry")}
              </Button>
            ),
          }}
        />
      )}
    </div>
  );
}
