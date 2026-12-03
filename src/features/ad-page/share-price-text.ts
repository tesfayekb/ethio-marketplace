import { priceLine, type PriceLineInput } from "@/features/posting/price-line";
import type { Translate } from "@/i18n/read-with-values";

/**
 * D201 §10 — the share sheet's price line, one rule for the buyer's page and
 * the seller's own ad page: no amount, or a contact or free price, means no
 * price in the share text; otherwise the ad's price line.
 */
export function sharePriceText(
  price: PriceLineInput,
  words: Translate,
  language: string,
): string | null {
  if (price.amount === null || price.mode === "contact" || price.mode === "free") return null;
  return priceLine(price, words, words.t("price.contact"), language);
}
