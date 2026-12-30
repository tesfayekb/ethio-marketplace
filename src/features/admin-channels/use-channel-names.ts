import { useCountryTree } from "@/components/shell/location-data";
import { useCategoryTree } from "@/features/categories/category-tree";
import { useI18n } from "@/i18n";
import { entityName } from "@/i18n/entity";
import { formatCountryName } from "@/lib/reader-locale";

/**
 * lovable-lx6 (item 6) — THE NAMES A CHANNEL'S ROW SHOWS: its market by the country's name, its
 * category by the tree's node (a translated row wins) and "All" without one. A category the tree
 * does not hold is said by its id's plain form, never nothing.
 */
export function useChannelNames() {
  const { t, language, entities } = useI18n();
  const { tree } = useCategoryTree({ market: null });
  const marketName = (code: string) => formatCountryName(code, language);
  const categoryName = (id: string | null) => {
    if (id === null) return t("admin.channels.allCategories");
    const node = tree.byId.get(id);
    return node === undefined
      ? id
      : entityName("category", { id: node.id, nameEn: node.nameEn, nameAm: node.nameAm }, entities);
  };
  return { marketName, categoryName, tree };
}

/**
 * The places of one market, by id, for a channel's place: the market's own tree (read once for a
 * market and shared). A place the tree does not hold, or a tree not read yet, is its id's plain form.
 */
export function usePlaceNames(country: string | null) {
  const { entities } = useI18n();
  const { nodes, loadedCountry } = useCountryTree(country);
  const places = loadedCountry === country ? nodes : [];
  const placeName = (id: string) => {
    const node = places.find((one) => one.id === id);
    return node === undefined
      ? id
      : entityName(
          "location",
          { id: node.id, nameEn: node.nameEn ?? node.slug, nameAm: null },
          entities,
        );
  };
  return { places, placeName };
}
