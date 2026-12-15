import { Link } from "@tanstack/react-router";
import { Upload } from "lucide-react";
import { useState } from "react";

import { ColumnsButton } from "@/components/shell/columns-button";
import { useHiddenColumns, visibleColumns } from "@/components/shell/columns-state";
import {
  DataTable,
  DataTablePagination,
  type DataTableColumn,
} from "@/components/shell/data-table";
import { FailureNotice } from "@/components/shell/failure-notice";
import { RowActions } from "@/components/shell/row-actions";
import { TableToolbar } from "@/components/shell/table-toolbar";
import { useKeptPage } from "@/components/shell/use-kept-page";
import { TableActionButton, TableActions } from "@/components/shell/table-actions";
import { ActionMessage } from "@/components/ui/action-message";
import { LoadingState } from "@/components/ui/loading-state";
import { JobHealthLine, type JobLineWords } from "@/features/admin-screening/job-line";
import { useLanguageName } from "@/i18n/language-name";
import { StepUpGate } from "@/features/auth/mfa/step-up-gate";
import type { GuardFn } from "@/features/auth/mfa/use-step-up";
import { useMayCall, type PermissionedDoor } from "@/features/permissions/use-may-call";
import { useI18n, type MessageKey } from "@/i18n";
import { formatDate, formatNumber } from "@/lib/format";
import type { JobLine } from "@/lib/job-health";
import { formatCountryName } from "@/lib/reader-locale";

import { AboutTesting } from "./about-testing";
import { SafetyTabs } from "./safety-tabs";
import {
  TEST_SET_KINDS,
  languageRowsOf,
  proofLine,
  runScore,
  useScreeningTests,
  type LanguageRow,
  type ProofLine,
  type TestSetKind,
  type TestSetTarget,
} from "./safety-service";
import { TestSetActDialog, type TestSetAct } from "./test-set-acts";
import { TestSetImport } from "./test-set-import";
import { TEST_RUN_STATE_WORDS, TEST_SET_ACT_WORDS } from "./test-set-words";

type Importing = Readonly<{ target: TestSetTarget | null; restart: boolean; key: number }>;

const PAGE_KEY = "ethio.admin.safety.languages.pageSize";
const TABLE_ID = "admin-safety-languages";
const LOCKED = ["language"];

/** INC-1627 — the job that opens and works the test runs, and its line's words on this page. */
const TEST_RUN_JOB = "screening-test-run";
const JOB_WORDS: JobLineWords = {
  title: "admin.safety.languages.job.title",
  error: "admin.safety.languages.job.error",
  resumed: "admin.safety.languages.job.resumed",
  notPaused: "admin.safety.languages.job.notPaused",
};
const HELD_OUTCOMES: readonly string[] = ["budget_spent", "switch_off", "paused"];

/** A line that says the job is not working the runs: paused, over the day budget or switched off. */
function jobHeld(line: JobLine): boolean {
  return (
    line.kind === "paused" || (line.kind === "lastRun" && HELD_OUTCOMES.includes(line.outcome))
  );
}

/** INC-1622 — the proof line true for its state. */
const PROOF_WORDS: Record<ProofLine, MessageKey> = {
  both: "admin.safety.languages.provenBoth",
  noTest: "admin.safety.languages.notProven.noTest",
  testFailed: "admin.safety.languages.notProven.testFailed",
  noAttack: "admin.safety.languages.notProven.noAttack",
  attackFailed: "admin.safety.languages.notProven.attackFailed",
  stale: "admin.safety.languages.notProven.stale",
};

/**
 * Lane LQ — Admin › AI and safety › Models and languages. Every staff viewer of the sets' reader
 * reads one row for each language and market; each act (bring items, seal, ask for a run) is shown
 * by `mayCall` of its own door, and Start a set only when the languages list and the add door are
 * both callable. Nothing of an item is ever read or drawn.
 */
export function SafetyLanguagesPage() {
  const { t } = useI18n();
  const { mayCall, loading, error } = useMayCall();
  const may = (door: PermissionedDoor) => !loading && mayCall({ door });
  return (
    <StepUpGate>
      {(guard) => (
        <div data-testid="admin-section-safetyLanguages" className="min-w-0 space-y-6">
          <TableActions
            testid="safety-languages-header"
            title={t("admin.safety.languages.title")}
          />
          <SafetyTabs active="languages" />
          <AboutTesting testid="safety-languages-about" />
          {error === null || error === undefined ? null : (
            <FailureNotice error={error} testid="safety-languages-permissions-error" size="line" />
          )}
          {may("admin_screening_tests") ? (
            <LanguagesBody
              guard={guard}
              mayAdd={may("admin_add_screening_test_items")}
              maySeal={may("admin_seal_screening_test_set")}
              mayRun={may("admin_start_screening_test")}
              mayStart={may("admin_add_screening_test_items") && may("admin_list_languages")}
              mayOpenAi={may("admin_ai_features")}
              mayViewJob={may("admin_job_health")}
              mayResumeJob={may("admin_job_resume")}
            />
          ) : null}
        </div>
      )}
    </StepUpGate>
  );
}

function LanguagesBody({
  guard,
  mayAdd,
  maySeal,
  mayRun,
  mayStart,
  mayOpenAi,
  mayViewJob,
  mayResumeJob,
}: {
  guard: GuardFn;
  mayAdd: boolean;
  maySeal: boolean;
  mayRun: boolean;
  mayStart: boolean;
  mayOpenAi: boolean;
  mayViewJob: boolean;
  mayResumeJob: boolean;
}) {
  const { t, tv, language } = useI18n();
  const nameOf = useLanguageName();
  const tests = useScreeningTests(true);
  const { page, setPage, pageSize, setPageSize, pageSizeOptions } = useKeptPage(PAGE_KEY);
  const [hidden, toggleColumn] = useHiddenColumns(TABLE_ID);
  const [importing, setImporting] = useState<Importing | null>(null);
  const [act, setAct] = useState<TestSetAct | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [jobProblem, setJobProblem] = useState<string | null>(null);
  const entries = tests.data ?? [];
  const rows = tests.data === undefined ? undefined : languageRowsOf(tests.data);
  const num = (value: number) => formatNumber(value, language);
  const readOnly = !mayAdd && !maySeal && !mayRun;
  // INC-1627 — a run drawn as running is worked by the job: its line says when the job is held.
  const running = entries.some((entry) => entry.running !== null);

  const openImport = (target: TestSetTarget | null, restart: boolean) => {
    setNotice(null);
    setImporting((current) => ({ target, restart, key: (current?.key ?? 0) + 1 }));
  };

  const kindCell = (row: LanguageRow, kind: TestSetKind) => {
    const entry = row[kind];
    const id = `${row.language}-${row.country}-${kind}`;
    if (entry === null)
      return (
        <span className="text-muted-foreground" data-testid={`safety-languages-${id}`}>
          {t("admin.safety.languages.noSet")}
        </span>
      );
    const proof = proofLine(row);
    const judges = [entry.last?.first, entry.last?.second].filter(
      (stamp) => stamp !== null && stamp !== undefined,
    );
    return (
      <div className="min-w-0 space-y-1 text-sm" data-testid={`safety-languages-${id}`}>
        {entry.proven === null || proof === null ? null : (
          <p
            className="font-medium"
            title={t(PROOF_WORDS[proof])}
            data-testid={`safety-languages-${id}-proven`}
            data-state={proof}
          >
            {t(entry.proven ? "admin.safety.languages.proven" : "admin.safety.languages.notProven")}
            <span className="block text-xs font-normal text-muted-foreground">
              {t(PROOF_WORDS[proof])}
            </span>
          </p>
        )}
        <p data-testid={`safety-languages-${id}-active`}>
          {entry.active === null
            ? t("admin.safety.languages.noActive")
            : tv("admin.safety.languages.active", {
                count: num(entry.active.items),
                pass: num(entry.active.counts.pass),
                refuse: num(entry.active.counts.refuse),
                hold: num(entry.active.counts.hold),
              })}
        </p>
        {entry.draft === null ? null : (
          <p data-testid={`safety-languages-${id}-draft`}>
            {tv("admin.safety.languages.draft", { count: num(entry.draft.items) })}
          </p>
        )}
        {entry.running === null ? null : (
          <p data-testid={`safety-languages-${id}-running`}>
            {tv("admin.safety.languages.running", {
              done: num(entry.running.done),
              total: num(entry.running.total),
            })}
          </p>
        )}
        {entry.requested && entry.running === null ? (
          <p data-testid={`safety-languages-${id}-requested`}>
            {t("admin.safety.languages.requested")}
          </p>
        ) : null}
        {entry.last === null ? null : (
          <p data-testid={`safety-languages-${id}-last`}>
            {tv("admin.safety.languages.last", {
              state: t(TEST_RUN_STATE_WORDS[entry.last.state]),
              when: formatDate("dayTime", entry.last.finishedAt, language),
            })}{" "}
            {tv("admin.safety.quality.score", {
              right: num(runScore(entry.last).right),
              total: num(entry.last.total),
              share: formatNumber(
                Math.round(runScore(entry.last).share * 100) / 100,
                language,
                "percent",
              ),
            })}
          </p>
        )}
        {judges.length === 0 ? null : (
          <p
            className="text-xs text-muted-foreground"
            data-testid={`safety-languages-${id}-judges`}
          >
            {tv("admin.safety.languages.judges", {
              list: judges
                .map((stamp) =>
                  tv("admin.safety.languages.judge", {
                    model: stamp.model,
                    version: stamp.version ?? "",
                  }).trim(),
                )
                .join(", "),
            })}
          </p>
        )}
      </div>
    );
  };

  const allColumns: DataTableColumn<LanguageRow>[] = [
    {
      key: "language",
      header: t("admin.safety.languages.col.language"),
      cell: (row) => <span className="font-medium">{nameOf(row.language)}</span>,
      priority: "primary",
      size: "name",
      card: "title",
    },
    {
      key: "market",
      header: t("admin.safety.languages.col.market"),
      cell: (row) => formatCountryName(row.country, language),
      priority: "primary",
      size: "short",
      card: "sub",
    },
    {
      // The key names the guide's sentence (`col.testBoth`): the rule is both runs (INC-1625, D5).
      key: "testBoth",
      header: t("admin.safety.languages.col.test"),
      cell: (row) => kindCell(row, "test"),
      priority: "secondary",
      size: "text",
    },
    {
      key: "attack",
      header: t("admin.safety.languages.col.attack"),
      cell: (row) => kindCell(row, "attack"),
      priority: "secondary",
      size: "text",
    },
  ];
  const columns = visibleColumns(allColumns, hidden, LOCKED);

  const more = (row: LanguageRow) =>
    TEST_SET_KINDS.flatMap((kind) => {
      const target = { language: row.language, country: row.country, kind };
      return [
        ...(mayAdd
          ? [
              {
                key: `bring-${kind}`,
                label: t(TEST_SET_ACT_WORDS.bring[kind]),
                onSelect: () => openImport(target, false),
              },
            ]
          : []),
        ...(maySeal
          ? [
              {
                key: `seal-${kind}`,
                label: t(TEST_SET_ACT_WORDS.seal[kind]),
                onSelect: () => {
                  setNotice(null);
                  setAct({ verb: "seal", target });
                },
              },
            ]
          : []),
        ...(mayRun
          ? [
              {
                key: `run-${kind}`,
                label: t(TEST_SET_ACT_WORDS.run[kind]),
                onSelect: () => {
                  setNotice(null);
                  setAct({ verb: "run", target });
                },
              },
            ]
          : []),
      ];
    });

  return (
    <section className="min-w-0 space-y-4">
      <p className="text-sm text-muted-foreground">{t("admin.safety.languages.introBoth")}</p>
      {readOnly ? (
        <p className="text-sm text-muted-foreground" data-testid="safety-languages-read-only">
          {t("admin.safety.languages.readOnly")}
        </p>
      ) : null}
      {mayStart ? (
        <div className="flex justify-end">
          <TableActionButton
            data-testid="safety-languages-start"
            icon={<Upload />}
            label={t("admin.safety.languages.start")}
            onClick={() => openImport(null, false)}
          />
        </div>
      ) : null}
      {running ? (
        <div data-testid="safety-languages-job" className="min-w-0">
          <JobHealthLine
            mayView={mayViewJob}
            mayResume={mayResumeJob}
            guard={guard}
            onNotice={(key, tone) => {
              setNotice(tone === "ok" ? t(key) : null);
              setJobProblem(tone === "error" ? t(key) : null);
            }}
            job={TEST_RUN_JOB}
            words={JOB_WORDS}
            next={(line) =>
              jobHeld(line) ? (
                <Link
                  to="/admin/ai"
                  data-testid="safety-languages-job-next"
                  className="inline-flex min-h-11 items-center text-sm font-medium text-primary underline"
                >
                  {t("admin.safety.languages.job.next")}
                </Link>
              ) : null
            }
          />
          <ActionMessage tone="error" testid="safety-languages-job-problem" text={jobProblem} />
        </div>
      ) : null}
      <ActionMessage tone="done" testid="safety-languages-notice" text={notice} />
      {importing === null ? null : (
        <TestSetImport
          key={importing.key}
          target={importing.target}
          restart={importing.restart}
          entries={entries}
          guard={guard}
          onClose={() => setImporting(null)}
          onStartAgain={(target) => openImport(target, true)}
        />
      )}
      <TestSetActDialog
        act={act}
        guard={guard}
        mayOpenAi={mayOpenAi}
        onCancel={() => setAct(null)}
        onDone={(text) => {
          setAct(null);
          setNotice(text);
        }}
      />
      <DataTable<LanguageRow>
        columns={columns}
        rows={rows ?? []}
        loading={tests.isPending}
        loadingState={
          <LoadingState testid="safety-languages-loading" label={t("common.loading")} />
        }
        error={tests.error ?? undefined}
        retry={() => void tests.refetch()}
        rowKey={(row) => `${row.language}|${row.country}`}
        rowTestId={(row) => `safety-languages-row-${row.language}-${row.country}`}
        caption={t("admin.safety.languages.title")}
        guide={{ prefix: "admin.safety.languages", next: { section: "safetyQuality" } }}
        toolbar={
          <TableToolbar
            testid="safety-languages-toolbar"
            columns={
              <ColumnsButton
                testid="safety-languages-columns"
                columns={allColumns.map((column) => ({
                  key: column.key,
                  label: String(column.header),
                  locked: LOCKED.includes(column.key),
                }))}
                hidden={hidden}
                onToggle={toggleColumn}
              />
            }
          />
        }
        page={page}
        pageSize={pageSize}
        pagination={
          <DataTablePagination
            testid="safety-languages-pagination"
            offset={page * pageSize}
            pageSize={pageSize}
            total={rows?.length}
            onPrevious={() => setPage((current) => Math.max(0, current - 1))}
            onNext={() => setPage((current) => current + 1)}
            onPage={setPage}
            pageSizeOptions={pageSizeOptions}
            onPageSize={setPageSize}
          />
        }
        cardUntil="lg"
        emptyState={
          <p data-testid="safety-languages-empty" className="text-sm text-muted-foreground">
            {t("admin.safety.languages.empty")}
          </p>
        }
        rowActions={
          readOnly
            ? undefined
            : (row) => (
                <RowActions
                  testid={`safety-languages-actions-${row.language}-${row.country}`}
                  name={nameOf(row.language)}
                  more={more(row)}
                />
              )
        }
      />
    </section>
  );
}

export default SafetyLanguagesPage;
