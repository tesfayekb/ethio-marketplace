import type { ConversationMessage } from "./messages-service";

/** The other person's delivered messages, newest first: the ones the door lets a person report. */
export function reportable(messages: readonly ConversationMessage[]): ConversationMessage[] {
  return messages
    .filter(
      (message) =>
        !message.mine &&
        message.ours !== true &&
        message.state === "delivered" &&
        message.body !== null,
    )
    .sort((a, b) => b.seq - a.seq);
}
