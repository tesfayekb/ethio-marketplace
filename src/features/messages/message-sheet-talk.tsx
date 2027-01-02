import { useQueryClient } from "@tanstack/react-query";
import { useCallback } from "react";

import { UNSEEN_NOTICES_KEY } from "@/features/notices/notice-keys";
import { refreshAfterWrite } from "@/lib/refresh-after-write";

import { ConversationView } from "./conversation-view";
import { MESSAGES_KEY } from "./message-keys";

/**
 * INC-1824 — THE TALK, ON THE AD ITSELF. A buyer has one conversation with a seller about an ad, so
 * the ad's own sheet shows it, earlier messages and box, in place of a link to another page. It is
 * the page's own view, drawn without the ad's title; a message sent or seen here has the inbox and
 * the unread marks read again, as on the page.
 */
export function MessageSheetTalk({
  conversation,
  onClose,
}: {
  conversation: string;
  /** Closes the sheet, where nothing more can be written in the talk. */
  onClose: () => void;
}) {
  const client = useQueryClient();
  const onChanged = useCallback(() => {
    void refreshAfterWrite(client, { queryKey: MESSAGES_KEY });
    void refreshAfterWrite(client, { queryKey: UNSEEN_NOTICES_KEY });
  }, [client]);
  return (
    <ConversationView
      key={conversation}
      conversation={conversation}
      head={null}
      listPath="/account/messages"
      role="buyer"
      onAd={onClose}
      onChanged={onChanged}
    />
  );
}

export default MessageSheetTalk;
