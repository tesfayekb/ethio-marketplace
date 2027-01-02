import { offered } from "@/i18n/read-with-values";
import { LoadingState } from "@/components/ui/loading-state";
import {
  PanelHeader,
  PanelBody,
  PanelFooter,
  PanelSubject,
} from "@/components/ui/dialog-parts-facade";
import { Field } from "@/components/forms/field";
import { useFormGate } from "@/components/forms/use-form-gate";
import { compareCodes } from "@/lib/reader-locale";
import { Link, useSearch } from "@tanstack/react-router";
import { useState } from "react";
import { PageCard } from "@/components/shell/page-card";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { NativeSelect } from "@/components/ui/native-select";
import { Textarea } from "@/components/ui/textarea";
import { useCountries } from "@/features/admin/users/use-admin-users";
import { StepUpGate } from "@/features/auth/mfa/step-up-gate";
import { legalTextFor } from "@/features/legal/legal-reader";
import { LegalText } from "@/features/legal/legal-text";
import { useI18n, type MessageKey } from "@/i18n";
import { ownValue } from "@/lib/own-key";
import { numberOf, parseNumber } from "@/lib/parse-input";
import {
  LEGAL_KINDS,
  kindKey,
  legalRefusalKey,
  reviewState,
  versionStatus,
  type LegalDocument,
} from "./legal-service";
import { LegalFactsCard } from "./legal-facts-card";
import { useLegalDocuments, useLegalSettings, useLegalVersion, useLegalWrites } from "./use-legal";
import { dateFormatter } from "@/lib/format";
import { formatCountryName } from "@/lib/reader-locale";
import { FailureNotice } from "@/components/shell/failure-notice";
import { useRetryFailed } from "@/components/shell/use-retry-failed";
import { useMayCall } from "@/features/permissions/use-may-call";
import { LEGAL_EDITOR_ACTS } from "@/features/legal/legal-editor-acts";

/** Bundle 22 turn 13 — the text in force, read in place (its facts as frozen at publishing). */
function InForceText({ id }: { id: string }) {
  const { t, language } = useI18n();
  const version = useLegalVersion(id);
  if (version.isPending) return <LoadingState label={t("common.loading")} />;
  if (version.error)
    return (
      <FailureNotice
        error={version.error}
        testid="legal-version-failed"
        subject={t("admin.legal.error.load")}
        onRetry={() => void version.refetch()}
      />
    );
  const selected = legalTextFor(version.data, language);
  return (
    <div data-testid="legal-read-text" className="rounded-md bg-muted/40 p-3">
      {selected.fallback ? (
        <p data-testid="legal-fallback-note" className="text-sm text-muted-foreground">
          {t("legal.fallbackNote")}
        </p>
      ) : null}
      <LegalText text={selected.text} facts={version.data.settings_snapshot ?? {}} />
    </div>
  );
}

export function LegalPage() {
  const { t, tv, language } = useI18n();
  const retryFailed = useRetryFailed();
  const feedback = useSearch({ from: "/admin/legal" });
  const { mayCall } = useMayCall();
  const documents = useLegalDocuments();
  const settings = useLegalSettings();
  /**
   * L11c — the review period as a number once the settings are read, by the one parser (a whole
   * number of at least 1); null draws the line without it.
   */
  const reviewMonths = numberOf(
    parseNumber(String(settings.data?.review_months ?? ""), { integer: true, min: 1 }),
  );
  const countries = useCountries();
  const [reading, setReading] = useState<Set<string>>(new Set());
  const [selected, setSelected] = useState<Record<string, string>>({});
  const mayEdit = mayCall({ door: "admin_save_legal_draft" });
  // INC-1370 — Edit draft opens the editor, which admits a viewer who may save or publish.
  const mayOpenDraft = LEGAL_EDITOR_ACTS.some((act) => mayCall(act));
  // INC-1310 — Mark reviewed is switched by the door it calls (DEC-507).
  const mayMarkReviewed = mayCall({ door: "admin_mark_legal_reviewed" });
  const writes = useLegalWrites();
  // Bundle 22 turn 20 (DEC-219) — the one review dialog: the document under review, the note, the error line.
  const [reviewing, setReviewing] = useState<string | null>(null);
  const reviewDocument = documents.data?.find((doc) => doc.document_id === reviewing);
  const [reviewNote, setReviewNote] = useState("");
  const reviewGate = useFormGate(reviewing ?? "");
  const [reviewError, setReviewError] = useState<MessageKey | null>(null);
  const [reviewSaved, setReviewSaved] = useState(false);
  const now = Date.now();
  const date = (value: string | null) =>
    value ? dateFormatter("day", language).format(new Date(value)) : "—";
  const scope = (code: string | null) =>
    code ? formatCountryName(code, language) : t("admin.legal.scope.global");
  const editorLink = (kind: string, country: string | null, testid: string, draft = false) => (
    <Button asChild variant="outline" data-testid={testid}>
      <Link to="/admin/legal/edit" search={{ kind, ...(country ? { country } : {}) }}>
        {t(draft ? "admin.legal.action.editDraft" : "admin.legal.action.newVersion")}
      </Link>
    </Button>
  );
  const renderDocument = (doc: LegalDocument) => {
    const draft = doc.versions.find((v) => v.status === "draft");
    return (
      <div
        key={doc.document_id}
        data-testid={`legal-doc-${doc.kind}-${doc.country_code ?? "global"}`}
        className="min-w-0 space-y-3"
      >
        <h3 className="font-semibold">{scope(doc.country_code)}</h3>
        {doc.review ? (
          <div
            data-testid="legal-review"
            data-state={reviewState(doc.review, now)}
            data-due-at={doc.review.due_at ?? ""}
            className="space-y-1 text-sm"
          >
            <p>
              {doc.review.by_name
                ? tv("admin.legal.review.lastBy", {
                    name: doc.review.by_name,
                    date: date(doc.review.at),
                  })
                : tv("admin.legal.review.lastOn", { date: date(doc.review.at) })}
            </p>
            {doc.review.kind === "review" && doc.review.note ? (
              <p className="break-words">
                {tv("admin.legal.review.note", { note: doc.review.note })}
              </p>
            ) : null}
            {reviewState(doc.review, now) === "overdue" ? (
              <p data-testid="legal-review-overdue" className="text-destructive">
                {tv("admin.legal.review.overdue", { date: date(doc.review.due_at) })}
              </p>
            ) : reviewState(doc.review, now) === "due" ? (
              <p data-testid="legal-review-due">
                {tv("admin.legal.review.due", { date: date(doc.review.due_at) })}
              </p>
            ) : null}
            {mayMarkReviewed ? (
              <Button
                variant="outline"
                data-testid="legal-review-mark"
                onClick={() => {
                  setReviewing(doc.document_id);
                  setReviewNote("");
                  setReviewError(null);
                  setReviewSaved(false);
                }}
              >
                {t("admin.legal.action.markReviewed")}
              </Button>
            ) : null}
          </div>
        ) : null}
        {doc.versions
          .filter((v) =>
            ["inForce", "scheduled", "draft"].includes(versionStatus(v, doc.versions, now)),
          )
          .map((v) => {
            const status = versionStatus(v, doc.versions, now);
            const missingLanguages = v.missing_languages;
            return (
              <div
                key={v.version_id}
                data-testid={
                  status === "draft"
                    ? "legal-draft"
                    : status === "inForce"
                      ? "legal-in-force"
                      : "legal-scheduled"
                }
                className="space-y-1 text-sm"
              >
                <p className="break-words font-medium">
                  {tv("admin.legal.version", { n: String(v.version) })}
                  {" · "}
                  {v.label}
                </p>
                <p>
                  {tv(
                    status === "scheduled"
                      ? "admin.legal.status.scheduled"
                      : status === "draft"
                        ? "admin.legal.status.draft"
                        : "admin.legal.status.inForce",
                    offered({ date: date(v.effective_at) }),
                  )}
                </p>
                {v.status === "published" ? (
                  <>
                    <p>
                      {t(
                        v.material
                          ? "admin.legal.change.material"
                          : "admin.legal.change.correction",
                      )}
                    </p>
                    <p>
                      {tv(
                        v.published_by_name ? "admin.legal.publishedBy" : "admin.legal.publishedOn",
                        offered({ date: date(v.published_at), name: v.published_by_name ?? "" }),
                      )}
                    </p>
                    <p>{tv("admin.legal.acceptedBy", { count: v.acceptances ?? 0 })}</p>
                    {typeof v.signed_in_unaccepted === "number" ? (
                      <p data-testid="legal-signed-in-unaccepted">
                        {tv("admin.legal.signedInUnaccepted", { count: v.signed_in_unaccepted })}
                      </p>
                    ) : null}
                    {status === "inForce" ? (
                      <>
                        <Button
                          variant="outline"
                          data-testid="legal-read"
                          aria-expanded={reading.has(v.version_id)}
                          onClick={() =>
                            setReading((prev) => {
                              const next = new Set(prev);
                              if (next.has(v.version_id)) next.delete(v.version_id);
                              else next.add(v.version_id);
                              return next;
                            })
                          }
                        >
                          {t(
                            reading.has(v.version_id)
                              ? "admin.legal.action.hide"
                              : "admin.legal.action.read",
                          )}
                        </Button>
                        {/* Bundle 22 turn 32 (INC-825) — open the version in force, or add a language to it. */}
                        <Button asChild variant="outline">
                          <Link
                            to="/admin/legal/$versionId"
                            params={{ versionId: v.version_id }}
                            data-testid="legal-view-inforce"
                          >
                            {t("admin.legal.action.view")}
                          </Link>
                        </Button>
                        {mayCall({ door: "admin_add_legal_translation" }) &&
                        missingLanguages.length > 0 ? (
                          <Button asChild variant="outline">
                            <Link
                              to="/admin/legal/$versionId"
                              params={{ versionId: v.version_id }}
                              search={{ translate: "1" }}
                              data-testid="legal-translate-inforce"
                            >
                              {t("admin.legal.translation.add") +
                                ": " +
                                missingLanguages.map((l) => l.name_en).join(", ")}
                            </Link>
                          </Button>
                        ) : null}
                        {reading.has(v.version_id) ? <InForceText id={v.version_id} /> : null}
                      </>
                    ) : null}
                  </>
                ) : mayOpenDraft ? (
                  editorLink(doc.kind, doc.country_code, "legal-edit-draft", true)
                ) : null}
              </div>
            );
          })}
        {!draft && mayEdit ? editorLink(doc.kind, doc.country_code, "legal-new-version") : null}
        {doc.versions.length ? (
          <h4 className="text-sm font-medium">{t("admin.legal.allVersions")}</h4>
        ) : null}
        {doc.versions.length ? (
          <ul data-testid="legal-history" className="space-y-2">
            {doc.versions.map((v) => (
              <li
                key={v.version_id}
                data-testid="legal-history-row"
                data-version={v.version}
                className="flex min-w-0 flex-wrap items-center gap-2 text-sm"
              >
                <span className="break-words">
                  {tv("admin.legal.version", { n: String(v.version) })}
                  {" · "}
                  {v.label}
                  {" · "}
                  {tv(
                    `admin.legal.status.${versionStatus(v, doc.versions, now)}`,
                    offered({
                      date: date(v.effective_at),
                    }),
                  )}
                  {" · "}
                  {date(v.published_at ?? v.created_at)}
                </span>
                <Button asChild variant="ghost" data-testid="legal-view-link">
                  <Link to="/admin/legal/$versionId" params={{ versionId: v.version_id }}>
                    {t("admin.legal.action.view")}
                  </Link>
                </Button>
              </li>
            ))}
          </ul>
        ) : null}
      </div>
    );
  };
  const scratch =
    documents.data?.filter((doc) => !(LEGAL_KINDS as readonly string[]).includes(doc.kind)) ?? [];
  return (
    <StepUpGate>
      {(guard) => (
        <div data-testid="legal-page" className="min-w-0 space-y-4">
          <h1 className="text-lg font-semibold">{t("admin.section.legal.title")}</h1>
          {feedback.outcome ? (
            <p role="status">
              {feedback.outcome === "discarded"
                ? t("admin.legal.discarded")
                : tv("admin.legal.published", { n: String(feedback.version) })}
            </p>
          ) : null}
          {reviewSaved ? (
            <p role="status" data-testid="legal-review-saved">
              {t("admin.legal.review.saved")}
            </p>
          ) : null}
          {documents.isPending || settings.isPending ? (
            <LoadingState label={t("common.loading")} />
          ) : null}
          {documents.error || settings.error || countries.error ? (
            <FailureNotice
              error={documents.error ?? settings.error ?? countries.error}
              testid="legal-page-failed"
              subject={t("admin.legal.error.load")}
              onRetry={retryFailed}
            />
          ) : null}
          {/* INC-1827 — what each kind holds is said once it is known: while the read runs or after it
              failed, "No version yet" would be untrue. */}
          {(documents.data === undefined ? [] : LEGAL_KINDS).map((kind) => {
            const docs = (documents.data ?? [])
              .filter((doc) => doc.kind === kind)
              .sort((a, b) => compareCodes(a.country_code ?? "", b.country_code ?? ""));
            const available = (countries.data ?? []).filter(
              (c) => !docs.some((doc) => doc.country_code === c.code),
            );
            const picked = ownValue(selected, kind) ?? "";
            return (
              <PageCard key={kind} testid={`legal-kind-${kind}`} className="space-y-4">
                <h2 className="text-lg font-semibold">
                  {t(kindKey(kind) ?? "admin.legal.otherDocuments")}
                </h2>
                {docs.map(renderDocument)}
                {docs.length === 0 ? (
                  <div className="space-y-2">
                    <p>{t("admin.legal.none")}</p>
                    {mayEdit ? editorLink(kind, null, "legal-new-version") : null}
                  </div>
                ) : null}
                {mayEdit ? (
                  <div className="space-y-2">
                    <div className="flex flex-wrap gap-2">
                      <Field
                        id={`legal-country-${kind}`}
                        field="country"
                        label={t("admin.legal.addCountry.label")}
                        required
                        marked={false}
                        refusal={null}
                        hint={t("admin.legal.addCountry.help")}
                      >
                        {(control) => (
                          <NativeSelect
                            {...control}
                            data-testid="legal-add-country-select"
                            className="grow"
                            value={picked}
                            onChange={(e) =>
                              setSelected((prev) => ({ ...prev, [kind]: e.target.value }))
                            }
                          >
                            <option value="">—</option>
                            {available.map((c) => (
                              <option key={c.code} value={c.code}>
                                {formatCountryName(c.code, language)}
                              </option>
                            ))}
                          </NativeSelect>
                        )}
                      </Field>
                      <Button
                        asChild
                        disabled={!picked}
                        variant="outline"
                        data-testid="legal-add-country"
                      >
                        <Link
                          to="/admin/legal/edit"
                          search={{ kind, ...(picked ? { country: picked } : {}) }}
                          aria-disabled={!picked}
                          onClick={(e) => {
                            if (!picked) e.preventDefault();
                          }}
                        >
                          {t("admin.legal.addCountry.action")}
                        </Link>
                      </Button>
                    </div>
                  </div>
                ) : null}
              </PageCard>
            );
          })}
          {scratch.length ? (
            <PageCard testid="legal-kind-other" className="space-y-4">
              <h2 className="text-lg font-semibold">{t("admin.legal.otherDocuments")}</h2>
              {scratch.map((doc) => (
                <div key={doc.document_id} className="space-y-2">
                  <h3 className="break-words font-medium">{doc.kind}</h3>
                  {renderDocument(doc)}
                </div>
              ))}
            </PageCard>
          ) : null}
          {settings.data ? <LegalFactsCard facts={settings.data} guard={guard} /> : null}
          <Dialog
            open={reviewing !== null}
            onOpenChange={(open) => {
              if (!open && !writes.review.isPending) setReviewing(null);
            }}
          >
            <DialogContent data-testid="legal-review-dialog" bands size="wide">
              <PanelHeader>
                <DialogTitle>{t("admin.legal.review.title")}</DialogTitle>
                <DialogDescription>
                  {reviewMonths === null
                    ? t("admin.legal.review.helpNoDue")
                    : tv("admin.legal.review.help", { count: reviewMonths })}
                </DialogDescription>
              </PanelHeader>
              <PanelBody>
                {reviewDocument === undefined ? null : (
                  <PanelSubject
                    title={t(kindKey(reviewDocument.kind) ?? "admin.legal.otherDocuments")}
                    lines={[scope(reviewDocument.country_code)]}
                  />
                )}
                <Field
                  id="legal-review-note"
                  field="note"
                  label={<>{t("admin.legal.review.noteLabel")}</>}
                  required
                  gate={reviewGate}
                  blank={!reviewNote.trim()}
                  refusal={null}
                >
                  {(control) => (
                    <Textarea
                      {...control}
                      aria-invalid={reviewError === "admin.legal.error.noteRequired" || undefined}
                      aria-describedby={
                        reviewError === "admin.legal.error.noteRequired"
                          ? "legal-review-error"
                          : control["aria-describedby"]
                      }
                      data-testid="legal-review-note"
                      maxLength={2000}
                      value={reviewNote}
                      onChange={(e) => setReviewNote(e.target.value)}
                    />
                  )}
                </Field>
                {reviewError ? (
                  <p
                    role="alert"
                    id="legal-review-error"
                    data-testid="legal-review-error"
                    className="text-destructive"
                  >
                    {t(reviewError)}
                  </p>
                ) : null}
              </PanelBody>
              <PanelFooter>
                <Button
                  variant="outline"
                  size="touch"
                  data-testid="legal-review-cancel"
                  onClick={() => setReviewing(null)}
                >
                  {t("common.cancel")}
                </Button>
                <Button
                  size="touch"
                  data-testid="legal-review-save"
                  disabled={writes.review.isPending}
                  onClick={() => {
                    const note = reviewNote.trim();
                    const documentId = reviewing;
                    if (!documentId) return;
                    if (!reviewGate.try()) {
                      setReviewError("admin.legal.error.noteRequired");
                      return;
                    }
                    setReviewError(null);
                    void guard(() => writes.review.mutateAsync({ documentId, note }))
                      .then(() => {
                        setReviewing(null);
                        setReviewSaved(true);
                      })
                      .catch((failure: unknown) => setReviewError(legalRefusalKey(failure)));
                  }}
                >
                  {t("admin.legal.action.saveReview")}
                </Button>
              </PanelFooter>
            </DialogContent>
          </Dialog>
        </div>
      )}
    </StepUpGate>
  );
}
