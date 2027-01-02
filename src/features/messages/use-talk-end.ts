import { useCallback, useEffect, useRef, type RefObject } from "react";

/**
 * INC-1825 — A TALK OPENS AT ITS END. The newest message and the box to write in are what a person
 * comes for, so the first time a conversation is drawn its end is brought into view, in the page or
 * in the sheet that holds it; a talk that fits moves nothing (`nearest`). A message that arrives
 * later brings the end along only for a reader who stands there: one who has gone up to read an
 * earlier message is never pulled away. What the person sends always does (`toEnd`).
 */
export function useTalkEnd(
  end: RefObject<HTMLElement | null>,
  ready: boolean,
  count: number,
): () => void {
  const atEnd = useRef(true);
  const opened = useRef(false);
  const toEnd = useCallback(() => {
    end.current?.scrollIntoView({ block: "nearest" });
  }, [end]);

  useEffect(() => {
    const node = end.current;
    if (!ready || node === null || typeof IntersectionObserver === "undefined") return;
    const watch = new IntersectionObserver((seen) => {
      atEnd.current = seen.at(-1)?.isIntersecting ?? atEnd.current;
    });
    watch.observe(node);
    return () => watch.disconnect();
  }, [end, ready]);

  // Told of the count after it is drawn: the watcher still holds where the reader stood before it.
  useEffect(() => {
    if (!ready || (opened.current && !atEnd.current)) return;
    opened.current = true;
    toEnd();
  }, [ready, count, toEnd]);

  return toEnd;
}
