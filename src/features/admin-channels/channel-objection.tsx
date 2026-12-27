import { useState } from "react";

import { noteFailure } from "@/components/shell/failure-reason";
import { ActionMessage } from "@/components/ui/action-message";
import { Button } from "@/components/ui/button";
import { SafetyConfirm } from "@/features/admin-safety/safety-confirm";
import { stepUpAbortKey } from "@/features/auth/mfa/mfa-service";
import type { GuardFn } from "@/features/auth/mfa/use-step-up";
import { AudienceChoice } from "@/features/messages/audience-choice";
import { useMayCall } from "@/features/permissions/use-may-call";
import { useI18n } from "@/i18n";

import { CHANNEL_REASON, OBJECTION_REFUSALS, channelRefusal } from "./channel-refusals";
import { setChannelObjection } from "./channels-service";

/** The two choices; none is chosen at first. */
type Choice = "" | "stop" | "allow";

/**
 * lovable-lx6 (item 6) — ONE PERSON'S ADS IN OUR CHANNELS, an act on the person's page in Users
 * for `privacy_requests:work` (`admin_channel_objection_set`): one button, "Posting in channels",
 * opens one dialog with the two choices, "Don't post this person's ads" and "Allow posting again",
 * NONE chosen at first, and the reason. No read tells the page which of the two stands, so the
 * page claims no state: the door answers, and when that is how it stands already it says "This is
 * already so. Nothing was changed." A choice not made is said before any call. The act runs
 * through the page's second sign-in; a cancelled one says nothing.
 */
export function ChannelObjection({ person, guard }: { person: string; guard: GuardFn }) {
  const { t, language } = useI18n();
  const { mayCall, loading } = useMayCall();
  const [open, setOpen] = useState(false);
  const [choice, setChoice] = useState<Choice>("");
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  if (loading || !mayCall({ door: "admin_channel_objection_set" })) return null;

  const run = async (reason: string) => {
    if (choice === "") {
      setProblem(t("post.refusal.required"));
      return;
    }
    setBusy(true);
    setProblem(null);
    setNotice(null);
    try {
      await guard(() => setChannelObjection(person, choice === "stop", reason));
      setOpen(false);
      setNotice(t("admin.channels.objection.saved"));
    } catch (error) {
      const abort = stepUpAbortKey(error);
      if (abort === undefined) noteFailure("[channels] objection failed", error);
      if (abort === null) return;
      setProblem(
        abort === undefined
          ? channelRefusal(error, OBJECTION_REFUSALS, t, language).words
          : t(abort),
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <div data-testid="channel-objection" className="min-w-0 space-y-2">
      <Button
        type="button"
        variant="outline"
        className="min-h-11"
        data-testid="channel-objection-open"
        onClick={() => {
          setChoice("");
          setProblem(null);
          setNotice(null);
          setOpen(true);
        }}
      >
        {t("admin.channels.objection.open")}
      </Button>
      <ActionMessage testid="channel-objection-done" tone="done" text={notice} />
      {open ? (
        <SafetyConfirm
          testid="channel-objection-confirm"
          open
          limits={CHANNEL_REASON}
          family={OBJECTION_REFUSALS}
          tone="plain"
          title={t("admin.channels.objection.open")}
          body={null}
          action={t("common.save")}
          busy={busy}
          refusal={problem}
          onCancel={() => setOpen(false)}
          onConfirm={(reason) => void run(reason)}
        >
          <AudienceChoice<Choice>
            legend={t("admin.channels.objection.open")}
            testid="channel-objection-choice"
            value={choice}
            disabled={busy}
            onChange={(next) => {
              setChoice(next);
              setProblem(null);
            }}
            options={[
              {
                value: "stop",
                label: t("admin.channels.objection.stop"),
                help: t("admin.channels.objection.stopBody"),
              },
              {
                value: "allow",
                label: t("admin.channels.objection.allow"),
                help: t("admin.channels.objection.allowBody"),
              },
            ]}
          />
        </SafetyConfirm>
      ) : null}
    </div>
  );
}

export default ChannelObjection;
