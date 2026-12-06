import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { expect, it } from "vitest";

const ROOT = join(process.cwd(), "src");
const HAND_DAY =
  /new Date\(\s*`\$\{[^}]+\}T|new Date\(\s*(?:from|to)\s*\)|new Date\([^)]*Number\(match\[[123]\]\)/;
const EXCEPTIONS = [
  {
    key: "src/features/posting/validate.ts",
    reason: "A posting date is checked as a day, never sent as a local boundary.",
    until: "2027-06-30",
  },
  {
    key: "src/features/admin/legal/publish-date.ts",
    reason: "Legal effective dates are ruled UTC days.",
    until: "2027-06-30",
  },
] as const;

function files(directory: string): string[] {
  return readdirSync(directory).flatMap((name) => {
    const path = join(directory, name);
    if (statSync(path).isDirectory()) return files(path);
    return /\.(ts|tsx)$/.test(name) && !/\.test\.(ts|tsx)$/.test(name) ? [path] : [];
  });
}

function handDayBypasses(sources: Readonly<Record<string, string>>): string[] {
  const allowed = new Set<string>(EXCEPTIONS.map((entry) => entry.key));
  return Object.entries(sources)
    .filter(([path]) => path !== "src/components/shell/date-day.ts" && !allowed.has(path))
    .filter(([, source]) => HAND_DAY.test(source))
    .map(([path]) => path);
}

it.each([
  "new Date(`${day}T00:00:00`)",
  "new Date(from).toISOString()",
  "new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]))",
])("DATE-DAY-C1 a planted hand-made picked-day instant is refused: %s", (source) => {
  expect(handDayBypasses({ "src/planted.ts": source })).toEqual(["src/planted.ts"]);
});

it("DATE-DAY-C2 picked days become instants only through date-day.ts", () => {
  const today = new Date().toISOString().slice(0, 10);
  for (const entry of EXCEPTIONS) {
    expect(entry.reason, entry.key).not.toBe("");
    expect(entry.until > today, entry.key).toBe(true);
  }
  const sources = Object.fromEntries(
    files(ROOT).map((path) => [relative(process.cwd(), path), readFileSync(path, "utf8")]),
  );
  for (const entry of EXCEPTIONS)
    expect(HAND_DAY.test(sources[entry.key] ?? ""), entry.key).toBe(true);
  expect(handDayBypasses(sources)).toEqual([]);
});
