import { useQuery } from "@tanstack/react-query";

import { useI18n } from "@/i18n";

import { HELP_ANSWERS_KEY, readHelpAnswers } from "./contact-service";

/** The page's one read of the answers: the questions draw it, and with none the form opens at once. */
export function useHelpAnswers() {
  const { language } = useI18n();
  return useQuery({
    queryKey: [...HELP_ANSWERS_KEY, language],
    queryFn: () => readHelpAnswers(language),
    retry: false,
  });
}
export type HelpAnswers = ReturnType<typeof useHelpAnswers>;
