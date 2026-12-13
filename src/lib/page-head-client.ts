import { offered, type Translate } from "@/i18n/read-with-values";
import type { MessageKey } from "@/i18n/types";
import { titleMark } from "@/lib/title-mark";

/** INC-990: the sole re-title effect, downloaded only for an applied non-base catalogue. */
let read: Translate;
let observer: MutationObserver | undefined;
export function applyPageHead(words: Translate): void {
  read = words;
  const update = () => {
    const intent = document.head.querySelector<HTMLMetaElement>('meta[name="ethio-head"]');
    if (!intent) return;
    const [titleKey, descriptionKey, nameKey, rawName] = JSON.parse(intent.content) as [
      MessageKey,
      MessageKey | null,
      MessageKey | null,
      string | null,
    ];
    const name = nameKey ? read.t(nameKey) : (rawName ?? "");
    for (const [property, key] of [
      ["og:title", titleKey],
      ["og:description", descriptionKey],
    ] as const) {
      if (!key) continue;
      const meta = document.head.querySelector<HTMLMetaElement>(`meta[property="${property}"]`);
      const text = read.tv(key, offered({ name }));
      if (!meta || text === undefined) continue;
      if (meta.content !== text) meta.content = text;
      if (property === "og:title") {
        // LB — the tab's mark ("(n) ", src/lib/title-mark.ts) leads the one title write.
        const title = `${titleMark() ?? ""}${text}`;
        if (document.title !== title) document.title = title;
      } else {
        const description = document.head.querySelector<HTMLMetaElement>(
          'meta[name="description"]',
        );
        if (description && description.content !== text) description.content = text;
      }
    }
  };
  observer ??= new MutationObserver(update);
  observer.observe(document.head, {
    childList: true,
    subtree: true,
    attributes: true,
    characterData: true,
  });
  update();
}
