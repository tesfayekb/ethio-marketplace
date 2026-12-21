import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { MessageSquareText } from "lucide-react";

import { FailureNotice } from "@/components/shell/failure-notice";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { ActionRow, PanelBody, PanelHeader } from "@/components/ui/dialog-parts-facade";
import { LoadingState } from "@/components/ui/loading-state";
import { useI18n } from "@/i18n";

import { SELLER_TOOLS_KEY } from "./message-keys";
import { readSellerTools } from "./messages-service";

/**
 * LX1 part 3 — THE SELLER'S SAVED REPLIES, PICKED BESIDE THE COMPOSER. A tap puts that text into
 * the composer, still editable; nothing is sent by itself. With none saved it says so and links to
 * Seller settings, where they are made. Fetched on the first opening, in Seller Centre only.
 */
export function SavedRepliesPicker({
  open,
  onOpenChange,
  onPick,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onPick: (words: string) => void;
}) {
  const { t } = useI18n();
  const tools = useQuery({ queryKey: SELLER_TOOLS_KEY, queryFn: readSellerTools, retry: false });
  const replies = tools.data?.replies ?? [];
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent bands phone="sheet" data-testid="saved-replies-picker">
        <PanelHeader icon={<MessageSquareText />}>
          <DialogTitle>{t("messages.saved.open")}</DialogTitle>
          <DialogDescription>{t("messages.saved.description")}</DialogDescription>
        </PanelHeader>
        <PanelBody end>
          {tools.isPending ? (
            <LoadingState label={t("common.loading")} shape="rows" testid="saved-replies-loading" />
          ) : tools.isError ? (
            <FailureNotice
              error={tools.error}
              onRetry={() => void tools.refetch()}
              subject={t("savedReplies.loadError")}
              testid="saved-replies-pick-failed"
            />
          ) : replies.length === 0 ? (
            <div data-testid="saved-replies-pick-none" className="space-y-2 text-sm">
              <p className="text-muted-foreground">{t("messages.saved.none")}</p>
              <Link
                to="/my-listings/settings"
                data-testid="saved-replies-pick-add"
                className="inline-flex min-h-11 items-center font-medium text-primary underline underline-offset-4"
              >
                {t("messages.saved.add")}
              </Link>
            </div>
          ) : (
            <ul data-testid="saved-replies-pick-list" className="flex min-w-0 flex-col gap-1">
              {replies.map((reply) => (
                <li key={reply.reply} className="min-w-0">
                  <ActionRow
                    icon={<MessageSquareText />}
                    data-testid="saved-replies-pick"
                    className="h-auto w-full"
                    onClick={() => {
                      onPick(reply.text);
                      onOpenChange(false);
                    }}
                  >
                    <span className="line-clamp-3 break-words whitespace-pre-wrap">
                      {reply.text}
                    </span>
                  </ActionRow>
                </li>
              ))}
            </ul>
          )}
        </PanelBody>
      </DialogContent>
    </Dialog>
  );
}

export default SavedRepliesPicker;
