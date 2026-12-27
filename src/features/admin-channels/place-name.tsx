import { CutText } from "@/components/ui/cut-text";
import { useI18n } from "@/i18n";

import { usePlaceNames } from "./use-channel-names";

/** lovable-lx6 (item 6) — a channel's place by name, or "The whole market" when it names none. */
export function PlaceName({ country, place }: { country: string; place: string | null }) {
  const { t } = useI18n();
  const { placeName } = usePlaceNames(place === null ? null : country);
  return place === null ? (
    <>{t("admin.channels.wholeMarket")}</>
  ) : (
    <CutText text={placeName(place)} />
  );
}

export default PlaceName;
