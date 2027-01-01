import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";

import { FailureNotice } from "@/components/shell/failure-notice";
import { noteFailure } from "@/components/shell/failure-reason";
import { ActionMessage } from "@/components/ui/action-message";
import { Button } from "@/components/ui/button";
import { stepUpAbortKey } from "@/features/auth/mfa/mfa-service";
import type { GuardFn } from "@/features/auth/mfa/use-step-up";
import { useMayCall } from "@/features/permissions/use-may-call";
import { useI18n } from "@/i18n";
import { ownValue } from "@/lib/own-key";
import { refreshAfterWrite } from "@/lib/refresh-after-write";

import { CHANNEL_REFUSALS, channelRefusal } from "./channel-refusals";
import { BOT_WORDS } from "./channel-words";
import { BOT_KEY, connectBot, fetchBotConnected } from "./channels-service";

const ROUTE = "/api/admin/site-channels/telegram-webhook";

/**
 * lovable-lset3 (INC-1767, DEC-754) — THE BOT'S CONNECTION, above our channels' list: whether the
 * provider holds the site's own address, and the one button that connects it. Shown to a person
 * who may call the route (services:manage); the route checks the permission again. The request
 * names no address: the server registers the site's own. A refusal's code is said in words, a
 * code this screen does not know as it came; a failed check is said, with Retry.
 */
export function BotConnection({ guard }: { guard: GuardFn }) {
  const { t, language } = useI18n();
  const client = useQueryClient();
  const { mayCall } = useMayCall();
  const mayRead = mayCall({ route: ROUTE, method: "GET" });
  const mayConnect = mayCall({ route: ROUTE, method: "POST" });
  const state = useQuery({
    queryKey: BOT_KEY,
    queryFn: fetchBotConnected,
    retry: false,
    enabled: mayRead,
  });
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  if (!mayRead && !mayConnect) return null;
  /** The route's own answer, read and shape-checked by the service; unknown while it is out or failed. */
  const connected = state.data;

  const connect = async () => {
    setBusy(true);
    setProblem(null);
    setNotice(null);
    try {
      const answer = await guard(connectBot);
      await refreshAfterWrite(client, { queryKey: BOT_KEY });
      if (answer.connected) setNotice(t("admin.channels.bot.connected"));
      else {
        const key = ownValue(BOT_WORDS, answer.code);
        setProblem(key === undefined ? answer.code : t(key));
      }
    } catch (error) {
      const abort = stepUpAbortKey(error);
      if (abort === undefined) noteFailure("[channels] bot connection failed", error);
      if (abort === null) return;
      setProblem(
        abort !== undefined ? t(abort) : channelRefusal(error, CHANNEL_REFUSALS, t, language).words,
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <div data-testid="channels-bot" className="min-w-0 space-y-2">
      <div className="flex min-w-0 flex-wrap items-center gap-3">
        {connected === undefined ? null : (
          <p data-testid="channels-bot-state" className="text-sm text-foreground">
            {t(connected ? "admin.channels.bot.connected" : "admin.channels.bot.notConnected")}
          </p>
        )}
        {mayConnect ? (
          <Button
            type="button"
            variant={connected ? "outline" : "default"}
            size="touch"
            data-testid="channels-bot-connect"
            disabled={busy}
            onClick={() => void connect()}
          >
            {t(connected ? "admin.channels.bot.again" : "admin.channels.bot.connect")}
          </Button>
        ) : null}
      </div>
      {state.error === null ? null : (
        <FailureNotice
          error={state.error}
          onRetry={() => void state.refetch()}
          testid="channels-bot-failed"
          size="line"
        />
      )}
      <ActionMessage testid="channels-bot-notice" tone="done" text={notice} />
      <ActionMessage testid="channels-bot-problem" tone="error" text={problem} />
    </div>
  );
}
