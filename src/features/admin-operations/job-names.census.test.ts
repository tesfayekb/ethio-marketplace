import { describe, expect, it } from "vitest";

import { TREE_SCAN_MS } from "../../../scripts/conformance/kit";
import { readTree } from "../../../scripts/conformance/scheduled-jobs";
import { en } from "@/i18n/locales/en";
import { ownValue } from "@/lib/own-key";

import { JOB_NAME_KEY } from "./job-names";

/**
 * L5A2 (ruling 6, INC-1926) — JNC, EVERY REGISTERED JOB HAS A NAME. The Operations page names a
 * job through `JOB_NAME_KEY` (job-names.ts) and shows the identifier of one the map does not
 * hold; nine jobs once had none. This census reads the jobs the migrations register through the
 * standing reader of the jobs registry (`readTree` and its registry rows,
 * scripts/conformance/scheduled-jobs.ts — no second parser of the migrations) and fails on a
 * registered job the map does not hold, and on a name whose key the English catalogue lacks.
 *
 * It MISSES: a job registered outside `INSERT INTO public.scheduled_jobs` (the registry census
 * itself refuses a cron line with no row), and a name that is held but wrong for its job. A
 * name the map holds for a job no migration registers yet is allowed: a job's name may arrive
 * before its row. No allowance is written for a job.
 */

/** The registered jobs `names` does not hold, sorted. */
export function unnamedJobs(
  registered: Iterable<string>,
  names: Readonly<Partial<Record<string, string>>>,
): string[] {
  return [...registered].filter((job) => ownValue(names, job) === undefined).sort();
}

describe("JNC — every registered job has a name", () => {
  it(
    "JNC-1 no job the migrations register is missing from the job names, and every name's key has English words",
    () => {
      const registered = [...readTree(process.cwd()).registry.keys()];
      // The reader found the registry: an empty reading would pass everything.
      expect(registered.length).toBeGreaterThan(10);
      expect(unnamedJobs(registered, JOB_NAME_KEY)).toEqual([]);
      const wordless = Object.values(JOB_NAME_KEY).filter(
        (key) => key !== undefined && ownValue(en, key) === undefined,
      );
      expect(wordless).toEqual([]);
    },
    TREE_SCAN_MS,
  );

  it("JNC-2 a planted job with no name is found, and one the map holds is not", () => {
    expect(
      unnamedJobs(["planted-job", "fx-apply", "another-planted"], {
        "fx-apply": "admin.operations.jobs.name.fx_apply",
      }),
    ).toEqual(["another-planted", "planted-job"]);
    // A name an object inherits is not a job's name.
    expect(unnamedJobs(["constructor"], JOB_NAME_KEY)).toEqual(["constructor"]);
  });
});
