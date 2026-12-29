import { withAdTranslation, adPageView, adTranslationOf } from "@/features/ad-page/public-listing";
import type { PublicListingDoc } from "@/features/ad-page/public-listing";
import { adFacts } from "@/features/posting/ad-facts";
import type { CatalogScope } from "@/features/posting/catalog-scope";
import { priceLine } from "@/features/posting/price-line";
import type { useI18n } from "@/i18n";
import { entityName } from "@/i18n/entity";
import { formatDate } from "@/lib/format";

export type CompareGroup = "price" | "facts" | "more" | "seller";
export interface CompareRow {
  key: string;
  group: CompareGroup;
  label: string;
  /** One an ad, in the ads' order; null: the ad does not say. */
  cells: (string | null)[];
}

type Words = Pick<ReturnType<typeof useI18n>, "t" | "tv" | "language" | "entities">;

/** An ad as the reader sees it on its own page: its checked translation in place of its words. */
export function shownDoc(doc: PublicListingDoc, language: string): PublicListingDoc {
  const translation = adTranslationOf(doc, language);
  return translation === null ? doc : withAdTranslation(doc, translation);
}

/**
 * The category's own order of its questions, from ads that each hold only the ones they answer: a
 * question the order does not know yet stands right after the one before it in its own ad.
 */
export function categoryOrder(ads: readonly (readonly string[])[]): string[] {
  const order: string[] = [];
  for (const ids of [...ads].sort((a, b) => b.length - a.length)) {
    let next = 0;
    for (const id of ids) {
      const at = order.indexOf(id);
      if (at === -1) order.splice(next, 0, id);
      next = (at === -1 ? next : at) + 1;
    }
  }
  return order;
}

/**
 * STAGE 5, LANE L5K — THE COMPARISON'S ROWS: the price; the category's questions that are its
 * filters, then its others, in the category's own order (a question none of the ads answers draws
 * no row); then the seller and the place. The answers are read by the ad page's own reader
 * (ad-facts.ts), so a comparison never says other than the ad.
 */
export function compareRows(
  docs: readonly PublicListingDoc[],
  words: Words,
  scope: CatalogScope,
): CompareRow[] {
  const { t, tv, language, entities } = words;
  const ads = docs.map((doc) => {
    const view = adPageView(doc, language);
    return { doc, view, answers: adFacts(view, words, scope) };
  });

  const facts = new Map<string, CompareRow & { filter: boolean }>();
  ads.forEach(({ answers }, at) => {
    for (const fact of answers.facts) {
      const row = facts.get(fact.attributeId) ?? {
        key: fact.attrKey,
        group: "facts" as const,
        label: answers.label(fact),
        cells: ads.map(() => null),
        filter: fact.isFilterable,
      };
      row.cells[at] = answers.value(fact);
      facts.set(fact.attributeId, row);
    }
  });
  const order = categoryOrder(
    ads.map(({ answers }) => answers.facts.map((fact) => fact.attributeId)),
  );
  const inOrder = order.flatMap((id) => facts.get(id) ?? []);
  const plain = ({ filter, ...row }: CompareRow & { filter: boolean }): CompareRow => ({
    ...row,
    group: filter ? "facts" : "more",
  });

  const row = (
    key: string,
    group: CompareGroup,
    label: string,
    cell: (ad: (typeof ads)[number]) => string | null,
  ): CompareRow => ({ key, group, label, cells: ads.map(cell) });

  return [
    row("price", "price", t("compare.row.price"), ({ view }) =>
      priceLine(
        {
          mode: view.priceMode,
          amount: view.priceAmount,
          currency: view.priceCurrency,
          period: view.pricePeriod,
          bp: view.priceBp ?? null,
          unit: view.basisLabel ?? null,
        },
        { t, tv },
        t("price.contact"),
        language,
      ),
    ),
    row("negotiable", "price", t("price.negotiable"), ({ view }) =>
      t(view.priceNegotiable ? "post.review.yes" : "post.review.no"),
    ),
    ...inOrder.filter((fact) => fact.filter).map(plain),
    ...inOrder.filter((fact) => !fact.filter).map(plain),
    row("place", "seller", t("compare.row.place"), ({ doc }) => {
      const names = doc.places.list.map((held) =>
        entityName(
          "location",
          { id: held.id, nameEn: held.name_en, nameAm: held.name_am },
          entities,
        ),
      );
      return names.length === 0 ? null : names.join(", ");
    }),
    row("posted", "seller", t("compare.row.posted"), ({ doc }) =>
      doc.published_at === null ? null : formatDate("day", doc.published_at, language),
    ),
    row("seller", "seller", t("compare.row.seller"), ({ doc }) =>
      doc.seller.business_name !== null
        ? tv("compare.seller.business", { name: doc.seller.business_name })
        : t("compare.seller.private"),
    ),
    row("since", "seller", t("compare.row.since"), ({ doc }) =>
      doc.seller.member_since === null
        ? null
        : formatDate("day", doc.seller.member_since, language),
    ),
  ];
}

/** Whether the ads differ in a row: what "Only differences" keeps. */
export const differs = (row: CompareRow): boolean => new Set(row.cells).size > 1;
