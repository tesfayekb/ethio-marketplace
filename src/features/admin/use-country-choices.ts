import { useI18n } from "@/i18n";
import { formatCountryName } from "@/lib/reader-locale";

import { useCountries } from "./users/use-admin-users";

/**
 * LWM part 2 — the open countries as a FieldSelect takes them: the choices, their own read (INC-1279)
 * and its words. Every staff list of countries spreads this, so none says a loading or a failed read
 * in its own way.
 */
export function useCountryChoices() {
  const { t, language } = useI18n();
  const countries = useCountries();
  return {
    options: (countries.data ?? []).map((country) => ({
      value: country.code,
      label: `${formatCountryName(country.code, language)} (${country.code})`,
    })),
    read: {
      isLoading: countries.isLoading,
      error: countries.error,
      onRetry: () => void countries.refetch(),
    },
    loadingLabel: t("admin.translations.add.countriesLoading"),
    subject: t("admin.countries.error"),
  };
}
