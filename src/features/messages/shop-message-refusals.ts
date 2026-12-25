import type { DoorFamily } from "@/lib/door-family";
export const SHOP_MESSAGE_REFUSALS = {
  words: {
    shopNotFound: "shop.refused.shopNotFound",
    twoStepRequired: "shop.refused.twoStepRequired",
    memberNotFound: "shop.refused.memberNotFound",
    conversationNotFound: "failure.gone",
    nothingChanged: "shop.refused.nothingChanged",
    badValue: "shop.refused.badValue",
  },
  generic: "messages.refused.generic",
} as const satisfies DoorFamily<{
  doors: "shop_conversations" | "conversation_assign";
  unreachable: {
    unknownDial: "a missing configured dial is a server failure drawn by FailureNotice";
  };
}>;
