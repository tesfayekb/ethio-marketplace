/**
 * The one workflow reader (K1): a workflow's jobs and their steps, read by indentation. Read by
 * CF-CID-1 and CF-CID-11 (ci-deadlines.test.ts), CF-CI-IMG-1 (ci-images.test.ts, DEC-309) and
 * CF-ALONE-3 (changed-tests.test.ts, INC-1306: the component job's "Changed test files, each
 * alone" step); its triggers by CF-EVB-1…2 (event-base.test.ts, INC-1476).
 */
export type Step = { line: number; text: string; timeout: boolean };
export type Job = {
  file: string;
  id: string;
  line: number;
  callsWorkflow: boolean;
  timeout: boolean;
  /** The job's own `timeout-minutes`, or null when it declares none. */
  minutes: number | null;
  steps: Step[];
};

/** A workflow's jobs and their steps, read by indentation (two spaces a level, as every workflow here is written). */
export function readWorkflow(file: string, text: string): Job[] {
  const lines = text.split("\n");
  const jobs: Job[] = [];
  const start = lines.indexOf("jobs:");
  if (start < 0) return jobs;
  let job: Job | null = null;
  let step: Step | null = null;
  for (let index = start + 1; index < lines.length; index += 1) {
    const text = lines[index] ?? "";
    if (/^\S/.test(text)) break;
    const head = /^ {2}([A-Za-z0-9_-]+):\s*$/.exec(text);
    if (head) {
      job = {
        file,
        id: head[1] ?? "",
        line: index + 1,
        callsWorkflow: false,
        timeout: false,
        minutes: null,
        steps: [],
      };
      jobs.push(job);
      step = null;
      continue;
    }
    if (job === null) continue;
    const minutes = /^ {4}timeout-minutes:\s*(\d+)\s*$/.exec(text);
    if (minutes) {
      job.timeout = true;
      job.minutes = Number(minutes[1]);
    }
    if (/^ {4}uses:\s*\S/.test(text)) job.callsWorkflow = true;
    if (/^ {6}- /.test(text)) {
      step = { line: index + 1, text: `${text}\n`, timeout: false };
      job.steps.push(step);
      continue;
    }
    if (/^ {0,5}\S/.test(text)) {
      step = null;
      continue;
    }
    if (step === null) continue;
    step.text += `${text}\n`;
    if (/^ {8}timeout-minutes:\s*\d+\s*$/.test(text)) step.timeout = true;
  }
  return jobs;
}

/** A workflow's triggers: the keys of its top-level `on:` block (`on: push` and `on: [a, b]` read too). */
export function triggersOf(text: string): string[] {
  const lines = text.split("\n");
  const at = lines.findIndex((line) => /^on:/.test(line));
  if (at < 0) return [];
  const inline = /^on:\s*(\S.*)$/.exec(lines[at] ?? "")?.[1]?.replace(/\s+#.*$/, "");
  if (inline)
    return inline
      .replace(/^\[|\]$/g, "")
      .split(",")
      .map((name) => name.trim())
      .filter(Boolean);
  const names: string[] = [];
  for (const line of lines.slice(at + 1)) {
    if (/^\S/.test(line)) break;
    const name = /^ {2}([A-Za-z_]+):/.exec(line)?.[1];
    if (name) names.push(name);
  }
  return names;
}
