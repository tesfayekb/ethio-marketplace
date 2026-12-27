import { useQuery } from "@tanstack/react-query";

import { useShell } from "@/components/shell-context";
import { useI18n } from "@/i18n";

import { HELP_ANSWERS_KEY, readHelpPage } from "./contact-service";

/**
 * lovable-lx6 (item 1) — Help's ONE read: the topics with their answers, in the page's language
 * and the viewing market. The topics, a topic's answers and the search all draw it; with no topic
 * the form opens at once.
 */
export function useHelpAnswers() {
  const { language } = useI18n();
  const { locationCountry } = useShell();
  return useQuery({
    queryKey: [...HELP_ANSWERS_KEY, language, locationCountry],
    queryFn: () => readHelpPage(language, locationCountry),
    retry: false,
  });
}
export type HelpAnswers = ReturnType<typeof useHelpAnswers>;
