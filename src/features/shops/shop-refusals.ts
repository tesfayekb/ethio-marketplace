import type { DoorFamily } from "@/lib/door-family";

/** Every shop caller uses the one refusal reader; owed acceptance is handled by certifyRefusal. */
export const SHOP_REFUSALS = {
  words: {
    conversationNotFound: "failure.gone",
    shopNotFound: "shop.refused.shopNotFound",
    memberNotFound: "shop.refused.memberNotFound",
    twoStepRequired: "shop.refused.twoStepRequired",
    codeUnknown: "shop.refused.codeUnknown",
    membersFull: "shop.refused.membersFull",
    ownerStays: "shop.refused.ownerStays",
    shopExists: "shop.refused.shopExists",
    shopSuspended: "shop.refused.shopSuspended",
    featureOff: "shop.refused.featureOff",
    noPublicName: "messages.refused.noPublicName",
    nothingChanged: "shop.refused.nothingChanged",
    badValue: "shop.refused.badValue",
  },
  generic: "shop.refused.generic",
} as const satisfies DoorFamily<{
  doors:
    | "my_shops"
    | "shop_open"
    | "join_code_make"
    | "shop_members"
    | "shop_member_preview"
    | "shop_member_add"
    | "shop_member_role_set"
    | "shop_member_remove"
    | "shop_leave"
    | "shop_state_set"
    | "shop_activity"
    | "shop_conversations"
    | "conversation_assign";
  unreachable: {
    acceptanceRequired: "every open, code and add caller routes an owed acceptance through certifyRefusal before drawing failure";
    unknownDial: "a missing configured dial is a server failure, drawn by FailureNotice";
  };
}>;
