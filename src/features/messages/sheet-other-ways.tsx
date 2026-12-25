import { Button } from "@/components/ui/button";
import { ContactChannels, ContactRefusalLine } from "@/features/ad-page/contact-channels";
import type { ContactChannel, ContactState } from "@/features/ad-page/contact";
import { useI18n } from "@/i18n";

const CHANNEL_ORDER: readonly ContactChannel[] = ["phone", "phone2", "telegram", "whatsapp"];

/**
 * LX1 part 2 (DEC-658) — "OTHER WAYS TO REACH THE SELLER", under the message sheet's rule: one
 * button reveals the contacts through the door the contact block calls and lists them by the same
 * list (a preferred channel first with its mark, DEC-722); a seller who shows none says so.
 */
export function SheetOtherWays({
  contact,
  onReveal,
  offered,
  whatsappText,
  preferred,
}: {
  /** The sheet's own reveal of the seller's contacts: its state and its tap. */
  contact: ContactState;
  onReveal: () => void;
  /** DEC-721 — whether the seller shows any channel; with none there is nothing to reveal. */
  offered: boolean;
  whatsappText: string;
  preferred: ContactChannel | null;
}) {
  const { t } = useI18n();
  const revealed = contact.kind === "revealed" ? contact.channels : null;
  const channels =
    revealed === null
      ? []
      : CHANNEL_ORDER.filter((channel) => (revealed[channel] ?? "").trim() !== "");
  return (
    <section
      aria-labelledby="message-sheet-others"
      data-testid="message-sheet-others"
      className="space-y-2 border-t border-border pt-4"
    >
      <h3 id="message-sheet-others" className="text-sm font-semibold text-foreground">
        {t("messages.sheet.others")}
      </h3>
      {!offered || contact.kind === "revealed" ? (
        channels.length === 0 ? (
          <p data-testid="message-sheet-no-contacts" className="text-sm text-muted-foreground">
            {t("messages.sheet.noContacts")}
          </p>
        ) : (
          <ContactChannels
            channels={channels}
            revealed={revealed}
            whatsappText={whatsappText}
            ink="text-primary"
            rowTestId="message-sheet-channel"
            idPrefix="message-sheet-contact"
            preferred={preferred}
          />
        )
      ) : (
        <Button
          type="button"
          variant="outline"
          size="touch"
          data-testid="message-sheet-show-contacts"
          disabled={contact.kind === "loading"}
          onClick={onReveal}
        >
          {t("messages.sheet.showContacts")}
        </Button>
      )}
      {contact.kind === "refused" ? (
        <ContactRefusalLine state={contact} testid="message-sheet-contact-refusal" />
      ) : null}
    </section>
  );
}

export default SheetOtherWays;
