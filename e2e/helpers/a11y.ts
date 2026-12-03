import AxeBuilder from "@axe-core/playwright";
import type { Page } from "@playwright/test";

import { settled } from "./ui";

/**
 * DEC-084, cursor bundle C12 — THE ONE ACCESSIBILITY AUDIT. axe-core reads the page as it stands;
 * the serious and critical violations are the ones that fail (one rule, every caller): the smoke's
 * five screens (e2e/a11y.spec.ts) and every page the failure crawl opens
 * (e2e/helpers/failure-crawl.ts). It prints the line the reporter reads —
 * `[a11y] <name> <where> serious=<n> critical=<n>` (`grepA11y`, scripts/e2e-failure-report.ts;
 * `name` and `where` are one word each) — and, when a rule fires, `[a11y-rules] <name> <where>
 * <impact>:<rule>×<nodes> …`, then answers the violations; the caller judges them.
 *
 * axe is imported HERE only — the test runner, never the app bundle.
 */

/** One rule a page breaks, with how many places break it. */
export type A11yViolation = { id: string; impact: "serious" | "critical"; nodes: number };

export type A11yAnswer = {
  /** The `[a11y]` line as printed. */
  line: string;
  /** The rules as printed (`serious:color-contrast×3 …`), empty when none fired. */
  rules: string;
  serious: number;
  critical: number;
  violations: A11yViolation[];
};

/**
 * Audits the page once its finite animations have finished (`settled`: a colour read while a
 * fade runs is no colour the person sees, and axe's contrast check reads it); `name` and `where`
 * are the line's two words.
 */
export async function auditPage(page: Page, name: string, where: string): Promise<A11yAnswer> {
  await settled(page);
  const result = await new AxeBuilder({ page }).analyze();
  const violations: A11yViolation[] = [];
  for (const found of result.violations) {
    if (found.impact === "serious" || found.impact === "critical")
      violations.push({ id: found.id, impact: found.impact, nodes: found.nodes.length });
  }
  const serious = violations.filter((v) => v.impact === "serious").length;
  const critical = violations.filter((v) => v.impact === "critical").length;
  const line = `[a11y] ${name} ${where} serious=${serious} critical=${critical}`;
  console.log(line);
  const rules = violations.map((v) => `${v.impact}:${v.id}×${v.nodes}`).join(" ");
  if (rules) console.log(`[a11y-rules] ${name} ${where} ${rules}`);
  return { line, rules, serious, critical, violations };
}
