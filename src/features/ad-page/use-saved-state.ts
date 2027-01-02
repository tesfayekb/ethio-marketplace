import { useEffect, useRef, useState } from "react";

import { listingViewerState, type SaveAnswer } from "./save";

/**
 * INC-1203: saved belongs to one viewer/ad; a write supersedes earlier reads.
 * INC-1191 (F1-7a): the one signed-in read also says whether the viewer is the ad's
 * seller (`owner`). It is false until the read answers and for a signed-out visitor,
 * and a read that failed stays unknown (`saved: null`, `owner: false`) — the page then
 * offers what it always did, says why Save waits (`failure`, INC-1278) and `askAgain` reads it once more;
 * the door still refuses a seller's own Save.
 */
export function useSavedState(viewerId: string | null, publicId: string, initialCount: number) {
  const [state, setState] = useState<{
    viewerId: string | null;
    publicId: string;
    saved: boolean | null;
    owner: boolean;
    count: number;
    failure: unknown;
  } | null>(null);
  const [attempt, setAttempt] = useState(0);
  const sequence = useRef(0);

  useEffect(() => {
    let active = true;
    const asked = ++sequence.current;
    setState({
      viewerId,
      publicId,
      saved: viewerId === null ? false : null,
      owner: false,
      count: initialCount,
      failure: null,
    });
    if (viewerId !== null) {
      const settle = (saved: boolean | null, owner: boolean, failure: unknown) => {
        if (active && sequence.current === asked) {
          setState({ viewerId, publicId, saved, owner, count: initialCount, failure });
        }
      };
      listingViewerState(publicId).then(
        (answer) => settle(answer.saved, answer.owner, null),
        (error: unknown) => settle(null, false, error),
      );
    }
    return () => {
      active = false;
      sequence.current += 1;
    };
  }, [viewerId, publicId, initialCount, attempt]);

  const current = state?.viewerId === viewerId && state.publicId === publicId ? state : null;
  const beginWrite = () => {
    const written = ++sequence.current;
    return (answer: SaveAnswer) => {
      if (answer.ok && sequence.current === written) {
        // A saved write is the answer of a viewer who is not the seller (the door refuses the seller).
        setState({
          viewerId,
          publicId,
          saved: answer.saved,
          owner: false,
          count: answer.count,
          failure: null,
        });
      }
    };
  };

  return {
    saved: current?.saved ?? null,
    owner: current?.owner ?? false,
    count: current?.count ?? initialCount,
    /** Why the state is unknown; null while it is read and once it answered. */
    failure: current?.failure ?? null,
    askAgain: () => setAttempt((n) => n + 1),
    beginWrite,
  };
}
