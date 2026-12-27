import { CutText } from "@/components/ui/cut-text";
import { useI18n } from "@/i18n";
import { formatCountryName } from "@/lib/reader-locale";

/** lovable-lx6 (item 4) — the markets a topic or an answer is shown in, by name; none is "Every market". */
export function MarketNames({ codes }: { codes: readonly string[] }) {
  const { t, language } = useI18n();
  return codes.length === 0 ? (
    <>{t("admin.inbox.topics.everyMarket")}</>
  ) : (
    <CutText text={codes.map((code) => formatCountryName(code, language)).join(", ")} />
  );
}

export default MarketNames;
