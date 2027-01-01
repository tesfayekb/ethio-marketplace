import { useState } from "react";

import { Button } from "@/components/ui/button";
import type { SavedCard } from "@/features/ad-page/save";
import { priceLine, storedUnitNoun } from "@/features/posting/price-line";
import { usePriceUnitLabels } from "@/features/posting/use-price-unit-labels";
import { useI18n } from "@/i18n";

import { SavedNoteForm } from "./saved-note-form";

/**
 * STAGE 5, LANE L5C — WHAT THE SAVER KEEPS under a saved ad: the price of the day it was saved,
 * while today's is another, and a private note, written in its place.
 */
export function SavedKeep({
  card,
  onNote,
}: {
  card: Extract<SavedCard, { available: true }>;
  onNote: (note: string | null) => void;
}) {
  const { t, tv, language } = useI18n();
  const [writing, setWriting] = useState(false);
  const then = card.savedPrice;
  const moved =
    then !== null &&
    card.priceMode === "fixed" &&
    (then.amount !== card.priceAmount || then.currency !== card.priceCurrency);
  // The kept price is for the same thing as today's, so it names the same unit; the unit words load
  // only when a kept price with a unit is drawn.
  const unitLabels = usePriceUnitLabels(moved && card.priceUnit !== null);

  return (
    <>
      {moved ? (
        <p data-testid="saved-price-then" className="text-xs text-muted-foreground">
          {tv("account.saved.priceThen", {
            price: priceLine(
              {
                mode: "fixed",
                amount: then.amount,
                currency: then.currency,
                period: card.pricePeriod,
                bp: null,
                unit: storedUnitNoun(card.priceUnit, card.priceUnitText, unitLabels, language),
              },
              { t, tv },
              t("price.contact"),
              language,
            ),
          })}
        </p>
      ) : null}
      {writing && typeof card.publicId === "string" ? (
        <SavedNoteForm
          publicId={card.publicId}
          note={card.note ?? ""}
          onDone={(note) => {
            if (note !== undefined) onNote(note);
            setWriting(false);
          }}
        />
      ) : (
        <>
          {card.note === null ? null : (
            <p
              data-testid="saved-note"
              className="text-sm break-words whitespace-pre-wrap text-foreground"
            >
              {card.note}
            </p>
          )}
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="h-auto min-h-11 self-start px-0 text-start whitespace-normal hover:bg-transparent"
            data-testid="saved-note-open"
            onClick={() => setWriting(true)}
          >
            {t(card.note === null ? "account.saved.note.add" : "account.saved.note.edit")}
          </Button>
        </>
      )}
    </>
  );
}
