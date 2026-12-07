import { useLanguageName } from "@/features/admin/language-name";
import { offered } from "@/i18n/read-with-values";
import { LoadingState } from "@/components/ui/loading-state";
import { TriangleAlert } from "lucide-react";
import {
  PanelHeader,
  PanelBody,
  PanelFooter,
  PanelSubject,
} from "@/components/ui/dialog-parts-facade";
import { Field } from "@/components/forms/field";
import { useFormGate } from "@/components/forms/use-form-gate";
import { Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogCancel,
} from "@/components/ui/alert-dialog";
import { useCountries } from "@/features/admin/users/use-admin-users";
import { StepUpGate } from "@/features/auth/mfa/step-up-gate";
import { useI18n, type MessageKey } from "@/i18n";
import { LegalText } from "@/features/legal/legal-text";
import { unknownTokens } from "@/features/legal/legal-markdown";
import { ownValue } from "@/lib/own-key";
import {
  LEGAL_REFUSALS,
  kindKey,
  legalRefusalKey,
  type DraftInput,
  type LegalSettings,
  type LegalVersionDetail,
} from "./legal-service";
import { LegalPublishDialog } from "./legal-publish-dialog";
import { useBaseLanguages, useLegalWrites } from "./use-legal";
import { FailureNotice } from "@/components/shell/failure-notice";
import { useMayCall } from "@/features/permissions/use-may-call";

const BODY_LABELS = {
  en: "admin.legal.field.bodyEn",
  am: "admin.legal.field.bodyAm",
} as const satisfies Record<string, MessageKey>;

export function LegalEditorForm({
  kind,
  country,
  facts,
  source,
  draft,
  first,
}: {
  kind: string;
  country?: string;
  facts: LegalSettings;
  source?: LegalVersionDetail;
  draft: boolean;
  first: boolean;
}) {
  const { t, tv } = useI18n();
  const languageName = useLanguageName();
  const { mayCall } = useMayCall();
  const countries = useCountries();
  // F1-1 (INC-850): the door answers the extra languages already filtered — the base pair and the
  // pseudo tag never come back, so the editor keeps no language list of its own.
  const languages = useBaseLanguages();
  const extraLanguages = languages.data ?? [];
  const languageCodes = ["en", "am", ...extraLanguages.map((l) => l.code)];
  const navigate = useNavigate();
  const writes = useLegalWrites();
  const initial: DraftInput = {
    kind,
    country: country ?? null,
    label: draft ? (source?.label ?? "") : "",
    body_en: source?.body_en ?? "",
    body_am: source?.body_am ?? "",
    texts: { ...source?.texts },
    changelog: draft ? (source?.changelog ?? "") : "",
  };
  const [values, setValues] = useState(initial);
  const gate = useFormGate();
  const [savedValues, setSavedValues] = useState<DraftInput | null>(draft ? initial : null);
  const [savedId, setSavedId] = useState(draft ? source?.version_id : undefined);
  const [version, setVersion] = useState(
    draft ? (source?.version ?? 1) : (source?.version ?? 0) + 1,
  );
  const [lang, setLang] = useState("en");
  const [mode, setMode] = useState<"write" | "preview">("write");
  const [error, setError] = useState<MessageKey | null>(null);
  const [limit, setLimit] = useState(0);
  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);
  const [discarding, setDiscarding] = useState(false);
  const [publishing, setPublishing] = useState(false);
  // Bundle 22 turn 13 — a draft's text filled from a file (.md or .txt), one language at a time.
  const [imported, setImported] = useState<{ lang: string; file: string } | null>(null);
  const [importError, setImportError] = useState<MessageKey | null>(null);
  const document = `${kindKey(kind) ? t(kindKey(kind) as MessageKey) : kind} · ${country ? (countries.data?.find((c) => c.code === country)?.nameEn ?? country) : t("admin.legal.scope.global")}`;
  const changed = JSON.stringify(values) !== JSON.stringify(savedValues);
  const mayEdit = mayCall({ door: "admin_save_legal_draft" });
  const mayPublish = mayCall({ door: "admin_publish_legal_version" });
  // INC-1310 — Discard is switched by the door it calls (DEC-507).
  const mayDiscard = mayCall({ door: "admin_discard_legal_draft" });
  const bodyFor = (l: string) =>
    l === "en" ? values.body_en : l === "am" ? values.body_am : (ownValue(values.texts, l) ?? "");
  const updateBody = (v: DraftInput, l: string, body: string): DraftInput =>
    l === "en"
      ? { ...v, body_en: body }
      : l === "am"
        ? { ...v, body_am: body }
        : { ...v, texts: { ...v.texts, [l]: body } };
  const tokens = unknownTokens(bodyFor(lang), facts);
  // Bundle 22 turn 3 — tokens whose fact is empty today: publishing refuses them (factMissing).
  const emptyFacts = [
    ...new Set([...bodyFor(lang).matchAll(/\{\{([a-z_]+)\}\}/g)].map((m) => m[1] ?? "")),
  ].filter((name) => {
    const fact = ownValue(facts, name);
    return fact === null || (fact !== undefined && String(fact).trim() === "");
  });
  const count = (value: string, max: number) =>
    tv("admin.legal.count", { count: value.length, max });
  return (
    <StepUpGate>
      {(guard) => (
        <div data-testid="legal-editor" className="min-w-0 space-y-4">
          <h1 className="break-words text-lg font-semibold">
            {tv(
              savedId ? "admin.legal.editor.titleDraft" : "admin.legal.editor.titleNew",
              offered({
                document,
              }),
            )}
          </h1>
          {!draft && source ? (
            <p data-testid="legal-prefilled-note" className="text-sm text-muted-foreground">
              {tv("admin.legal.prefilled", { n: source.version })}
            </p>
          ) : null}
          <div className="space-y-2">
            <Field
              id="legal-label"
              field="label"
              label={<>{t("admin.legal.field.label")}</>}
              required
              gate={gate}
              blank={!values.label.trim()}
              refusal={gate.marks.find((mark) => mark.field === "label") ?? null}
              family={LEGAL_REFUSALS}
              hint={
                <p className="text-sm text-muted-foreground">{t("admin.legal.field.labelHelp")}</p>
              }
            >
              {(control) => (
                <Input
                  {...control}
                  data-testid="legal-field-label"
                  value={values.label}
                  disabled={!mayEdit || saving || writes.save.isPending}
                  onChange={(e) => {
                    setValues((v) => ({ ...v, label: e.target.value }));
                    setSaved(false);
                  }}
                />
              )}
            </Field>
          </div>
          {languages.error ? (
            <FailureNotice
              error={languages.error}
              testid="legal-editor-languages-failed"
              subject={t("admin.legal.error.load")}
              onRetry={() => void languages.refetch()}
            />
          ) : languages.isPending ? (
            <LoadingState label={t("common.loading")} />
          ) : null}
          <div role="group" className="flex flex-wrap gap-2">
            {languageCodes.map((l) => (
              <Button
                key={l}
                variant={lang === l ? "default" : "outline"}
                data-testid={`legal-tab-${l}`}
                aria-pressed={lang === l}
                onClick={() => setLang(l)}
              >
                {languageName(l, extraLanguages)}
              </Button>
            ))}
            <span className="grow" />
            {(["write", "preview"] as const).map((m) => (
              <Button
                key={m}
                variant={mode === m ? "default" : "outline"}
                data-testid={`legal-mode-${m}`}
                aria-pressed={mode === m}
                onClick={() => setMode(m)}
              >
                {t(`admin.legal.action.${m}`)}
              </Button>
            ))}
          </div>
          {mode === "write" ? (
            <>
              {languageCodes.map((l) => (
                <div key={l} hidden={lang !== l} className="space-y-2">
                  <Field
                    id={`legal-body-${l}`}
                    field={l === "en" ? "body_en" : l === "am" ? "body_am" : `texts.${l}`}
                    label={
                      <>
                        {(() => {
                          const key = ownValue(BODY_LABELS, l);
                          return key === undefined
                            ? tv("admin.legal.field.textField", {
                                language: languageName(l, extraLanguages),
                              })
                            : t(key);
                        })()}
                      </>
                    }
                    required={false}
                    refusal={null}
                    hint={
                      <p className="text-sm text-muted-foreground">{count(bodyFor(l), 200000)}</p>
                    }
                  >
                    {(control) => (
                      <Textarea
                        {...control}
                        data-testid={`legal-field-body-${l}`}
                        className="min-h-72 text-base"
                        value={bodyFor(l)}
                        disabled={!mayEdit || saving || writes.save.isPending}
                        onChange={(e) => {
                          setValues((v) => updateBody(v, l, e.target.value));
                          setSaved(false);
                        }}
                      />
                    )}
                  </Field>
                  {mayEdit ? (
                    <div className="space-y-1">
                      <label htmlFor={`legal-import-${l}`} className="block text-sm">
                        {t("admin.legal.import.label")}
                      </label>
                      <input
                        id={`legal-import-${l}`}
                        data-testid={`legal-import-${l}`}
                        type="file"
                        accept=".md,.txt,text/markdown,text/plain"
                        className="block w-full min-w-0 text-sm"
                        disabled={saving || writes.save.isPending}
                        onChange={(e) => {
                          const input = e.currentTarget;
                          const file = input.files?.[0];
                          input.value = "";
                          if (!file) return;
                          setImported(null);
                          setImportError(null);
                          file
                            .text()
                            .then((body) => {
                              if (body.length > 200000) {
                                setImportError("admin.legal.import.tooBig");
                                return;
                              }
                              setValues((v) => updateBody(v, l, body));
                              setSaved(false);
                              setImported({ lang: l, file: file.name });
                            })
                            .catch(() => setImportError("admin.legal.import.failed"));
                        }}
                      />
                      {imported?.lang === l ? (
                        <p role="status" data-testid="legal-import-done" className="text-sm">
                          {tv("admin.legal.import.done", { file: imported.file })}
                        </p>
                      ) : null}
                      {importError ? (
                        <p role="alert" className="text-sm text-destructive">
                          {tv(importError, offered({ max: "200000" }))}
                        </p>
                      ) : null}
                    </div>
                  ) : null}
                </div>
              ))}
              <p className="text-sm text-muted-foreground">{t("admin.legal.field.bodyHelp")}</p>
            </>
          ) : (
            <div data-testid="legal-preview" className="min-w-0 space-y-3">
              {tokens.length ? (
                <p data-testid="legal-unknown-tokens">
                  {tv("admin.legal.unknownTokens", { tokens: tokens.join(", ") })}
                </p>
              ) : null}
              {emptyFacts.length ? (
                <p data-testid="legal-empty-facts">
                  {tv("admin.legal.emptyFacts", { tokens: emptyFacts.join(", ") })}
                </p>
              ) : null}
              <LegalText text={bodyFor(lang)} facts={facts} />
            </div>
          )}
          <div className="space-y-2">
            <Field
              id="legal-changelog"
              field="changelog"
              label={<>{t("admin.legal.field.changelog")}</>}
              required={false}
              refusal={null}
              hint={
                <p className="text-sm text-muted-foreground">
                  {t("admin.legal.field.changelogHelp")}
                </p>
              }
            >
              {(control) => (
                <Textarea
                  {...control}
                  data-testid="legal-field-changelog"
                  value={values.changelog}
                  disabled={!mayEdit || saving || writes.save.isPending}
                  onChange={(e) => {
                    setValues((v) => ({ ...v, changelog: e.target.value }));
                    setSaved(false);
                  }}
                />
              )}
            </Field>
          </div>
          <div className="flex flex-wrap gap-2">
            {mayEdit ? (
              <>
                <Button
                  data-testid="legal-save-draft"
                  disabled={
                    saving ||
                    writes.save.isPending ||
                    languages.isPending ||
                    Boolean(languages.error)
                  }
                  onClick={() => {
                    setError(null);
                    setSaved(false);
                    if (!gate.try()) return;
                    const exceeded =
                      values.label.length > 60
                        ? 60
                        : values.body_en.length > 200000 ||
                            values.body_am.length > 200000 ||
                            Object.values(values.texts).some((body) => body.length > 200000)
                          ? 200000
                          : values.changelog.length > 10000
                            ? 10000
                            : 0;
                    if (exceeded) {
                      setLimit(exceeded);
                      setError("admin.legal.error.tooLong");
                      return;
                    }
                    const submitted = { ...values };
                    setSaving(true);
                    void guard(() => writes.save.mutateAsync(submitted))
                      .then((result) => {
                        setSavedId(result.version_id);
                        setVersion(result.version);
                        setSavedValues(submitted);
                        setSaved(true);
                      })
                      .catch((failure: unknown) => setError(legalRefusalKey(failure)))
                      .finally(() => setSaving(false));
                  }}
                >
                  {t("admin.legal.action.saveDraft")}
                </Button>
              </>
            ) : null}
            {mayDiscard && savedId ? (
              <Button
                variant="outline"
                data-testid="legal-discard-draft"
                disabled={saving || writes.save.isPending}
                onClick={() => setDiscarding(true)}
              >
                {t("admin.legal.action.discardDraft")}
              </Button>
            ) : null}
            {mayPublish ? (
              <Button
                data-testid="legal-publish"
                disabled={!savedId || changed || saving || writes.save.isPending}
                onClick={() => setPublishing(true)}
              >
                {t("admin.legal.action.publish")}
              </Button>
            ) : null}
            <Button asChild variant="ghost" data-testid="legal-back">
              <Link to="/admin/legal">{t("admin.legal.action.back")}</Link>
            </Button>
          </div>
          {mayPublish && (!savedId || changed) ? (
            <p className="text-sm text-muted-foreground">{t("admin.legal.saveFirst")}</p>
          ) : null}
          {saved && !changed ? <p role="status">{t("admin.legal.saved")}</p> : null}
          {error ? (
            <p role="alert" className="text-destructive">
              {tv(error, offered({ max: limit }))}
            </p>
          ) : null}
          <AlertDialog open={discarding} onOpenChange={setDiscarding}>
            <AlertDialogContent bands size="narrow">
              <PanelHeader tone={"danger"} icon={<TriangleAlert />}>
                <AlertDialogTitle>{t("admin.legal.discardTitle")}</AlertDialogTitle>
                <AlertDialogDescription>{t("admin.legal.discardBody")}</AlertDialogDescription>
              </PanelHeader>
              <PanelBody>
                <PanelSubject
                  title={document}
                  lines={[tv("admin.legal.version", { n: String(version) })]}
                />
              </PanelBody>
              <PanelFooter>
                <AlertDialogCancel>{t("common.cancel")}</AlertDialogCancel>
                <Button
                  variant="destructive"
                  size="touch"
                  data-testid="legal-discard-confirm"
                  disabled={writes.discard.isPending}
                  onClick={() => {
                    if (!savedId) return;
                    void guard(() => writes.discard.mutateAsync(savedId))
                      .then(() => {
                        setDiscarding(false);
                        void navigate({ to: "/admin/legal", search: { outcome: "discarded" } });
                      })
                      .catch((failure: unknown) => setError(legalRefusalKey(failure)));
                  }}
                >
                  {t("admin.legal.action.discardDraft")}
                </Button>
              </PanelFooter>
            </AlertDialogContent>
          </AlertDialog>
          {publishing && savedId ? (
            <LegalPublishDialog
              id={savedId}
              version={version}
              document={document}
              first={first}
              noticeDays={facts.notice_days}
              guard={guard}
              onClose={() => setPublishing(false)}
              onPublished={() => {
                setPublishing(false);
                void navigate({ to: "/admin/legal", search: { outcome: "published", version } });
              }}
            />
          ) : null}
        </div>
      )}
    </StepUpGate>
  );
}
