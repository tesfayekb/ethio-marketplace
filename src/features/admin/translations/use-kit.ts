import { useQuery } from "@tanstack/react-query";

import { readKit } from "./kit-service";
import { ADMIN_TRANSLATIONS_KEY } from "./use-translations";

/** LTR-1 — one language's kit, read on demand by the kit panel alone. */
export function kitQueryKey(lang: string) {
  return [...ADMIN_TRANSLATIONS_KEY, "kit", lang] as const;
}

export function useKit(lang: string, enabled: boolean) {
  return useQuery({ queryKey: kitQueryKey(lang), queryFn: () => readKit(lang), enabled });
}
