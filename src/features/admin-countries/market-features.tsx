import { Link } from "@tanstack/react-router";
import { useState } from "react";

import { noteFailure } from "@/components/shell/failure-reason";
import { Field } from "@/components/forms/field";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import type { GuardFn } from "@/features/auth/mfa/use-step-up";
import { useMayCall } from "@/features/permissions/use-may-call";
import { useI18n } from "@/i18n";
import { readRefusal, refusalCode } from "@/lib/refusal";

import { COUNTRY_REFUSALS, countryRefusalWords } from "./country-refusals";
import { MarketFeatureConfirm, type FeatureAsk } from "./market-feature-confirm";
import { FEATURE_STATE_WORDS, featureLine, featureName } from "./market-feature-words";
import type { MarketFeature } from "./market-readiness";
import { useMarketFeature } from "./use-countries";

/**
 * lovable-lx2 part 1 (DEC-720) — A MARKET'S FEATURES, one switch per feature, under the market's
 * checks. Each row: the feature's name, one line of what it does, and its state. `not_ready` says
 * "Checks not passed" and has no switch; staff who may write can mark the checks as passed, which
 * switches nothing on. `off` and `on` are the console's switch in the one Field, named by the feature; pressing
 * it opens the confirm in place and changes nothing until the door answers. Every refusal is said
 * beside its feature (the note's under the note); `nothingChanged` closes the confirm, since the
 * list has read itself again. A reader without the right to write sees the states and no control.
 * Each control is switched by the door it calls (`useMayCall`, E7), and none is drawn for a market
 * that is read-only here. A country with no market has no feature: nothing is drawn.
 */
export function MarketFeatures({
  code,
  country,
  features,
  writable,
  guard,
}: {
  /** The market's country code and its name, as the confirm says it. */
  code: string;
  country: string;
  features: readonly MarketFeature[];
  /** False for a market that is read-only here (an inactive country with no market). */
  writable: boolean;
  guard: GuardFn;
}) {
  const reader = useI18n();
  const { t } = reader;
  const { mayCall } = useMayCall();
  const rights = {
    ready: writable && mayCall({ door: "admin_market_feature_ready" }),
    set: writable && mayCall({ door: "admin_market_feature_set" }),
  };
  const change = useMarketFeature();
  const [asking, setAsking] = useState<Readonly<{ feature: string; ask: FeatureAsk }> | null>(null);
  const [failure, setFailure] = useState<Readonly<{ feature: string; error: unknown }> | null>(
    null,
  );
  if (features.length === 0) return null;

  const send = (feature: string, ask: FeatureAsk, note: string) => {
    setFailure(null);
    const failed = (error: unknown) => {
      if (readRefusal(error, COUNTRY_REFUSALS, reader.has).branch === "generic")
        noteFailure("[countries] unmapped refusal", error);
      setFailure({ feature, error });
      // Someone already changed it: the list has read itself again, so there is nothing to confirm.
      if (refusalCode(error) === "nothingChanged") setAsking(null);
    };
    void guard(async () => {
      try {
        await change.mutateAsync(
          ask === "ready"
            ? { kind: "ready", code, feature, note }
            : { kind: "set", code, feature, on: ask === "on", note },
        );
        setAsking(null);
      } catch (error) {
        failed(error);
      }
    }).catch(failed);
  };
  const open = (feature: string, ask: FeatureAsk) => {
    setFailure(null);
    setAsking({ feature, ask });
  };

  return (
    <section
      className="min-w-0 space-y-2"
      data-testid="market-features"
      aria-labelledby="market-features-title"
    >
      <h4 id="market-features-title" className="text-sm font-semibold">
        {t("admin.countries.features.title")}
      </h4>
      <ul className="min-w-0 divide-y divide-border">
        {features.map((feature) => {
          const key = feature.feature;
          const id = `market-feature-${key}`;
          const name = featureName(feature, t);
          const line = featureLine(feature);
          const mine = failure !== null && failure.feature === key ? failure.error : undefined;
          const read = mine === undefined ? null : readRefusal(mine, COUNTRY_REFUSALS, reader.has);
          const noteRefused =
            read !== null && refusalCode(mine) === "badValue" && read.tail?.trim() === "note";
          const words =
            mine === undefined || noteRefused ? null : countryRefusalWords(mine, reader);
          const confirming = asking !== null && asking.feature === key ? asking.ask : null;
          const about =
            line === null && !feature.charges ? undefined : (
              <div className="text-sm text-muted-foreground">
                {line === null ? null : <p>{t(line)}</p>}
                {feature.charges ? (
                  <p data-testid={`${id}-charges`}>{t("admin.countries.features.charges")}</p>
                ) : null}
              </div>
            );
          const mayReady = rights.ready && feature.state === "not_ready";
          const maySet = rights.set && feature.state !== "not_ready";
          return (
            <li key={key} data-testid={id} data-state={feature.state} className="space-y-2 py-3">
              {maySet ? (
                <Field
                  id={`${id}-switch`}
                  field={key}
                  label={name}
                  hint={about}
                  required={false}
                  refusal={null}
                  layout="inline"
                >
                  {(control) => (
                    <Switch
                      id={control.id}
                      aria-describedby={control["aria-describedby"]}
                      data-testid={`${id}-switch`}
                      checked={feature.state === "on"}
                      disabled={change.isPending}
                      onCheckedChange={(next) => open(key, next ? "on" : "off")}
                    />
                  )}
                </Field>
              ) : (
                <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-x-3 gap-y-1">
                  <div className="min-w-0 text-sm">
                    <p className="font-medium break-words">{name}</p>
                    {about}
                  </div>
                  <span data-testid={`${id}-state`} className="shrink-0 text-sm">
                    {t(FEATURE_STATE_WORDS[feature.state])}
                  </span>
                </div>
              )}
              {mayReady && confirming === null ? (
                <Button
                  type="button"
                  variant="outline"
                  size="touch"
                  data-testid={`${id}-ready`}
                  disabled={change.isPending}
                  onClick={() => open(key, "ready")}
                >
                  {t("admin.countries.features.markReady")}
                </Button>
              ) : null}
              {words === null ? null : (
                <p
                  role="alert"
                  data-testid={`${id}-refusal`}
                  data-code={refusalCode(mine) ?? ""}
                  className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1 text-sm text-destructive"
                >
                  <span className="min-w-0">{words}</span>
                  {refusalCode(mine) === "launchRequired" ? (
                    <Link
                      to="/admin/monetisation"
                      data-testid={`${id}-launch-link`}
                      className="inline-flex min-h-11 items-center font-medium text-primary underline underline-offset-4"
                    >
                      {t("admin.nav.group.monetisation")}
                    </Link>
                  ) : null}
                </p>
              )}
              {confirming === null ? null : (
                <MarketFeatureConfirm
                  key={confirming}
                  id={id}
                  ask={confirming}
                  feature={name}
                  country={country}
                  charges={feature.charges}
                  busy={change.isPending}
                  noteRefused={noteRefused}
                  onCancel={() => {
                    setFailure(null);
                    setAsking(null);
                  }}
                  onConfirm={(note) => send(key, confirming, note)}
                />
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}

export default MarketFeatures;
