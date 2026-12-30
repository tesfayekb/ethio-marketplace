import { useEffect, useRef, useState } from "react";

import { FailureNotice } from "@/components/shell/failure-notice";
import { useOpenMarkets } from "@/components/shell/location-data";
import { Button } from "@/components/ui/button";
import { NativeSelect } from "@/components/ui/native-select";
import { controlClass } from "@/components/forms/control-class";
import { useI18n } from "@/i18n";
import { entityName } from "@/i18n/entity";

import { Field } from "./field";
import type { FormMarket } from "./form-market";

/**
 * WHICH COUNTRY'S LISTS THE FORM OFFERS, SAID ON THE CATEGORY STEP (D7, lane LWM): one small line,
 * with a way to change it. No question is added: the country is what the form already knows, and a
 * place chosen at the place step outranks it.
 */
export function PostingMarketLine({ market, country }: { market: FormMarket; country: string }) {
  const { t, tv, entities } = useI18n();
  const { markets } = useOpenMarkets();
  const [open, setOpen] = useState(false);
  const change = useRef<HTMLButtonElement>(null);
  const moved = useRef(false);
  // The control the press removed held the focus: it goes to the one that took its place.
  useEffect(() => {
    if (open) document.getElementById("post-market-choose")?.focus();
    else if (moved.current) change.current?.focus();
    moved.current = open;
  }, [open]);
  // The line keeps its place while the country is still being read, so nothing below it moves.
  if (!market.settled) return <p aria-hidden="true" className="min-h-11" />;
  const offered = !market.fixed && markets.some((entry) => entry.code !== market.market);
  const name = (entry: (typeof markets)[number]) =>
    entry.anchorId === null
      ? entry.nameEn
      : entityName(
          "location",
          { id: entry.anchorId, nameEn: entry.nameEn, nameAm: null },
          entities,
        );
  return (
    <div className="flex min-h-11 flex-wrap items-center gap-x-2" data-testid="post-market">
      {open && offered ? (
        <Field
          id="post-market-choose"
          label={t("post.category.countryLabel")}
          required={false}
          marked={false}
          refusal={null}
          layout="inline"
        >
          {(field) => (
            <NativeSelect
              look="form"
              {...field}
              data-testid="post-market-choose"
              className={controlClass(false)}
              value={market.market ?? ""}
              onChange={(event) => {
                if (event.target.value === "") return;
                market.choose(event.target.value);
                setOpen(false);
              }}
            >
              {market.market === null ? (
                <option value="">{t("post.where.marketChoose")}</option>
              ) : null}
              {markets.map((entry) => (
                <option key={entry.code} value={entry.code}>
                  {name(entry)}
                </option>
              ))}
            </NativeSelect>
          )}
        </Field>
      ) : (
        <>
          <p className="text-sm text-muted-foreground" data-testid="post-market-line">
            {market.market === null
              ? t("post.category.postingAnywhere")
              : tv("post.category.postingIn", { country })}
          </p>
          {offered ? (
            <Button
              bare
              ref={change}
              type="button"
              data-testid="post-market-change"
              className="min-h-11 text-sm font-medium text-primary underline underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              onClick={() => setOpen(true)}
            >
              {t("post.category.changeCountry")}
            </Button>
          ) : null}
        </>
      )}
      {market.failure === null ? null : (
        <FailureNotice
          error={market.failure}
          testid="post-market-error"
          subject={t("post.category.countryError")}
          onRetry={market.retry}
          size="line"
        />
      )}
    </div>
  );
}
