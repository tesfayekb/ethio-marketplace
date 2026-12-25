import { Link } from "@tanstack/react-router";

import { useI18n, type MessageKey } from "@/i18n";
import { readRefusal, refusalText } from "@/lib/refusal";
import { cn } from "@/lib/utils";

import { CONTACT_REFUSALS } from "./ad-page-refusals";
import {
  telegramHref,
  telHref,
  whatsappHref,
  type ContactChannel,
  type ContactState,
} from "./contact";

const CHANNEL_LABEL: Readonly<Record<ContactChannel, MessageKey>> = {
  phone: "post.who.channel.phone",
  phone2: "post.who.channel.phone2",
  telegram: "post.who.channel.telegram",
  whatsapp: "post.who.channel.whatsapp",
};

/**
 * DEC-722 — THE ONE MARK "Preferred", beside the way the seller wants to be reached first: in the
 * block's and the sheet's lists here and in the previews' rows (listing-detail.tsx).
 */
export function PreferredMark({ testid }: { testid: string }) {
  const { t } = useI18n();
  return (
    <span
      data-testid={testid}
      className="rounded-sm bg-muted px-1.5 py-0.5 text-xs font-medium text-foreground"
    >
      {t("adPage.contact.preferred")}
    </span>
  );
}

/**
 * LX1 part 2 — THE ONE LIST OF A SELLER'S CONTACT CHANNELS, for the ad page's contact block and
 * the message sheet's "Other ways to reach the seller": one row a channel, its name and, once the
 * reveal answered, its value as the link that channel opens (a call, Telegram, WhatsApp). The two
 * places differ only in their test ids (`rowTestId`, `idPrefix`), so both can be on the page.
 */
export function ContactChannels({
  channels,
  revealed,
  whatsappText,
  ink,
  rowTestId,
  idPrefix,
  preferred = null,
  messagesRowTestId,
}: {
  channels: readonly ContactChannel[];
  /** The revealed values, or null before the reveal. */
  revealed: Partial<Record<ContactChannel, string>> | null;
  whatsappText: string;
  /** The links' ink (the ad page's accent). */
  ink: string;
  rowTestId: string;
  idPrefix: string;
  /** DEC-722 — the channel the seller put first: listed first, with the mark. */
  preferred?: ContactChannel | null;
  /**
   * DEC-722 — given where the seller prefers Messages and the market has them on: a first row
   * "Messages on ethio.com" with the mark, under this id (never a channel row's).
   */
  messagesRowTestId?: string;
}) {
  const { t } = useI18n();
  const first = preferred !== null && channels.includes(preferred) ? preferred : null;
  const ordered =
    first === null ? channels : [first, ...channels.filter((channel) => channel !== first)];
  return (
    <ul className="divide-y divide-border text-sm">
      {messagesRowTestId === undefined ? null : (
        <li
          data-testid={messagesRowTestId}
          className="flex min-h-11 flex-wrap items-center gap-x-3 gap-y-1 py-2"
        >
          <span className="text-foreground">{t("post.who.channel.messages")}</span>
          <PreferredMark testid={`${messagesRowTestId}-preferred`} />
        </li>
      )}
      {ordered.map((channel) => {
        const value = revealed?.[channel];
        const shown = typeof value === "string" && value !== "" ? value : null;
        const href =
          shown === null
            ? null
            : channel === "telegram"
              ? telegramHref(shown)
              : channel === "whatsapp"
                ? whatsappHref(shown, whatsappText)
                : telHref(shown);
        return (
          <li
            key={channel}
            data-testid={rowTestId}
            data-channel={channel}
            className="flex min-h-11 flex-wrap items-center gap-x-3 gap-y-1 py-2"
          >
            <span
              className="me-auto flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1 text-foreground"
              data-testid={`${rowTestId}-label`}
            >
              {t(CHANNEL_LABEL[channel])}
              {channel === first ? <PreferredMark testid={`${rowTestId}-preferred`} /> : null}
            </span>
            {shown !== null ? (
              href !== null ? (
                <a
                  data-testid={`${idPrefix}-${channel}`}
                  href={href}
                  {...(channel === "telegram" || channel === "whatsapp"
                    ? { target: "_blank", rel: "noopener" }
                    : {})}
                  className={cn("underline underline-offset-4", ink)}
                >
                  {shown}
                </a>
              ) : (
                <span data-testid={`${idPrefix}-${channel}`} className="text-foreground">
                  {shown}
                </span>
              )
            ) : null}
          </li>
        );
      })}
    </ul>
  );
}

/**
 * LX1 part 2 (INC-1695) — A REFUSED REVEAL'S LINE, through the one refusal reader in the contact
 * family's words (CONTACT_REFUSALS), for the block and the sheet alike: the two ceilings (the
 * dial with its time), an ad gone, reveals paused, and the viewer's own strike holding contacts
 * (`contactHeld`), which adds the way to Account's standing card. Anything else is the family's
 * "could not be loaded".
 */
export function ContactRefusalLine({
  state,
  testid,
}: {
  state: Extract<ContactState, { kind: "refused" }>;
  testid: string;
}) {
  const { t, language } = useI18n();
  // A reason the family has no words for (the reveal's own "could not be loaded") reads its generic.
  const code = state.until === undefined ? state.reason : `${state.reason}:${state.until}`;
  const read = readRefusal(code, CONTACT_REFUSALS);
  return (
    <p
      role="status"
      data-testid={testid}
      data-reason={state.reason}
      className="flex flex-wrap items-center gap-x-3 text-sm text-destructive"
    >
      <span className="min-w-0">{refusalText(read, t, undefined, language)}</span>
      {state.reason === "contactHeld" ? (
        <Link
          to="/account"
          data-testid={`${testid}-standing`}
          className="inline-flex min-h-11 items-center font-medium text-primary underline underline-offset-4"
        >
          {t("adPage.contact.heldStep")}
        </Link>
      ) : null}
    </p>
  );
}
