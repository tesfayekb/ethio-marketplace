import { useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { Section } from "@/components/layout/section";
import { Button } from "@/components/ui/button";
import { certifyRefusal } from "@/features/legal/certify-refusal";
import { useI18n } from "@/i18n";
import { formatDate } from "@/lib/format";
import { refusalCode } from "@/lib/refusal";
import { makeJoinCode, type JoinCode } from "./shops-service";
import { ShopFailure } from "./shop-failure";
/** A code is never put in Query, navigation or telemetry; a replacement invalidates the displayed old code. */
export function ShopJoin() {
  const { t, tv, language } = useI18n(),
    navigate = useNavigate();
  const [code, setCode] = useState<JoinCode | null>(null),
    [busy, setBusy] = useState(false),
    [failure, setFailure] = useState<unknown>(undefined),
    [copied, setCopied] = useState(false);
  const make = async () => {
    if (busy) return;
    setBusy(true);
    setFailure(undefined);
    setCopied(false);
    setCode(null);
    try {
      setCode(await makeJoinCode());
    } catch (error) {
      if (!certifyRefusal(refusalCode(error) ?? "", navigate)) setFailure(error);
    } finally {
      setBusy(false);
    }
  };
  const copy = async () => {
    setFailure(undefined);
    try {
      if (code !== null) {
        await navigator.clipboard.writeText(code.code);
        setCopied(true);
      }
    } catch (error) {
      setFailure(error);
    }
  };
  return (
    <Section title={t("shop.join.title")} description={t("shop.join.body")} testid="shop-join">
      <div className="mt-3 space-y-3">
        <Button
          size="touch"
          disabled={busy}
          onClick={() => void make()}
          data-testid="shop-code-make"
        >
          {t(code === null ? "shop.join.make" : "shop.join.again")}
        </Button>
        {code === null ? null : (
          <div className="space-y-2">
            <p data-testid="shop-code" className="text-xl font-semibold tracking-widest">
              {code.code.slice(0, 4)} {code.code.slice(4)}
            </p>
            <p>
              {tv("shop.join.expires", { time: formatDate("dayTime", code.ends_at, language) })}
            </p>
            <Button
              variant="outline"
              size="touch"
              onClick={() => void copy()}
              data-testid="shop-code-copy"
            >
              {t("shop.join.copy")}
            </Button>
            {copied ? <p role="status">{t("shop.join.copied")}</p> : null}
          </div>
        )}
        {failure === undefined ? null : (
          <ShopFailure
            failure={failure}
            onRetry={() => void (code === null ? make() : copy())}
            testid="shop-code-failed"
          />
        )}
      </div>
    </Section>
  );
}
