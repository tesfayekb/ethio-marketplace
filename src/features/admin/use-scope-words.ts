import { useI18n } from "@/i18n";
import type { MarketScope } from "@/lib/market-scope";

/** A scope in one short line: "Every country", "Only: AA, BB", "Every country except: AA". */
export function useScopeWords(): (scope: MarketScope) => string {
  const { t, tv } = useI18n();
  return (scope) => {
    if (scope.mode === "every") return t("admin.markets.every");
    const list = scope.codes.join(", ");
    return scope.mode === "only"
      ? tv("admin.markets.onlyList", { list })
      : tv("admin.markets.exceptList", { list });
  };
}
