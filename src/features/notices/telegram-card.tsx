import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Send } from "lucide-react";
import { useId, useRef, useState, type ReactNode } from "react";

import { Section } from "@/components/layout/section";
import { FailureNotice } from "@/components/shell/failure-notice";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { PanelBody, PanelFooter, PanelHeader } from "@/components/ui/dialog-parts-facade";
import { useI18n } from "@/i18n";
import { formatDate } from "@/lib/format";
import { readRefusal, refusalText, type RefusalRead } from "@/lib/refusal";
import { refreshAfterWrite } from "@/lib/refresh-after-write";
import { safeHref } from "@/lib/safe-href";

import { TELEGRAM_REFUSALS } from "./notice-refusals";
import {
  NOTICE_PREFS_KEY,
  TELEGRAM_KEY,
  readTelegram,
  startTelegramLink,
  unlinkTelegram,
} from "./notices-service";

/**
 * lovable-lx6 (item 5) — THE TELEGRAM CARD, above a Settings page's list of notices (`my_telegram`).
 * It is drawn only while Telegram notices are open on the site with a bot set, or while the
 * person's link stands (so a link is never left without its Disconnect); while the read is out it
 * draws nothing, and a failed read says so with Retry. It never depends on the notice settings'
 * own read: a page with no kind of notice still draws it.
 *
 * NOT LINKED: "Connect Telegram" asks `telegram_link_start` and opens the answered address ONCE,
 * in a new tab that cannot reach this page (`noopener`). The address carries the link's code: it
 * is opened and dropped, never drawn, kept or logged; only the instant it stops working is kept,
 * for the sentence. "I pressed Start" reads the link again. While the address is on its way no
 * button of the card answers a second press.
 * LINKED: "Connected since {date}" and Disconnect, behind its confirm (`telegram_unlink`); the
 * notice settings read again, so each kind's Telegram switch leaves with the link.
 * A refusal is said through the one refusal reader: `notOpen` in its own words, the dial with
 * when to try again.
 */
export function TelegramCard() {
  const { t, tv, language } = useI18n();
  const client = useQueryClient();
  const heading = useId();
  const link = useQuery({ queryKey: TELEGRAM_KEY, queryFn: readTelegram, retry: false });
  /** The instant the address asked for stops working; null before any was asked. */
  const [until, setUntil] = useState<string | null>(null);
  const [starting, setStarting] = useState(false);
  const [reading, setReading] = useState(false);
  const [refused, setRefused] = useState<RefusalRead | null>(null);
  const [confirm, setConfirm] = useState(false);
  const [ending, setEnding] = useState(false);
  const [endRefused, setEndRefused] = useState<RefusalRead | null>(null);
  const busy = useRef(false);

  if (link.isPending) return null;
  const frame = (body: ReactNode) => (
    <Section testid="telegram-card" aria-labelledby={heading}>
      <h2 id={heading} className="flex items-center gap-2 text-base font-semibold text-foreground">
        <Send className="h-4 w-4 shrink-0" aria-hidden="true" />
        {t("telegram.title")}
      </h2>
      <div className="mt-3 min-w-0 space-y-3">{body}</div>
    </Section>
  );
  if (link.isError)
    return frame(
      <FailureNotice
        error={link.error}
        subject={t("telegram.readFailed")}
        onRetry={() => void link.refetch()}
        testid="telegram-failed"
      />,
    );
  const { linked, since, bot, open } = link.data;
  // Shut for the site and no link of the person's: no card at all.
  if (!linked && !(open && bot !== null)) return null;

  const again = () =>
    Promise.all([
      refreshAfterWrite(client, { queryKey: TELEGRAM_KEY }),
      refreshAfterWrite(client, { queryKey: NOTICE_PREFS_KEY }),
    ]);
  const start = async () => {
    // A double tap asks once: the second finds the first still on its way.
    if (busy.current) return;
    busy.current = true;
    setStarting(true);
    setRefused(null);
    try {
      const asked = await startTelegramLink();
      const href = safeHref(asked.url);
      if (href !== null) window.open(href, "_blank", "noopener,noreferrer");
      setUntil(asked.endsAt);
    } catch (error) {
      setRefused(readRefusal(error, TELEGRAM_REFUSALS));
    } finally {
      busy.current = false;
      setStarting(false);
    }
  };
  const readAgain = async () => {
    if (busy.current) return;
    busy.current = true;
    setReading(true);
    setRefused(null);
    try {
      await again();
    } finally {
      busy.current = false;
      setReading(false);
    }
  };
  const end = async () => {
    if (busy.current) return;
    busy.current = true;
    setEnding(true);
    setEndRefused(null);
    try {
      await unlinkTelegram();
      setUntil(null);
      setConfirm(false);
      await again();
    } catch (error) {
      setEndRefused(readRefusal(error, TELEGRAM_REFUSALS));
    } finally {
      busy.current = false;
      setEnding(false);
    }
  };
  const waiting = starting || reading;

  return frame(
    <>
      {linked ? (
        <div className="flex min-w-0 flex-wrap items-center justify-between gap-3">
          <p data-testid="telegram-connected" className="min-w-0 text-sm text-foreground">
            {since === null
              ? t("post.who.channel.telegram")
              : tv("telegram.connected", { date: formatDate("day", since, language) })}
          </p>
          <Button
            type="button"
            variant="outline"
            size="touch"
            data-testid="telegram-disconnect"
            onClick={() => {
              setEndRefused(null);
              setConfirm(true);
            }}
          >
            {t("telegram.disconnect")}
          </Button>
        </div>
      ) : (
        <>
          {until === null ? null : (
            <p role="status" data-testid="telegram-start" className="text-sm text-foreground">
              {tv("telegram.start", { time: formatDate("dayTime", until, language) })}
            </p>
          )}
          <div className="flex min-w-0 flex-wrap gap-3">
            {until === null ? null : (
              <Button
                type="button"
                size="touch"
                data-testid="telegram-started"
                disabled={waiting}
                onClick={() => void readAgain()}
              >
                {t("telegram.started")}
              </Button>
            )}
            <Button
              type="button"
              variant={until === null ? "default" : "outline"}
              size="touch"
              data-testid="telegram-connect"
              disabled={waiting}
              onClick={() => void start()}
            >
              {t(starting ? "telegram.starting" : "telegram.connect")}
            </Button>
          </div>
        </>
      )}
      {refused === null || refused.silent ? null : (
        <p role="alert" data-testid="telegram-refused" className="text-sm text-destructive">
          {refusalText(refused, t, undefined, language)}
        </p>
      )}
      <Dialog
        open={confirm}
        onOpenChange={(next) => {
          if (!next && !ending) setConfirm(false);
        }}
      >
        {confirm ? (
          <DialogContent bands size="narrow" data-testid="telegram-disconnect-confirm">
            <PanelHeader tone="confirm" icon={<Send />}>
              <DialogTitle>{t("telegram.disconnect.title")}</DialogTitle>
              <DialogDescription>{t("telegram.disconnect.body")}</DialogDescription>
            </PanelHeader>
            {endRefused === null || endRefused.silent ? null : (
              <PanelBody>
                <p
                  role="alert"
                  data-testid="telegram-disconnect-refused"
                  className="text-sm text-destructive"
                >
                  {refusalText(endRefused, t, undefined, language)}
                </p>
              </PanelBody>
            )}
            <PanelFooter>
              <Button
                type="button"
                variant="outline"
                size="touch"
                data-testid="telegram-disconnect-cancel"
                disabled={ending}
                onClick={() => setConfirm(false)}
              >
                {t("common.cancel")}
              </Button>
              <Button
                type="button"
                size="touch"
                data-testid="telegram-disconnect-yes"
                disabled={ending}
                onClick={() => void end()}
              >
                {t("telegram.disconnect")}
              </Button>
            </PanelFooter>
          </DialogContent>
        ) : null}
      </Dialog>
    </>,
  );
}

export default TelegramCard;
