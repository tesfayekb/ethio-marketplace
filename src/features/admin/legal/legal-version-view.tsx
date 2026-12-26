import { noteFailure } from "@/components/shell/failure-reason";
import { useLanguageName } from "@/i18n/language-name";
import { offered } from "@/i18n/read-with-values";
import { LoadingState } from "@/components/ui/loading-state";
import { Field } from "@/components/forms/field";
import { useFormGate } from "@/components/forms/use-form-gate";
import { Link } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { NativeSelect } from "@/components/ui/native-select";
import { Textarea } from "@/components/ui/textarea";
import { unknownTokens } from "@/features/legal/legal-markdown";
import { Button } from "@/components/ui/button";
import { useCountries } from "@/features/admin/users/use-admin-users";
import { StepUpGate } from "@/features/auth/mfa/step-up-gate";
import { LegalText } from "@/features/legal/legal-text";
import { useI18n, type MessageKey } from "@/i18n";
import { ownValue } from "@/lib/own-key";
import {
  LEGAL_REFUSALS,
  legalRefusalKey,
  legalRefusalName,
  FACT_KEYS,
  acceptancesCsv,
  exportLegalAcceptances,
  fillFacts,
  kindKey,
  legalFileName,
  lineDiff,
  saveTextFile,
  versionStatus,
} from "./legal-service";
import { useLegalWrites, useLegalDocuments, useLegalSettings, useLegalVersion } from "./use-legal";
import { dateFormatter } from "@/lib/format";
import { isUnknownVersion } from "./unknown-version";
import { FailureNotice } from "@/components/shell/failure-notice";
import { useRetryFailed } from "@/components/shell/use-retry-failed";
import { useMayCall } from "@/features/permissions/use-may-call";
import { LEGAL_EDITOR_ACTS } from "@/features/legal/legal-editor-acts";

/** Bundle 22 turn 13 — Compare: this version's text against the previous version's, line by line. */
function CompareText({
  previousId,
  previousNumber,
  text,
  lang,
  languageName,
}: {
  previousId: string;
  previousNumber: number;
  text: string;
  lang: string;
  languageName: string;
}) {
  const { t, tv } = useI18n();
  const previous = useLegalVersion(previousId);
  if (previous.isPending) return <LoadingState label={t("common.loading")} />;
  if (previous.error)
    return (
      <FailureNotice
        error={previous.error}
        testid="legal-previous-failed"
        subject={t("admin.legal.error.load")}
        onRetry={() => void previous.refetch()}
      />
    );
  const previousText =
    lang === "en"
      ? previous.data.body_en
      : lang === "am"
        ? previous.data.body_am
        : (ownValue(previous.data.texts, lang) ?? "");
  const lines = lineDiff(previousText, text);
  const changed = lines.some((line) => line.kind !== "same");
  return (
    <section data-testid="legal-diff" className="min-w-0 space-y-2">
      <h2 className="font-semibold">
        {tv("admin.legal.compare.title", { n: previousNumber, language: languageName })}
      </h2>
      {changed ? (
        <div className="space-y-0.5 rounded-md border border-border p-2 font-mono text-sm">
          {lines.map((line, index) =>
            line.kind === "same" ? (
              <p key={index} className="whitespace-pre-wrap break-words text-muted-foreground">
                {line.text || " "}
              </p>
            ) : (
              <p
                key={index}
                data-testid={line.kind === "added" ? "legal-diff-added" : "legal-diff-removed"}
                className={
                  line.kind === "added"
                    ? "whitespace-pre-wrap break-words bg-success-soft text-foreground"
                    : "whitespace-pre-wrap break-words bg-destructive-soft text-foreground line-through"
                }
              >
                <span className="sr-only">
                  {t(
                    line.kind === "added"
                      ? "admin.legal.compare.added"
                      : "admin.legal.compare.removed",
                  )}
                  {": "}
                </span>
                <span aria-hidden="true">{line.kind === "added" ? "+ " : "− "}</span>
                {line.text || " "}
              </p>
            ),
          )}
        </div>
      ) : (
        <p data-testid="legal-diff-none">{t("admin.legal.compare.none")}</p>
      )}
    </section>
  );
}

export function LegalVersionView({
  versionId,
  openTranslation = false,
}: {
  versionId: string;
  /** Bundle 22 turn 32 (INC-825) — the card's Add translation opens the panel on arrival. */
  openTranslation?: boolean;
}) {
  const { t, tv, language } = useI18n();
  const retryFailed = useRetryFailed();
  const { mayCall } = useMayCall();
  const version = useLegalVersion(versionId);
  const settings = useLegalSettings();
  const documents = useLegalDocuments();
  const countries = useCountries();
  const writes = useLegalWrites();
  const [lang, setLang] = useState("en");
  const [comparing, setComparing] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [exported, setExported] = useState<number | null>(null);
  // INC-1280 (D45) — the export's refusal keeps its own words.
  const [exportFailed, setExportFailed] = useState<MessageKey | null>(null);
  const [addingTranslation, setAddingTranslation] = useState(openTranslation);
  const [translationLanguage, setTranslationLanguage] = useState("");
  const [translationBody, setTranslationBody] = useState("");
  const translationGate = useFormGate(addingTranslation ? 1 : 0);
  const [translationError, setTranslationError] = useState<MessageKey | null>(null);
  const [translationErrorName, setTranslationErrorName] = useState("");
  const [translationSaved, setTranslationSaved] = useState(false);
  const [translationSaving, setTranslationSaving] = useState(false);
  const [importedFile, setImportedFile] = useState<string | null>(null);
  const panel = useRef<HTMLElement>(null);
  const languageSelect = useRef<HTMLSelectElement>(null);
  const focused = useRef(false);
  const row = version.data;
  useEffect(() => {
    if (!openTranslation || !addingTranslation || !row || focused.current || !panel.current) return;
    focused.current = true;
    const reduced =
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    panel.current.scrollIntoView({ block: "start", behavior: reduced ? "auto" : "smooth" });
    languageSelect.current?.focus({ preventScroll: true });
  }, [openTranslation, addingTranslation, row]);
  const availableLanguages = row?.missing_languages ?? [];
  const languageName = useLanguageName();
  const siblings = documents.data?.find((doc) => doc.document_id === row?.document_id)?.versions;
  const previous = row
    ? siblings?.filter((v) => v.version < row.version).sort((a, b) => b.version - a.version)[0]
    : undefined;
  const unknown = isUnknownVersion(version.error);
  const kind = row ? kindKey(row.kind) : null;
  const facts = row?.status === "published" ? (row.settings_snapshot ?? {}) : (settings.data ?? {});
  const text = row
    ? lang === "en"
      ? row.body_en
      : lang === "am"
        ? row.body_am
        : (ownValue(row.texts, lang) ?? "")
    : "";
  const tokens = unknownTokens(translationBody, facts);
  const emptyFacts = [
    ...new Set([...translationBody.matchAll(/\{\{([a-z_]+)\}\}/g)].map((m) => m[1] ?? "")),
  ].filter((name) => {
    const fact = ownValue(facts, name);
    return fact === null || (fact !== undefined && String(fact).trim() === "");
  });
  const date = (value: string | null) =>
    value ? dateFormatter("day", language).format(new Date(value)) : "—";
  return (
    <StepUpGate>
      {(guard) => (
        <div data-testid="legal-version-view" className="min-w-0 space-y-4">
          {version.isPending || documents.isPending ? (
            <LoadingState label={t("common.loading")} />
          ) : null}
          {unknown ? (
            <p data-testid="legal-version-not-found">{t("admin.legal.notFound")}</p>
          ) : version.error || settings.error || documents.error ? (
            <FailureNotice
              error={version.error ?? settings.error ?? documents.error}
              testid="legal-version-view-failed"
              subject={t("admin.legal.error.load")}
              onRetry={retryFailed}
            />
          ) : null}
          {row ? (
            <>
              <div data-print-root className="flex min-w-0 flex-col gap-4">
                <h1 className="break-words text-lg font-semibold">
                  {kind ? t(kind) : row.kind}
                  {" · "}
                  {row.country_code
                    ? (countries.data?.find((c) => c.code === row.country_code)?.nameEn ??
                      row.country_code)
                    : t("admin.legal.scope.global")}
                  {" · "}
                  {tv("admin.legal.version", { n: String(row.version) })}
                  {" · "}
                  {row.label}
                </h1>
                {siblings ? (
                  <p>
                    {tv(
                      `admin.legal.status.${versionStatus(row, siblings, Date.now())}`,
                      offered({
                        date: date(row.effective_at),
                      }),
                    )}
                  </p>
                ) : null}
                {row.status === "published" ? (
                  <>
                    <p>
                      {t("admin.legal.publish.effective")}
                      {": "}
                      {date(row.effective_at)}
                    </p>
                    <p>{tv("admin.legal.publishedOn", { date: date(row.published_at) })}</p>
                  </>
                ) : null}
                <section className="space-y-2 print:hidden">
                  <h2 className="font-semibold">{t("admin.legal.view.changelog")}</h2>
                  <p data-testid="legal-view-changelog" className="whitespace-pre-line break-words">
                    {row.changelog}
                  </p>
                </section>
                <div className="flex flex-wrap gap-2 print:hidden">
                  {["en", "am", ...Object.keys(row.texts)].map((l) => (
                    <Button
                      key={l}
                      data-testid={`legal-view-tab-${l}`}
                      variant={l === lang ? "default" : "outline"}
                      aria-pressed={lang === l}
                      onClick={() => setLang(l)}
                    >
                      {languageName(l, availableLanguages)}
                    </Button>
                  ))}
                  <span className="grow" />
                  <Button
                    variant="outline"
                    data-testid="legal-download"
                    onClick={() =>
                      saveTextFile(
                        legalFileName(row.kind, row.country_code, row.version, `${lang}.md`),
                        fillFacts(text, facts),
                        "text/markdown;charset=utf-8",
                      )
                    }
                  >
                    {t("admin.legal.action.download")}
                  </Button>
                  <Button
                    variant="outline"
                    data-testid="legal-print"
                    onClick={() => window.print()}
                  >
                    {t("admin.legal.action.print")}
                  </Button>
                  {previous ? (
                    <Button
                      variant="outline"
                      data-testid="legal-compare"
                      aria-expanded={comparing}
                      onClick={() => setComparing((open) => !open)}
                    >
                      {t("admin.legal.action.compare")}
                    </Button>
                  ) : null}
                </div>
                {comparing && previous ? (
                  <div className="print:hidden">
                    <CompareText
                      previousId={previous.version_id}
                      previousNumber={previous.version}
                      text={text}
                      lang={lang}
                      languageName={languageName(lang, availableLanguages)}
                    />
                  </div>
                ) : null}
                <div className={openTranslation ? "order-2" : undefined}>
                  <LegalText text={text} facts={facts} toc />
                </div>
                {row.status === "published" && mayCall({ door: "admin_add_legal_translation" }) ? (
                  <section ref={panel} className="min-w-0 scroll-mt-20 space-y-3 print:hidden">
                    <Button
                      data-testid="legal-translation-add"
                      variant="outline"
                      aria-expanded={addingTranslation}
                      onClick={() => {
                        setAddingTranslation((open) => !open);
                        setTranslationSaved(false);
                        setTranslationError(null);
                      }}
                    >
                      {t("admin.legal.translation.add")}
                    </Button>
                    {addingTranslation ? (
                      <div data-testid="legal-translation-panel" className="min-w-0 space-y-3">
                        <Field
                          id="legal-translation-language"
                          field="language"
                          label={<>{t("language.label")}</>}
                          required
                          marked={false}
                          gate={translationGate}
                          blank={!translationLanguage}
                          refusal={
                            translationGate.marks.find((mark) => mark.field === "language") ?? null
                          }
                          family={LEGAL_REFUSALS}
                        >
                          {(control) => (
                            <NativeSelect
                              ref={languageSelect}
                              {...control}
                              data-testid="legal-translation-language"
                              className="w-full"
                              value={translationLanguage}
                              disabled={translationSaving}
                              onChange={(e) => {
                                setTranslationLanguage(e.target.value);
                                setTranslationSaved(false);
                                setTranslationError(null);
                              }}
                            >
                              <option value="">{t("language.label")}</option>
                              {availableLanguages.map((l) => (
                                <option key={l.code} value={l.code}>
                                  {languageName(l.code, availableLanguages)}
                                </option>
                              ))}
                            </NativeSelect>
                          )}
                        </Field>
                        <Field
                          id="legal-translation-body"
                          field="body"
                          label={
                            <>
                              {tv("admin.legal.field.textField", {
                                language: languageName(translationLanguage, availableLanguages),
                              })}
                            </>
                          }
                          required
                          gate={translationGate}
                          blank={!translationBody.trim()}
                          refusal={
                            translationGate.marks.find((mark) => mark.field === "body") ?? null
                          }
                          family={LEGAL_REFUSALS}
                          hint={
                            <p className="text-sm text-muted-foreground">
                              {tv("admin.legal.count", {
                                count: translationBody.length,
                                max: "200000",
                              })}
                            </p>
                          }
                        >
                          {(control) => (
                            <Textarea
                              {...control}
                              data-testid="legal-translation-body"
                              className="min-h-72 text-base"
                              value={translationBody}
                              disabled={translationSaving}
                              onChange={(e) => {
                                setTranslationBody(e.target.value);
                                setTranslationSaved(false);
                                setTranslationError(null);
                              }}
                            />
                          )}
                        </Field>
                        <label htmlFor="legal-translation-import" className="block text-sm">
                          {t("admin.legal.import.label")}
                        </label>
                        <input
                          id="legal-translation-import"
                          data-testid="legal-translation-import"
                          type="file"
                          accept=".md,.txt,text/markdown,text/plain"
                          className="block w-full min-w-0 text-sm"
                          disabled={translationSaving}
                          onChange={(e) => {
                            const input = e.currentTarget;
                            const file = input.files?.[0];
                            input.value = "";
                            if (!file) return;
                            setImportedFile(null);
                            setTranslationError(null);
                            setTranslationSaved(false);
                            void file
                              .text()
                              .then((body) => {
                                if (body.length > 200000) {
                                  setTranslationError("admin.legal.import.tooBig");
                                  return;
                                }
                                setTranslationBody(body);
                                setImportedFile(file.name);
                              })
                              .catch((failure: unknown) => {
                                noteFailure("[client-error] legal translation import", failure);
                                setTranslationError("admin.legal.import.failed");
                              });
                          }}
                        />
                        {importedFile ? (
                          <p role="status">
                            {tv("admin.legal.import.done", { file: importedFile })}
                          </p>
                        ) : null}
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
                        <LegalText text={translationBody} facts={facts} />
                        <p className="text-sm text-muted-foreground">
                          {t("admin.legal.translation.hint")}
                        </p>
                        <Button
                          data-testid="legal-translation-save"
                          disabled={
                            translationSaving || !translationLanguage || !translationBody.trim()
                          }
                          onClick={() => {
                            setTranslationError(null);
                            setTranslationSaved(false);
                            if (!translationGate.try()) return;
                            if (translationBody.length > 200000) {
                              setTranslationError("admin.legal.error.tooLong");
                              return;
                            }
                            const input = {
                              versionId: row.version_id,
                              language: translationLanguage,
                              body: translationBody,
                            };
                            setTranslationSaving(true);
                            void guard(() => writes.translation.mutateAsync(input))
                              .then(() => {
                                setLang(input.language);
                                setTranslationSaved(true);
                                setAddingTranslation(false);
                                setTranslationLanguage("");
                                setTranslationBody("");
                                setImportedFile(null);
                              })
                              .catch((failure: unknown) => {
                                noteFailure("[client-error] legal translation save", failure);
                                setTranslationErrorName(legalRefusalName(failure));
                                setTranslationError(legalRefusalKey(failure));
                              })
                              .finally(() => setTranslationSaving(false));
                          }}
                        >
                          {t("admin.legal.translation.save")}
                        </Button>
                        {translationError ? (
                          <p role="alert" className="text-destructive">
                            {tv(
                              translationError,
                              offered({ max: "200000", name: translationErrorName }),
                            )}
                          </p>
                        ) : null}
                      </div>
                    ) : null}
                    {translationSaved ? (
                      <p role="status">{t("admin.legal.translation.saved")}</p>
                    ) : null}
                  </section>
                ) : null}
              </div>
              {row.status === "published" && mayCall({ door: "admin_export_legal_acceptances" }) ? (
                <section data-testid="legal-export-section" className="space-y-2 print:hidden">
                  <Button
                    variant="outline"
                    data-testid="legal-export"
                    disabled={exporting}
                    onClick={() => {
                      setExporting(true);
                      setExported(null);
                      setExportFailed(null);
                      void guard(() => exportLegalAcceptances(row.version_id))
                        .then((answer) => {
                          saveTextFile(
                            legalFileName(
                              row.kind,
                              row.country_code,
                              row.version,
                              "acceptances.csv",
                            ),
                            acceptancesCsv(answer.rows),
                            "text/csv;charset=utf-8",
                          );
                          setExported(answer.rows.length);
                        })
                        .catch((failure: unknown) => {
                          noteFailure("[client-error] legal export", failure);
                          setExportFailed(legalRefusalKey(failure));
                        })
                        .finally(() => setExporting(false));
                    }}
                  >
                    {t("admin.legal.action.export")}
                  </Button>
                  {exported !== null ? (
                    <p role="status" data-testid="legal-export-done">
                      {tv("admin.legal.export.done", { count: exported })}
                    </p>
                  ) : null}
                  {exportFailed ? (
                    <p role="alert" className="text-destructive">
                      {t(exportFailed)}
                    </p>
                  ) : null}
                </section>
              ) : null}
              {row.status === "published" ? (
                <section data-testid="legal-view-facts" className="space-y-3 print:hidden">
                  <h2 className="font-semibold">{t("admin.legal.view.facts")}</h2>
                  <dl className="grid gap-3 sm:grid-cols-2">
                    {FACT_KEYS.map((key) => (
                      <div key={key} className="min-w-0">
                        <dt className="text-sm font-medium">{t(`admin.legal.fact.${key}`)}</dt>
                        <dd className="whitespace-pre-line break-words text-sm">
                          {String(ownValue(facts, key) ?? t("admin.legal.facts.notSet"))}
                        </dd>
                      </div>
                    ))}
                  </dl>
                </section>
              ) : (
                <>
                  <p>{t("admin.legal.view.draftFacts")}</p>
                  {LEGAL_EDITOR_ACTS.some((act) => mayCall(act)) ? (
                    <Button asChild data-testid="legal-edit-draft">
                      <Link
                        to="/admin/legal/edit"
                        search={{
                          kind: row.kind,
                          ...(row.country_code ? { country: row.country_code } : {}),
                        }}
                      >
                        {t("admin.legal.action.editDraft")}
                      </Link>
                    </Button>
                  ) : null}
                </>
              )}
            </>
          ) : null}
          <Button asChild variant="ghost" data-testid="legal-back">
            <Link to="/admin/legal">{t("admin.legal.action.back")}</Link>
          </Button>
        </div>
      )}
    </StepUpGate>
  );
}
