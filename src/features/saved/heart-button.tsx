import { useNavigate } from "@tanstack/react-router";
import { Heart } from "lucide-react";
import { useContext, useEffect, useState } from "react";

import { FailedMark } from "@/components/shell/failed-mark";
import { signInReturn } from "@/components/shell/sign-in-return";
import { ShellContext } from "@/components/shell-context";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/i18n";
import { loadOnce } from "@/lib/load-once";
import { reportOnDemandFailure } from "@/lib/on-demand-failure";
import { cn } from "@/lib/utils";

import { usePressWhenKnown } from "./press-when-known";
import { markOf, useHeartMark } from "./saved-marks";

const HEART_CALLS = loadOnce(() => import("./heart-act"));
const NOTICE = loadOnce(() => import("./heart-notice"));
const failed = (error: unknown) => reportOnDemandFailure("the heart on a card", error);

/**
 * STAGE 5, LANE L5C — THE HEART ON A CARD: 44 px at the picture's top-end corner, beside the
 * card's link and never inside it, so a tap never opens the ad. Signed in it fills at once; signed
 * out it goes to sign-in and the ad is saved on return to the same list.
 */
export function HeartButton({ publicId, title }: { publicId: string; title: string }) {
  const { t } = useI18n();
  const shell = useContext(ShellContext);
  const navigate = useNavigate();
  const viewerId = shell?.user?.id ?? null;
  const mark = useHeartMark(viewerId, publicId);
  useEffect(() => {
    if (viewerId === null || !window.location.hash.startsWith("#save-")) return;
    HEART_CALLS.load().then(({ saveOnReturn }) => saveOnReturn(viewerId), failed);
  }, [viewerId]);
  const [notice, setNotice] = useState(() => NOTICE.ready());
  const refused = mark.refusal !== null;
  useEffect(() => {
    if (refused) NOTICE.load().then((loaded) => setNotice(() => loaded), failed);
  }, [refused]);
  const press = usePressWhenKnown(shell?.authLoading === false, () => {
    if (viewerId === null) {
      const { pathname, search } = window.location;
      const back = signInReturn(`${pathname}${search}#save-${publicId}`);
      void navigate({ to: "/auth", search: back });
      return;
    }
    if (!markOf(publicId).busy)
      HEART_CALLS.load().then(({ pressHeart }) => pressHeart(viewerId, publicId), failed);
  });
  if (shell === null) return null;
  const saved = mark.saved === true;
  const { failed: unread } = mark;

  return (
    <>
      <Button
        type="button"
        bare
        data-testid="listing-card-heart"
        data-state={
          viewerId === null
            ? "signedOut"
            : mark.saved === null
              ? "unknown"
              : saved
                ? "saved"
                : "unsaved"
        }
        aria-pressed={saved}
        aria-label={`${t(saved ? "adPage.save.remove" : "adPage.save.add")}: ${title}${unread === null ? "" : `. ${t(unread.words)}`}`}
        className="absolute end-0 top-0 z-10 flex size-11 items-start justify-end p-1.5 text-foreground"
        onClick={press}
      >
        <span
          className={cn(
            "relative flex size-7 items-center justify-center rounded-full border border-card-rule bg-card/90",
            saved && "text-destructive",
          )}
        >
          <Heart aria-hidden="true" className="size-4" fill={saved ? "currentColor" : "none"} />
          {unread === null ? null : (
            <FailedMark
              testId="listing-card-heart-failed"
              reason={unread.reason}
              diagnostic={unread.diagnostic}
            />
          )}
        </span>
      </Button>
      {mark.refusal === null || viewerId === null || notice === null ? null : (
        <notice.HeartNotice viewerId={viewerId} publicId={publicId} refusal={mark.refusal} />
      )}
    </>
  );
}
