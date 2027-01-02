import { Link, useNavigate } from "@tanstack/react-router";
import {
  Fragment,
  Suspense,
  useCallback,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";

import { useQuery } from "@tanstack/react-query";
import { readShopMembers, SHOPS_KEY, type Shop } from "@/features/shops/shops-service";
import type { SellerMessagesSearch } from "@/lib/shop-search";
import { ConversationAssign } from "./conversation-assign";

import { FailureNotice } from "@/components/shell/failure-notice";
import { goneReading } from "@/components/shell/failure-reason";
import { Button } from "@/components/ui/button";
import { LoadingState } from "@/components/ui/loading-state";
import { canonicalSegment } from "@/features/ad-page/address";
import { certifyRefusal } from "@/features/legal/certify-refusal";
import { useIsMobile } from "@/hooks/use-mobile";
import { useI18n } from "@/i18n";
import { formatDate } from "@/lib/format";
import { refusalCode } from "@/lib/refusal";
import { cn } from "@/lib/utils";

import { ActionFailure } from "./action-failure";
import { ConversationMenu, type MenuAction } from "./conversation-menu";
import type { MessagesPath } from "./conversation-row";
import { FirstMessageNotice } from "./first-message-notice";
import { MessageBubble } from "./message-bubble";
import { MessageComposer, type ComposerFailure } from "./message-composer";
import { closedWords, sendRefusal } from "./message-refusals";
import {
  archiveConversation,
  newClientId,
  sendMessage,
  type ConversationRole,
  type ConversationRow,
} from "./messages-service";
import {
  LazyConversationConfirm,
  LazyReportMessageDialog,
  LazySavedRepliesPicker,
} from "./safety-dialogs-lazy";
import { reportable } from "./reportable";
import { ARCHIVE_REFUSALS } from "./safety-refusals";
import { SendStep } from "./send-step";
import { useConversationPoll } from "./use-conversation-poll";
import { useTalkEnd } from "./use-talk-end";

/** A dialog the menu opened; `n` keys a fresh mount for each opening. */
type Opened = Readonly<{ kind: "report" | "block" | "end"; n: number }>;

const STEP_LINK =
  "inline-flex min-h-11 items-center font-medium text-primary underline underline-offset-4";

/**
 * LX1 part 1 (INC-1689) — ONE CONVERSATION, for both panels: the head (the ad's title as its link
 * and the other person's name, from the inbox's loaded row; the fallback with no link when no row
 * holds it), the note above the first message, the messages oldest first with a day line between
 * days, and the composer. A conversation the caller cannot write in draws no composer: one closed
 * line with the way to the ad, or the blocker's own line. A failed send keeps its words and, when
 * it is sent again unchanged, its client id, so the route stores it once.
 *
 * LX1 part 3 — the head ends with the menu "Conversation options": Archive or Move to inbox (when
 * the inbox's row says which), Report (when the other person has a delivered message), Block
 * (unless the caller blocked them already) and End conversation (while the caller can write). The
 * report dialog, the Block and End confirm and the seller's saved replies arrive when opened.
 *
 * LX1 part 2 — the head is the door's own (`head`: the ad, its title, the other person), so a
 * conversation opened by its link, or not in the loaded list, has its title and "View ad"; the
 * inbox's row answers only until the first read does. A closed conversation says why in the words
 * a refused send draws (`closed`); a send refused for an owed acceptance goes to that screen.
 *
 * INC-1824, INC-1825 — it opens at its end, the newest message and the box, and its head stays in
 * view while the messages scroll. In the sheet of the ad it is about (`onAd`) it is the same talk
 * without the ad's own title and link; where nothing more can be written, its step closes the sheet.
 */
export function ConversationView({
  conversation,
  head: row,
  listPath,
  role,
  onChanged,
  shop,
  search,
  onShopMissing,
  onAd,
}: {
  conversation: string;
  /** The inbox's loaded row of this conversation, or null when none holds it. */
  head: ConversationRow | null;
  listPath: MessagesPath;
  /** The panel's side: the seller's composer offers the saved replies. */
  role: ConversationRole;
  /** A message was sent or the conversation was marked seen: the inbox reads again. */
  onChanged: () => void;
  shop?: Shop;
  search?: SellerMessagesSearch;
  onShopMissing?: () => void;
  /** INC-1824 — drawn in the sheet of the ad it is about: closes that sheet. Absent on its page. */
  onAd?: () => void;
}) {
  const { t, language } = useI18n();
  const navigate = useNavigate();
  const phone = useIsMobile();
  const end = useRef<HTMLDivElement | null>(null);
  const poll = useConversationPoll(conversation, onChanged);
  const toEnd = useTalkEnd(end, poll.status === "ready", poll.messages.length);
  const members = useQuery({
    queryKey: [...SHOPS_KEY, shop?.id, "members"],
    queryFn: () => readShopMembers(shop?.id ?? ""),
    enabled: shop !== undefined,
    retry: false,
  });
  const checkedMembership = useRef<unknown>(undefined);
  useEffect(() => {
    if (poll.error === undefined) checkedMembership.current = undefined;
    if (
      shop !== undefined &&
      checkedMembership.current !== poll.error &&
      ["shopNotFound", "conversationNotFound", "permissionDenied"].includes(
        refusalCode(poll.error) ?? "",
      )
    ) {
      checkedMembership.current = poll.error;
      onShopMissing?.();
    }
  }, [shop, poll.error, onShopMissing]);

  // The door's own head once a read gave it; the inbox's row until then.
  const head = poll.head ?? row;
  const refresh = poll.refresh;
  const attempt = useRef<{ clientId: string; words: string } | null>(null);
  const [sending, setSending] = useState(false);
  const [failure, setFailure] = useState<unknown>(undefined);
  const [opened, setOpened] = useState<Opened | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [archiveFailure, setArchiveFailure] = useState<
    Readonly<{ error: unknown; on: boolean }> | undefined
  >(undefined);
  const [archiving, setArchiving] = useState(false);
  const [picker, setPicker] = useState(0);
  const [pickerOpen, setPickerOpen] = useState(false);

  /** An action landed: the conversation and the inbox read again. */
  const acted = useCallback(() => {
    void refresh();
    onChanged();
  }, [onChanged, refresh]);

  const archive = useCallback(
    async (on: boolean) => {
      setArchiving(true);
      setArchiveFailure(undefined);
      try {
        await archiveConversation(conversation, on);
      } catch (error) {
        setArchiveFailure({ error, on });
        setArchiving(false);
        return;
      }
      setArchiving(false);
      onChanged();
    },
    [conversation, onChanged],
  );

  const canReport = reportable(poll.messages).length > 0;
  const ready = poll.status === "ready";
  const actions: MenuAction[] = [];
  if (row !== null && !archiving) actions.push(row.archived ? "unarchive" : "archive");
  if (ready && canReport) actions.push("report");
  if (ready && !poll.blockedByMe) actions.push("block");
  if (ready && poll.open && !poll.blockedByMe) actions.push("end");
  const onAction = (action: MenuAction) => {
    if (action === "archive" || action === "unarchive") {
      void archive(action === "archive");
      return;
    }
    setOpened((now) => ({ kind: action, n: (now?.n ?? 0) + 1 }));
    setDialogOpen(true);
  };

  const send = useCallback(
    async (words: string): Promise<boolean> => {
      // The same words sent again are the same message: its client id is kept.
      const kept =
        attempt.current !== null && attempt.current.words === words
          ? attempt.current
          : { clientId: newClientId(), words };
      attempt.current = kept;
      setSending(true);
      setFailure(undefined);
      try {
        await sendMessage(conversation, kept.clientId, words);
      } catch (error) {
        setSending(false);
        // An owed acceptance is mended on its own screen, which brings the person back here.
        if (certifyRefusal(refusalCode(error) ?? "", navigate)) return false;
        setFailure(error);
        return false;
      }
      attempt.current = null;
      setSending(false);
      await refresh();
      toEnd();
      onChanged();
      return true;
    },
    [conversation, navigate, onChanged, refresh, toEnd],
  );

  const adLink = (testid: string, label: ReactNode, className: string) =>
    head === null ? null : (
      <Link
        to="/l/$slug"
        params={{ slug: canonicalSegment(head.title, head.listing) }}
        data-testid={testid}
        className={className}
      >
        {label}
      </Link>
    );
  const allMessages = (
    <Link
      to={listPath}
      search={search === undefined ? {} : { ...search, c: undefined }}
      data-testid="message-step-all"
      className={STEP_LINK}
    >
      {t("messages.back")}
    </Link>
  );

  const composerFailure = ((): ComposerFailure | null => {
    if (failure === undefined) return null;
    const refusal = sendRefusal(failure);
    const step = (
      // A conversation has no box to close: where nothing here can work, the way back to its list.
      <SendStep
        step={refusal.step}
        prefix="message"
        list={listPath}
        {...(onAd === undefined
          ? { ad: head === null ? null : { slug: canonicalSegment(head.title, head.listing) } }
          : { ad: "here", leave: { testid: "message-sheet-close", run: onAd } })}
      />
    );
    return { words: refusal.words(t, language), retry: refusal.step === "retry", step };
  })();

  // The door answers a conversation that is not there (or not the caller's) as a bad id (400):
  // on this screen that is a conversation gone, with the way back to the list (INC-1339).
  const failed =
    refusalCode(poll.error) === "conversationNotFound"
      ? { reading: goneReading() }
      : { error: poll.error };
  const exit = { label: "messages.back", to: listPath } as const;

  let day = "";
  return (
    <div
      data-testid="conversation"
      className={cn(
        "flex min-w-0 flex-col gap-3",
        onAd === undefined ? null : "rounded-lg bg-card p-3 shadow-sm",
      )}
    >
      <header
        data-testid="conversation-head"
        className={cn(
          // It stays in view while the talk scrolls (INC-1825): who it is with and the actions are
          // never a long way up. On the page it stands under the bands, whose edge the page tells.
          "sticky z-10 grid min-w-0 grid-cols-[minmax(0,1fr)_auto] gap-2 border-b border-border bg-card",
          onAd === undefined
            ? "top-[var(--talk-top,6rem)] -mx-4 items-start px-4 pb-3 md:-mx-6 md:px-6"
            : "top-0 -mx-3 -mt-3 items-center rounded-t-lg px-3 py-2",
        )}
      >
        <div className="min-w-0">
          {onAd !== undefined ? (
            head === null || head.otherName === null ? null : (
              <p
                data-testid="conversation-head-name"
                className="truncate text-sm font-medium text-foreground"
              >
                {head.otherName}
              </p>
            )
          ) : head === null ? (
            <h2 className="truncate text-base font-semibold text-foreground">
              {t("messages.head.fallback")}
            </h2>
          ) : (
            <>
              <h2 className="min-w-0 text-base font-semibold text-foreground">
                {adLink(
                  "conversation-head-ad",
                  <span className="truncate">
                    {head.title === "" ? t("messages.head.fallback") : head.title}
                  </span>,
                  "inline-flex min-h-11 max-w-full items-center underline-offset-4 hover:underline",
                )}
              </h2>
              {head.otherName === null ? null : (
                <p
                  data-testid="conversation-head-name"
                  className="truncate text-sm text-muted-foreground"
                >
                  {head.otherName}
                </p>
              )}
            </>
          )}
        </div>
        <div className="space-y-2">
          {shop === undefined ? null : (
            <ConversationAssign
              key={`${shop.id}-${conversation}`}
              shop={shop.id}
              conversation={conversation}
              assignee={row?.assignee ?? null}
              onChanged={onChanged}
            />
          )}
          <ConversationMenu actions={actions} phone={phone} onAction={onAction} />
        </div>
      </header>
      {archiveFailure === undefined ? null : (
        <ActionFailure
          failure={archiveFailure.error}
          family={ARCHIVE_REFUSALS}
          testid="conversation-archive-failed"
          onRetry={() => void archive(archiveFailure.on)}
          steps={{
            nothingChanged: (
              <Button
                type="button"
                variant="outline"
                size="touch"
                data-testid="conversation-archive-reread"
                onClick={() => {
                  setArchiveFailure(undefined);
                  onChanged();
                }}
              >
                {t("common.retry")}
              </Button>
            ),
            conversationNotFound: allMessages,
          }}
        />
      )}
      {poll.status === "loading" ? (
        <LoadingState label={t("common.loading")} shape="rows" testid="conversation-loading" />
      ) : poll.status === "failed" ? (
        <FailureNotice {...failed} onRetry={poll.retry} exit={exit} testid="conversation-failed" />
      ) : (
        <>
          <FirstMessageNotice
            {...(actions.includes("report") ? { onReport: () => onAction("report") } : {})}
          />
          {poll.messages.length === 0 ? (
            <p data-testid="conversation-none" className="text-sm text-muted-foreground">
              {t("messages.none")}
            </p>
          ) : (
            <ol data-testid="conversation-messages" className="flex min-w-0 flex-col gap-2">
              {poll.messages.map((message) => {
                const own = message.at === null ? day : formatDate("day", message.at, language);
                const line = own !== day;
                day = own;
                return (
                  <Fragment key={message.seq}>
                    {line ? (
                      <li
                        data-testid="conversation-day"
                        className="py-1 text-center text-xs text-muted-foreground"
                      >
                        {own}
                      </li>
                    ) : null}
                    <MessageBubble message={message} seenSeq={poll.seenSeq} />
                  </Fragment>
                );
              })}
            </ol>
          )}
          {poll.error === undefined ? null : (
            <FailureNotice
              {...failed}
              onRetry={poll.retry}
              exit={exit}
              size="line"
              testid="conversation-poll-failed"
            />
          )}
          <div
            ref={end}
            data-testid="conversation-end"
            className={cn(
              "flex min-w-0 flex-col gap-3",
              // Clear of what stands over the end: the phone's bar, or the sheet's "More below".
              onAd === undefined
                ? "scroll-mb-[calc(var(--bottom-bar)+var(--bar-rise)+0.5rem)]"
                : "scroll-mb-16",
            )}
          >
            {poll.blockedByMe ? (
              <p data-testid="conversation-blocked" className="text-sm text-muted-foreground">
                {t("messages.blockedByMe")}
              </p>
            ) : !poll.open ? (
              <p
                data-testid="conversation-closed"
                className="flex flex-wrap items-center gap-x-3 text-sm text-muted-foreground"
              >
                <span>{closedWords(poll.closed, t, language) ?? t("messages.closed")}</span>
                {poll.closed === "listingNotAvailable" || onAd !== undefined
                  ? null
                  : adLink("conversation-closed-ad", t("messages.head.viewAd"), STEP_LINK)}
              </p>
            ) : (
              <>
                <MessageComposer
                  sending={sending}
                  enterSends={!phone}
                  failure={composerFailure}
                  onSend={send}
                  {...(role === "seller"
                    ? {
                        tools: (put: (words: string) => void) => (
                          <>
                            <Button
                              type="button"
                              variant="outline"
                              size="touch"
                              aria-haspopup="dialog"
                              data-testid="saved-replies-open"
                              onClick={() => {
                                setPicker((n) => n + 1);
                                setPickerOpen(true);
                              }}
                            >
                              {t("messages.saved.open")}
                            </Button>
                            {picker > 0 ? (
                              <Suspense fallback={null}>
                                <LazySavedRepliesPicker
                                  open={pickerOpen}
                                  onOpenChange={setPickerOpen}
                                  onPick={put}
                                />
                              </Suspense>
                            ) : null}
                          </>
                        ),
                      }
                    : {})}
                />
                {shop !== undefined && (members.data?.length ?? 0) > 1 ? (
                  <p data-testid="shop-message-privacy" className="text-xs text-muted-foreground">
                    {t("shop.messages.privacy")}
                  </p>
                ) : null}
              </>
            )}
          </div>
        </>
      )}
      {opened?.kind === "report" ? (
        <Suspense fallback={null}>
          <LazyReportMessageDialog
            key={opened.n}
            conversation={conversation}
            messages={poll.messages}
            blocked={poll.blockedByMe}
            listPath={listPath}
            open={dialogOpen}
            onOpenChange={setDialogOpen}
            onDone={acted}
          />
        </Suspense>
      ) : null}
      {opened?.kind === "block" || opened?.kind === "end" ? (
        <Suspense fallback={null}>
          <LazyConversationConfirm
            key={opened.n}
            kind={opened.kind}
            conversation={conversation}
            name={head?.otherName ?? null}
            listPath={listPath}
            open={dialogOpen}
            onOpenChange={setDialogOpen}
            onDone={acted}
          />
        </Suspense>
      ) : null}
    </div>
  );
}

export default ConversationView;
