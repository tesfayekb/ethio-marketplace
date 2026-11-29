import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { describe, expect, it } from "vitest";

import { walkFiles } from "../../../scripts/conformance/kit";

/**
 * L4 Part A (code laws C1, WCAG 2.5.8) — A CONTROL A FINGER PRESSES IS AT LEAST 44 PX. On a touch
 * screen every pressable element is at least 44 px tall (an icon-only one 44 px wide too); from md
 * with a fine pointer it may be smaller, written as its `md:pointer-fine:` partner. The rule lives
 * in the primitives (button-variants.ts, input.tsx, icon-button.tsx, native-select.tsx; Checkbox,
 * Switch and RadioGroupItem through a 44 px `after:` hit area) and this census reads:
 *
 *  - every size of button-variants.ts (TSZ-1);
 *  - every opening tag of a pressed kind in src/**\/*.tsx (tests excluded): Button (bare too),
 *    button, a, Link, input, select, NativeSelect, IconButton, Checkbox, Switch, RadioGroupItem,
 *    PickerOption, the Radix roots they wrap, and any element whose role is pressed (button, tab,
 *    radio, checkbox, switch, menuitem, option). Its class text is the className's literals plus
 *    the string constants it names (same file or imported, two levels deep).
 *
 * Only an unprefixed class sizes the touch box. It is refused when it sets a height, size or width
 * under 11 (2.75rem), unless an `after:absolute` hit area's insets bring the short axis to 11 (its
 * size plus twice the inset). A self-drawn control (a bare Button, a raw button) that sets no
 * height at all is refused too: a text-sized control is under 44 px. A tick or radio input inside
 * a `min-h-11` label or a `Field layout="choice"` (whose label is min-h-11) is its label's size.
 * Each exempt element is a line `file#<text in its opening tag> | reason | until`; a stale line
 * fails. TSZ-3 proves the census on inputs planted at run time under node_modules/.cache/TSZ/.
 */
export const TOUCH_ALLOWLIST = `
src/components/shell/location-selector.tsx#data-testid="place-notice-switch" | D214: the place notice strip is h-8 and overflow-hidden, held at most 34 px by e2e/shell.spec.ts :3104; 32 px meets WCAG 2.5.8's 24 px | INC-1391
src/components/shell/location-selector.tsx#data-testid="place-notice-keep" | D214: the place notice strip is h-8 and overflow-hidden, held at most 34 px by e2e/shell.spec.ts :3104; 32 px meets WCAG 2.5.8's 24 px | INC-1391
src/components/shell/location-selector.tsx#BAND_SEGMENT, | D258/D260: the band segment is 28 px in the 34 px track of the 40 px overflow-hidden location row, measured by e2e/sage-bands.spec.ts :243 to :434 and e2e/shell.spec.ts :2746, :2802; meets WCAG 2.5.8's 24 px | INC-1391
src/components/shell/panel-header.tsx#data-testid="panel-header-switcher" | D260: the panel switcher is 32 px in the 40 px band, measured by e2e/sage-bands.spec.ts :111; meets WCAG 2.5.8's 24 px | INC-1391
src/components/shell/panel-tabs.tsx#role="tab" | D258/D260: the panel tabs are band segments (BAND_SEGMENT, 28 px) in the 40 px band, measured by e2e/sage-bands.spec.ts :243 to :434; meets WCAG 2.5.8's 24 px | INC-1391
src/components/shell/app-rail.tsx#activeOptions={MENU_LINK_ACTIVE} | DEC-288/INC-1010: a compact (strip or phone menu) rail row is 32 to 40 px, held by e2e/shell.spec.ts :1072, :1344, :1556, :1567; meets WCAG 2.5.8's 24 px | INC-1391
src/components/shell/app-rail.tsx#strip-submenu-trigger | DEC-288/INC-1010: a compact rail head is 32 to 40 px (COMPACT_HEAD), held by e2e/shell.spec.ts :1556, :1567; meets WCAG 2.5.8's 24 px | INC-1391
src/components/shell/app-rail.tsx#onClick={node.onSelect} | DEC-288/INC-1010: a compact rail row fills its item by flex (min-h-0 flex-1), 32 to 40 px, held by e2e/shell.spec.ts :1072, :1344; meets WCAG 2.5.8's 24 px | INC-1391
src/components/shell/app-rail.tsx#"strip-sign-out" | DEC-288/INC-1010: the strip sign-out fills the compact rail row (h-full min-h-0), 32 to 40 px, held by e2e/shell.spec.ts :1072, :1344, :1556, :1567; meets WCAG 2.5.8's 24 px | INC-1391
src/components/shell/app-rail.tsx#data-testid="rail-menu-back" | DEC-288/INC-1010: the compact back row fills COMPACT_ROW (min-h-0 flex-1), 32 to 40 px, held by e2e/shell.spec.ts :1072, :1344, :1556, :1567; meets WCAG 2.5.8's 24 px | INC-1391
src/features/posting/step-specifications.tsx#data-testid="post-attr-open" | drawn by controlClass() (src/components/forms/control-class.ts :13, FIELD_LOOK form: min-h-11), a call the census does not read | 2027-04-24
src/features/posting/step-specifications.tsx#data-testid="post-attr-help-more" | a link inside running help text: WCAG 2.5.8's inline exception | INC-1391
`;

const PRESSED_TAGS = new Set([
  "Button",
  "button",
  "a",
  "Link",
  "input",
  "select",
  "NativeSelect",
  "IconButton",
  "Checkbox",
  "Switch",
  "RadioGroupItem",
  "RadioChip",
  "PickerOption",
  "CheckboxPrimitive.Root",
  "SwitchPrimitives.Root",
  "RadioGroupPrimitive.Item",
]);
const PRESSED_ROLES = new Set([
  "button",
  "tab",
  "radio",
  "checkbox",
  "switch",
  "menuitem",
  "option",
]);
const SELF_DRAWN = new Set(["button", "RadioChip"]);

export type Tag = { file: string; line: number; name: string; text: string; start: number };
export type Finding = { file: string; line: number; text: string; why: string };

/** Each JSX opening tag in a source: its name, its text and where it starts. */
export function openingTags(file: string, source: string): Tag[] {
  const tags: Tag[] = [];
  const open = /<([A-Za-z][\w.]*)(?=[\s/>])/g;
  for (let match = open.exec(source); match !== null; match = open.exec(source)) {
    const name = match[1] ?? "";
    let depth = 0;
    let quote: string | null = null;
    let end = match.index + match[0].length;
    for (; end < source.length; end++) {
      const c = source[end];
      if (quote !== null) {
        if (c === "\\") end++;
        else if (c === quote) quote = null;
        continue;
      }
      if (c === '"' || c === "'" || c === "`") {
        if (depth > 0 || c === '"' || c === "'") quote = c;
      } else if (c === "{") depth++;
      else if (c === "}") depth--;
      else if (c === ">" && depth === 0) break;
      else if (c === "<" && depth === 0) break;
    }
    const text = source.slice(match.index, end + 1);
    tags.push({
      file,
      name,
      text,
      start: match.index,
      line: source.slice(0, match.index).split("\n").length,
    });
  }
  return tags;
}

/** The expression of one attribute (`name="…"` or `name={…}`), or null. */
export function attribute(text: string, name: string): string | null {
  const at = new RegExp(`\\s${name.replace(".", "\\.")}=`).exec(text);
  if (at === null) return null;
  let i = at.index + at[0].length;
  const first = text[i];
  if (first === '"' || first === "'") {
    const close = text.indexOf(first, i + 1);
    return text.slice(i, close + 1);
  }
  if (first !== "{") return null;
  let depth = 0;
  const from = i;
  for (; i < text.length; i++) {
    if (text[i] === "{") depth++;
    else if (text[i] === "}" && --depth === 0) break;
  }
  return text.slice(from, i + 1);
}

function literals(expression: string): string {
  const out: string[] = [];
  const re = /"([^"\\]*(?:\\.[^"\\]*)*)"|'([^'\\]*)'|`([^`]*)`/g;
  for (let m = re.exec(expression); m !== null; m = re.exec(expression)) {
    const template = m[3];
    if (template !== undefined) {
      // A template's own text, and the strings its \${…} places hold (a ternary's two looks).
      for (const place of template.matchAll(/\$\{([^}]*)\}/g)) out.push(literals(place[1] ?? ""));
      out.push(template.replace(/\$\{[^}]*\}/g, " "));
    } else out.push(m[1] ?? m[2] ?? "");
  }
  return out.join(" ");
}

const IDENT = /(?<![\w.$-])([A-Za-z_]\w*)(?![\w])/g;

/** A module's string constants (`const NAME = …;`), each as its raw expression. */
function constantsOf(source: string): Map<string, string> {
  const out = new Map<string, string>();
  const re =
    /(?:^|\n)\s*(?:export\s+)?const\s+([A-Za-z_]\w*)\s*(?::[^=]+)?=\s*([\s\S]*?);\s*(?=\n)/g;
  for (let m = re.exec(source); m !== null; m = re.exec(source)) {
    const value = m[2] ?? "";
    if (/^["'`(]/.test(value.trim()) || /^[A-Za-z_][\w.]*\s*\+/.test(value.trim()))
      out.set(m[1] ?? "", value);
    else if (/^cn\(/.test(value.trim())) out.set(m[1] ?? "", value);
  }
  for (const match of source.matchAll(
    /function\s+(\w+)\([^)]*\)\s*\{\s*return\s+(cn\([\s\S]*?\));/g,
  )) {
    const name = match[1];
    const body = match[2];
    if (name !== undefined && body !== undefined) out.set(name, body);
  }
  return out;
}

function resolveImport(from: string, spec: string): string | null {
  const base = spec.startsWith("@/")
    ? join("src", spec.slice(2))
    : spec.startsWith(".")
      ? join(dirname(from), spec)
      : null;
  if (base === null) return null;
  for (const ext of [".ts", ".tsx", "/index.ts"]) if (existsSync(base + ext)) return base + ext;
  return null;
}

/** The constants a file can name: its own and those it imports by name. */
export function scope(file: string, source: string): Map<string, string> {
  const names = constantsOf(source);
  const imports = /import\s*\{([^}]*)\}\s*from\s*"([^"]+)"/g;
  for (let m = imports.exec(source); m !== null; m = imports.exec(source)) {
    const target = resolveImport(file, m[2] ?? "");
    if (target === null) continue;
    const theirs = constantsOf(readFileSync(target, "utf8"));
    for (const part of (m[1] ?? "").split(",")) {
      const [orig, alias] = part
        .trim()
        .replace(/^type\s+/, "")
        .split(/\s+as\s+/);
      const value = orig === undefined ? undefined : theirs.get(orig);
      if (value !== undefined) names.set((alias ?? orig ?? "").trim(), value);
    }
  }
  return names;
}

/** The class text of an expression: its literals and the constants it names, two levels deep. */
export function classText(expression: string, names: Map<string, string>, depth = 0): string {
  let text = literals(expression);
  if (depth >= 3) return text;
  const inner = [...expression.matchAll(/\$\{([^}]*)\}/g)].map((m) => m[1] ?? "").join(" ");
  const bare = expression.replace(/"[^"]*"|'[^']*'/g, " ").replace(/`[^`]*`/g, " ") + " " + inner;
  for (const m of bare.matchAll(IDENT)) {
    const value = names.get(m[1] ?? "");
    if (value !== undefined) text += " " + classText(value, names, depth + 1);
  }
  return text;
}

function rem(value: string): number | null {
  if (/^\d+(\.\d+)?$/.test(value)) return Number(value);
  const px = /^\[(\d+(?:\.\d+)?)px\]$/.exec(value);
  if (px !== null) return Number(px[1]) / 4;
  const r = /^\[(\d+(?:\.\d+)?)rem\]$/.exec(value);
  if (r !== null) return Number(r[1]) * 4;
  return null;
}

type Axis = { set: number | null; small: number | null; hit: number };

/** One axis (y: height, x: width) of the touch box the unprefixed classes draw. */
export function axis(classes: string, which: "x" | "y"): Axis {
  let best: number | null = null;
  let small: number | null = null;
  let hit = 0;
  const own = which === "y" ? ["h", "size", "min-h"] : ["w", "size", "min-w"];
  const cancelledFloor = classes.split(/\s+/).includes(which === "y" ? "min-h-0" : "min-w-0");
  if (cancelledFloor && classes.split(/\s+/).includes(which === "y" ? "min-h-11" : "min-w-11"))
    best = 0;
  for (const token of classes.split(/\s+/)) {
    const after = /^after:-inset(?:-([xy]))?-(.+)$/.exec(token);
    if (after !== null) {
      if (after[1] === undefined || after[1] === which)
        hit = Math.max(hit, rem(after[2] ?? "") ?? 0);
      continue;
    }
    if (token.includes(":")) continue;
    const m = /^(min-h|min-w|h|w|size)-(.+)$/.exec(token);
    if (m === null || !own.includes(m[1] ?? "")) continue;
    const value = rem(m[2] ?? "");
    if (value === null) continue;
    if (m[1]?.startsWith("min-")) {
      if (cancelledFloor) continue;
      // A floor sizes the box only when it reaches the rule; a smaller floor is no size.
      if (value >= 11) best = Math.max(best ?? 0, value);
      continue;
    }
    best = Math.max(best ?? 0, value);
    if (value < 11) small = small === null ? value : Math.min(small, value);
  }
  // A box sized by its aspect ratio across the full width (a photo) is far over 44 px.
  if (which === "y" && /(?:^|\s)aspect-\S+/.test(classes) && /(?:^|\s)w-full(?:\s|$)/.test(classes))
    best = Math.max(best ?? 0, 11);
  return { set: best, small, hit };
}

function hasHitArea(classes: string): boolean {
  return classes.split(/\s+/).includes("after:absolute");
}

/** Whether a tick or radio input sits inside a min-h-11 label or a choice Field. */
function inLabel(source: string, tag: Tag): boolean {
  const before = source.slice(Math.max(0, tag.start - 2000), tag.start);
  const opens = [...before.matchAll(/<(label|Field)\b/g)];
  const last = opens[opens.length - 1];
  if (last === undefined) return false;
  const after = before.slice(last.index);
  if (new RegExp(`</${last[1]}>`).test(after)) return false;
  const head = openingTags("", after)[0]?.text ?? "";
  return last[1] === "Field" ? /layout="choice"/.test(head) : /\bmin-h-11\b/.test(head);
}

/** The census's findings for one source. */
export function judgeSource(file: string, source: string): Finding[] {
  const names = scope(file, source);
  const found: Finding[] = [];
  for (const tag of openingTags(file, source)) {
    const roleAttr = /\srole="([^"]+)"/.exec(tag.text)?.[1];
    const pressed =
      PRESSED_TAGS.has(tag.name) || (roleAttr !== undefined && PRESSED_ROLES.has(roleAttr));
    if (!pressed) continue;
    if (roleAttr === "presentation" || roleAttr === "none") continue;
    const type = /\stype="([^"]+)"/.exec(tag.text)?.[1];
    if (tag.name === "input" && (type === "hidden" || type === "file")) continue;
    const expression = attribute(tag.text, "className") ?? "";
    const classes = classText(expression, names);
    if (/\bsr-only\b/.test(classes.replace(/\S*:sr-only/g, ""))) continue;
    const y = axis(classes, "y");
    const x = axis(classes, "x");
    const hit = hasHitArea(classes);
    const short = (a: Axis) =>
      a.set !== null && a.set < 11 && !(hit && a.small !== null && a.small + 2 * a.hit >= 11);
    const selfDrawn =
      SELF_DRAWN.has(tag.name) || (tag.name === "Button" && /\sbare[\s/>]/.test(tag.text));
    const tick =
      (tag.name === "input" && (type === "checkbox" || type === "radio")) ||
      tag.name === "RadioGroupItem" ||
      tag.name === "Checkbox";
    if ((tick && tag.name === "input" && inLabel(source, tag)) || /\sasChild[\s/>]/.test(tag.text))
      continue;
    let why: string | null = null;
    if (short(y)) why = `height ${y.set} under 11`;
    else if (short(x)) why = `width ${x.set} under 11`;
    else if (selfDrawn && y.set === null && !(hit && y.hit * 2 >= 11)) why = "sets no height";
    if (why !== null) found.push({ file, line: tag.line, text: tag.text, why });
  }
  return found;
}

type Line = { file: string; text: string; reason: string; until: string };

export function readAllowlist(text: string, today = new Date().toISOString().slice(0, 10)): Line[] {
  return text
    .split("\n")
    .filter((line) => line.trim() !== "")
    .map((line) => {
      const cells = line.split(" | ").map((cell) => cell.trim());
      const [key = "", reason = "", until = ""] = cells;
      const hash = key.indexOf("#");
      if (cells.length !== 3 || hash < 1 || reason === "") throw new Error(`malformed: ${line}`);
      if (/^\d{4}-\d{2}-\d{2}$/.test(until)) {
        if (until < today) throw new Error(`expired: ${line}`);
      } else if (!/^(?:INC|DEC)-\d+$/.test(until)) throw new Error(`invalid until: ${line}`);
      return { file: key.slice(0, hash), text: key.slice(hash + 1), reason, until };
    });
}

/** Findings no line covers, and lines that cover nothing. */
export function judge(found: readonly Finding[], lines: readonly Line[]): string[] {
  const used = new Set<Line>();
  const open = found
    .filter((f) => {
      const line = lines.find((l) => l.file === f.file && f.text.includes(l.text));
      if (line !== undefined) used.add(line);
      return line === undefined;
    })
    .map((f) => `${f.file}:${f.line} ${f.why}: ${f.text.slice(0, 120).replace(/\s+/g, " ")}`);
  const stale = lines.filter((l) => !used.has(l)).map((l) => `stale line: ${l.file}#${l.text}`);
  return [...open, ...stale];
}

function tree(): string[] {
  return walkFiles(["src"], { ext: ["tsx"], skipTests: true })
    .map((path) => relative(process.cwd(), path).split("\\").join("/"))
    .filter((file) => file.endsWith(".tsx") && !/\.test\.tsx$/.test(file));
}

describe("the touch size census (L4, C1, WCAG 2.5.8)", () => {
  it("TSZ-1 every size of the Button primitive is 44 px on a touch screen", () => {
    const source = readFileSync("src/components/ui/button-variants.ts", "utf8");
    const block = /size:\s*\{([\s\S]*?)\n\s{6}\},/.exec(source)?.[1] ?? "";
    const sizes = [...block.matchAll(/(\w+):\s*"([^"]*)"/g)];
    expect(sizes.map((m) => m[1])).toEqual(["default", "sm", "lg", "icon", "touch", "cta"]);
    for (const [, name, classes = ""] of sizes) {
      const y = axis(classes, "y");
      expect(y.set, `${name} height`).toBeGreaterThanOrEqual(11);
      expect(y.small, `${name} has no short height`).toBeNull();
    }
    const icon = sizes.find((m) => m[1] === "icon")?.[2] ?? "";
    expect(axis(icon, "x").set).toBeGreaterThanOrEqual(11);
  });

  it("TSZ-2 every pressed element in src/ is 44 px on a touch screen, but the allowlist's", () => {
    const files = tree();
    const found = files.flatMap((file) => judgeSource(file, readFileSync(file, "utf8")));
    console.log(`[touch-size] files read: ${files.length}; short controls: ${found.length}`);
    expect(files.length).toBeGreaterThan(100);
    expect(judge(found, readAllowlist(TOUCH_ALLOWLIST))).toEqual([]);
  });

  it("TSZ-3 the census refuses a planted short control and accepts a hit area and a labelled tick", () => {
    const dir = join("node_modules", ".cache", "TSZ");
    const planted = {
      short: `export const A = () => <Button bare type="button" className="h-8 px-2">x</Button>;\n`,
      textOnly: `export const B = () => <button type="button" className="text-xs underline">x</button>;\n`,
      hit: `export const C = () => <Button bare type="button" className="relative size-4 after:absolute after:-inset-3.5">x</Button>;\n`,
      tick: `export const D = () => <label className="flex min-h-11 gap-2"><input type="checkbox" className="size-5" />x</label>;\n`,
      cancelled: `export const E = () => <Button bare className="min-h-11 h-full min-h-0">x</Button>;\n`,
    };
    try {
      mkdirSync(dir, { recursive: true });
      const judged = Object.fromEntries(
        Object.entries(planted).map(([name, text]) => {
          const file = join(dir, `${name}.tsx`);
          writeFileSync(file, text);
          return [name, judgeSource(file, readFileSync(file, "utf8")).length];
        }),
      );
      expect(judged).toEqual({ short: 1, textOnly: 1, hit: 0, tick: 0, cancelled: 1 });
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});
