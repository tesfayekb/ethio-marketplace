import { INBOX_LIMITS } from "./inbox-refusals";

type BoxProblem = Readonly<{ reason: "none" | "tooMany" | "tooLong"; line: number }>;

/** The box's lines as questions: an empty line is left out; the first fault is named. */
export function practiceLines(
  text: string,
): Readonly<{ questions: string[]; problem: BoxProblem | null }> {
  const { lines, length } = INBOX_LIMITS.practice;
  const all = text.split("\n").map((line) => line.trim());
  const questions = all.filter((line) => line !== "");
  const long = all.findIndex((line) => line.length > length);
  const problem: BoxProblem | null =
    questions.length === 0
      ? { reason: "none", line: 0 }
      : questions.length > lines
        ? { reason: "tooMany", line: 0 }
        : long >= 0
          ? { reason: "tooLong", line: long + 1 }
          : null;
  return { questions, problem };
}
