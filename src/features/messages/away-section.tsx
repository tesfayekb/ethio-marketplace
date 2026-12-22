import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Suspense, useState } from "react";

import { Section } from "@/components/layout/section";
import { FailureNotice } from "@/components/shell/failure-notice";
import { Button } from "@/components/ui/button";
import { LoadingState } from "@/components/ui/loading-state";
import { useI18n } from "@/i18n";
import { offered } from "@/i18n/read-with-values";
import { formatDate } from "@/lib/format";
import { refusalCode } from "@/lib/refusal";
import { refreshAfterWrite } from "@/lib/refresh-after-write";

import { ActionFailure } from "./action-failure";
import { LazyAwayForm } from "./away-form-lazy";
import { SELLER_TOOLS_KEY } from "./message-keys";
import { endAway, readSellerTools } from "./messages-service";
import { AWAY_REFUSALS } from "./safety-refusals";

/**
 * LX1 part 2 (DEC-713) — SELLER SETTINGS' SECTION "AWAY MODE", between Notifications and Saved
 * replies, out of the seller's own tools (`my_seller_tools`, the read Saved replies shares). Off:
 * what it does and "Set time away". On: until when and whether the ads are hidden, "Change" and
 * "I'm back". The form arrives when opened. "I'm back" turns Away off at one tap and says so;
 * when Away had ended already the section reads itself again and draws what is true. An Away
 * whose day has passed reads as off.
 */
export function AwaySection() {
  const { t, tv, language } = useI18n();
  const client = useQueryClient();
  const tools = useQuery({ queryKey: SELLER_TOOLS_KEY, queryFn: readSellerTools, retry: false });
  const [form, setForm] = useState(false);
  const [ending, setEnding] = useState(false);
  const [failure, setFailure] = useState<unknown>(undefined);
  /** The line after "I'm back": whether the ads had been hidden. */
  const [welcome, setWelcome] = useState<"hidden" | "visible" | null>(null);

  const reread = () => refreshAfterWrite(client, { queryKey: SELLER_TOOLS_KEY });
  const away = tools.data?.away;
  const back = async () => {
    if (ending || away === undefined) return;
    setEnding(true);
    setFailure(undefined);
    try {
      await endAway();
      setWelcome(away.hide ? "hidden" : "visible");
    } catch (error) {
      // Away had ended already: nothing to say but what is true now.
      if (refusalCode(error) !== "nothingChanged") {
        setFailure(error);
        setEnding(false);
        return;
      }
    }
    await reread();
    setEnding(false);
  };

  return (
    <Section title={t("away.title")} testid="away-section" id="away">
      <div className="mt-4 min-w-0 space-y-3 text-sm">
        {tools.isPending ? (
          <LoadingState label={t("common.loading")} shape="rows" testid="away-loading" />
        ) : tools.isError || away === undefined ? (
          <FailureNotice
            error={tools.error}
            onRetry={() => void tools.refetch()}
            subject={t("away.loadError")}
            testid="away-read-failed"
          />
        ) : form ? (
          <Suspense
            fallback={
              <LoadingState label={t("common.loading")} shape="rows" testid="away-form-loading" />
            }
          >
            <LazyAwayForm
              current={away.on ? away : null}
              onCancel={() => setForm(false)}
              onDone={() => {
                setForm(false);
                setWelcome(null);
                void reread();
              }}
            />
          </Suspense>
        ) : (
          <>
            {welcome === null ? null : (
              <p role="status" data-testid="away-welcome" className="font-medium text-foreground">
                {t(welcome === "hidden" ? "away.welcome" : "away.welcomeVisible")}
              </p>
            )}
            {away.on && away.until !== null ? (
              <p data-testid="away-on" data-hide={away.hide ? "true" : "false"}>
                {tv(
                  away.hide ? "away.onHidden" : "away.onVisible",
                  offered({ date: formatDate("day", away.until, language) }),
                )}
              </p>
            ) : (
              <p data-testid="away-off" className="text-muted-foreground">
                {t("away.off")}
              </p>
            )}
            {failure === undefined ? null : (
              <ActionFailure
                failure={failure}
                family={AWAY_REFUSALS}
                testid="away-back-failed"
                onRetry={() => void back()}
              />
            )}
            <div className="flex flex-wrap gap-2">
              {away.on ? (
                <>
                  <Button
                    type="button"
                    variant="outline"
                    size="touch"
                    data-testid="away-change"
                    disabled={ending}
                    onClick={() => {
                      setFailure(undefined);
                      setForm(true);
                    }}
                  >
                    {t("away.change")}
                  </Button>
                  <Button
                    type="button"
                    size="touch"
                    data-testid="away-back"
                    disabled={ending}
                    onClick={() => void back()}
                  >
                    {t("away.back")}
                  </Button>
                </>
              ) : (
                <Button
                  type="button"
                  variant="outline"
                  size="touch"
                  data-testid="away-set"
                  onClick={() => {
                    setWelcome(null);
                    setForm(true);
                  }}
                >
                  {t("away.set")}
                </Button>
              )}
            </div>
          </>
        )}
      </div>
    </Section>
  );
}

export default AwaySection;
