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
 * <impact>:<rule>×<nodes> …`, then, for each serious or critical rule with an element,
 * `[a11y-nodes] <name> <where> <rule> <selector>[ fg=<colour> bg=<colour> ratio=<n>] | …` — the
 * first three elements, so a finding the crawl's allowlist names can be read in the CI report
 * (INC-1467; `nodesLines`) — then answers the violations; the caller judges them.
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

/** What `nodesLines` reads of axe's answer: a rule, its impact and its elements. */
export type AxeFinding = {
  id: string;
  impact?: string | null | undefined;
  nodes: ReadonlyArray<{
    target: readonly unknown[];
    any?: ReadonlyArray<{ id?: string; data?: unknown }> | undefined;
  }>;
};

const NODES_PER_RULE = 3;
const SELECTOR_MAX = 160;
/** A colour as axe prints it (`#767676`, `rgb(1, 2, 3)`): nothing that could break the line. */
const COLOUR = /^[#a-zA-Z0-9(),.% ]{1,40}$/;

/** One element's selector: axe's target (nested for a frame or shadow root), on one line, bounded. */
function selectorOf(target: readonly unknown[]): string {
  const parts = target.flatMap((part) => (Array.isArray(part) ? part : [part]));
  return parts
    .filter((part): part is string => typeof part === "string")
    .join(" ")
    .replace(/[\r\n|]+/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, SELECTOR_MAX);
}

/** The colours and ratio a colour-contrast check gives an element, when the audit library gives them. */
function contrastOf(node: AxeFinding["nodes"][number]): string {
  const data = node.any?.find((check) => check.id === "color-contrast")?.data;
  if (typeof data !== "object" || data === null) return "";
  const fg = Reflect.get(data, "fgColor");
  const bg = Reflect.get(data, "bgColor");
  const ratio = Reflect.get(data, "contrastRatio");
  if (typeof fg !== "string" || typeof bg !== "string" || typeof ratio !== "number") return "";
  if (!COLOUR.test(fg) || !COLOUR.test(bg) || !Number.isFinite(ratio)) return "";
  return ` fg=${fg} bg=${bg} ratio=${String(Math.round(ratio * 100) / 100)}`;
}

/**
 * INC-1467 — one line per serious or critical rule that has elements: its first three elements'
 * selectors, with the two colours and the ratio where the audit gives them. A moderate rule, and a
 * rule with no element, print nothing here (the `[a11y-rules]` tally still counts the rule).
 */
export function nodesLines(name: string, where: string, found: readonly AxeFinding[]): string[] {
  const lines: string[] = [];
  for (const rule of found) {
    if (rule.impact !== "serious" && rule.impact !== "critical") continue;
    const elements = rule.nodes
      .slice(0, NODES_PER_RULE)
      .map((node) => `${selectorOf(node.target)}${contrastOf(node)}`)
      .filter((element) => element.trim() !== "");
    if (elements.length > 0)
      lines.push(`[a11y-nodes] ${name} ${where} ${rule.id} ${elements.join(" | ")}`);
  }
  return lines;
}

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
  for (const line of nodesLines(name, where, result.violations)) console.log(line);
  return { line, rules, serious, critical, violations };
}
