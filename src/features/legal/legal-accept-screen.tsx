import { LoadingState } from "@/components/ui/loading-state";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { PageShell } from "@/components/layout/page-shell";
import { PageCard } from "@/components/shell/page-card";
import { Button } from "@/components/ui/button";
import { useShell } from "@/components/shell-context";
import { useI18n, type MessageKey } from "@/i18n";
import { errorText } from "@/lib/error-text";
import { refreshAfterWrite } from "@/lib/refresh-after-write";
import { safeReturnPath } from "@/lib/return-path";
import { AgreeToDocument } from "./agree-to-document";
import { legalDocName, legalRole, tickKey } from "./legal-kinds";
import { acceptLegal, legalTextFor, myLegalStatus, myLegalVersion } from "./legal-reader";
import { acceptRefusalKey, LEGAL_ACCEPT_CHANGED_KEY } from "./legal-accept-refusals";
import { LegalText } from "./legal-text";
import { legalStatusKey } from "./use-legal-gate";
import { FailureNotice } from "@/components/shell/failure-notice";

function DocText({ id }: { id: string }) {
  const { t, language } = useI18n();
  const version = useQuery({
    queryKey: ["legal", "accept-text", id],
    queryFn: () => myLegalVersion(id),
    retry: false,
  });
  if (version.isPending) return <LoadingState label={t("common.loading")} />;
  if (version.error)
    return (
      <FailureNotice
        error={version.error}
        testid="legal-accept-version-failed"
        subject={t("legal.accept.loadError")}
        onRetry={() => void version.refetch()}
      />
    );
  const selected = legalTextFor(version.data, language);
  return (
    <div data-testid="legal-accept-text" className="rounded-md bg-muted/40 p-3">
      {selected.fallback ? (
        <p data-testid="legal-fallback-note" className="text-sm text-muted-foreground">
          {t("legal.fallbackNote")}
        </p>
      ) : null}
      <LegalText text={selected.text} facts={version.data.settings_snapshot ?? {}} />
    </div>
  );
}

/** Bundle 22 turn 3 — the acceptance screen: Agree and continue, or Decline, sign out (the operator's hard stop). */
export function LegalAcceptScreen({
  userId,
  kinds,
  next,
}: {
  userId: string;
  kinds: string[];
  next: string | undefined;
}) {
  const { t, language } = useI18n();
  const { requestSignOut } = useShell();
  const navigate = useNavigate();
  const client = useQueryClient();
  const key = legalStatusKey(userId, kinds);
  const status = useQuery({
    queryKey: key,
    queryFn: () => myLegalStatus(kinds),
    staleTime: 5 * 60 * 1000,
    refetchOnWindowFocus: false,
    retry: false,
  });
  const [open, setOpen] = useState<Record<string, boolean>>({});
  const [agreed, setAgreed] = useState(false);
  const [agreeTried, setAgreeTried] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<MessageKey | null>(null);
  const rows = status.data ?? [];
  const firstTime = rows.some((row) => !row.adult_confirmed);
  const roles = rows.map((row) => legalRole(row.kind));
  const left = useRef(false);
  const leave = () => {
    if (left.current) return;
    left.current = true;
    void navigate({ href: safeReturnPath(next), replace: true });
  };
  const nothingToAccept = status.data !== undefined && status.data.length === 0;
  useEffect(() => {
    if (nothingToAccept) leave();
  });
  if (nothingToAccept) return null;
  return (
    <PageShell as="main" width="wide" data-testid="legal-accept-screen">
      <div className="mx-auto w-full max-w-2xl min-w-0">
        {/* Bundle 22 turn 20 (C9) — one card holding the whole screen, as the sign-in card does. */}
        <PageCard className="space-y-4">
          <h1 className="text-2xl font-semibold text-foreground">{t("legal.accept.title")}</h1>
          <p>{t("legal.accept.lead")}</p>
          <p data-testid="legal-accept-liability" className="text-sm text-muted-foreground">
            {t("legal.accept.liabilityLimits")}
          </p>
          {status.isPending ? (
            <LoadingState label={t("common.loading")} />
          ) : status.error ? (
            <FailureNotice
              error={status.error}
              testid="legal-accept-load-error"
              subject={t("legal.accept.loadError")}
              onRetry={() => void status.refetch()}
            />
          ) : (
            <>
              <ul className="space-y-3">
                {rows.map((row) => (
                  <li
                    key={row.version_id}
                    data-testid="legal-accept-doc"
                    data-kind={row.kind}
                    className="min-w-0 space-y-2"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="min-w-0">
                        <p className="break-words font-medium">{legalDocName(row, t, language)}</p>
                        <p className="break-words text-sm text-muted-foreground">
                          {t("legal.accept.version")
                            .replace("{n}", String(row.version))
                            .replace("{label}", row.label)}
                        </p>
                      </div>
                      <Button
                        type="button"
                        variant="outline"
                        className="min-h-11"
                        data-testid="legal-accept-read"
                        aria-expanded={Boolean(open[row.version_id])}
                        onClick={() =>
                          setOpen((prev) => ({ ...prev, [row.version_id]: !prev[row.version_id] }))
                        }
                      >
                        {open[row.version_id] ? t("legal.accept.hide") : t("legal.accept.read")}
                      </Button>
                    </div>
                    {open[row.version_id] ? <DocText id={row.version_id} /> : null}
                  </li>
                ))}
              </ul>
              <AgreeToDocument
                id="acceptance"
                testId="legal-accept-tick"
                sentence={tickKey(roles, firstTime)}
                links={{
                  ...(roles.includes("terms") ? { terms: "/terms" } : {}),
                  ...(roles.includes("privacy") ? { privacy: "/privacy" } : {}),
                }}
                checked={agreed}
                onCheckedChange={setAgreed}
                refused={agreeTried && !agreed}
                message="legal.agree.required"
              />
              {error ? (
                <p role="alert" data-testid="legal-accept-error" className="text-destructive">
                  {t(error)}
                </p>
              ) : null}
              <div className="flex flex-wrap gap-2">
                <Button
                  data-testid="legal-accept-submit"
                  className="min-h-11 data-[closed=1]:border data-[closed=1]:border-input data-[closed=1]:bg-secondary data-[closed=1]:text-secondary-foreground data-[closed=1]:hover:bg-secondary/80"
                  /* Bundle 22 turn 32 (D231) — drawn closed while unticked, never disabled for it. */
                  disabled={busy || rows.length === 0}
                  data-closed={agreed ? undefined : "1"}
                  onClick={() => {
                    if (!agreed) {
                      setAgreeTried(true);
                      return;
                    }
                    setBusy(true);
                    setError(null);
                    acceptLegal({
                      versionIds: rows.map((row) => row.version_id),
                      language,
                      adult: firstTime,
                      dataConsent: false,
                    })
                      .then(async () => {
                        client.setQueryData(key, []);
                        await refreshAfterWrite(client, { queryKey: key });
                        leave();
                      })
                      .catch(async (failure: unknown) => {
                        console.error("[client-error] accept_legal", errorText(failure));
                        const key = acceptRefusalKey(failure);
                        setError(key);
                        if (key === LEGAL_ACCEPT_CHANGED_KEY) {
                          setAgreed(false);
                          await status.refetch();
                        }
                      })
                      .finally(() => setBusy(false));
                  }}
                >
                  {t("legal.accept.submit")}
                </Button>
                <Button
                  variant="outline"
                  className="min-h-11"
                  data-testid="legal-accept-signout"
                  onClick={requestSignOut}
                >
                  {t("legal.accept.decline")}
                </Button>
              </div>
              <p className="text-sm text-muted-foreground">{t("legal.accept.note")}</p>
            </>
          )}
        </PageCard>
      </div>
    </PageShell>
  );
}
