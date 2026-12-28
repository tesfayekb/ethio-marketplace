import { useEffect, useState } from "react";

/**
 * STAGE 5, LANE L5C — A PRESS IS NEVER LOST (INC-2034): one made before the page knows who is
 * signed in waits for that answer and is carried out then, once.
 */
export function usePressWhenKnown(known: boolean, act: () => void): () => void {
  const [waiting, setWaiting] = useState(false);
  useEffect(() => {
    if (!known || !waiting) return;
    setWaiting(false);
    act();
  }, [known, waiting, act]);
  return () => (known ? act() : setWaiting(true));
}
