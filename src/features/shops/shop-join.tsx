import { useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { Section } from "@/components/layout/section";
import { SafetyNote } from "@/components/shell/safety-note";
import { Button } from "@/components/ui/button";
import { certifyRefusal } from "@/features/legal/certify-refusal";
import { useI18n, type MessageKey } from "@/i18n";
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
    [copyNote, setCopyNote] = useState<MessageKey | null>(null);
  const make = async () => {
    if (busy) return;
    setBusy(true);
    setFailure(undefined);
    setCopyNote(null);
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
    if (code === null) return;
    try {
      await navigator.clipboard.writeText(code.code);
      setCopyNote("shop.join.copied");
    } catch {
      // The browser keeps the clipboard to itself: the code stays drawn, to be copied by hand.
      setCopyNote("shop.join.copyFailed");
    }
  };
  return (
    <Section title={t("shop.join.title")} description={t("shop.join.body")} testid="shop-join">
      <div className="mt-3 space-y-3">
        <SafetyNote
          testid="shop-join-note"
          lines={[t("shop.join.what"), t("shop.join.onlyOwner")]}
        />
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
            {copyNote === null ? null : (
              <p role="status" data-testid="shop-code-copied">
                {t(copyNote)}
              </p>
            )}
          </div>
        )}
        {failure === undefined ? null : (
          <ShopFailure failure={failure} onRetry={() => void make()} testid="shop-code-failed" />
        )}
      </div>
    </Section>
  );
}
