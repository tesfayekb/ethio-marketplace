/**
 * lovable-lx6 (item 1) — HELP'S SEARCH, on the page's own read: no call is made. Every word the
 * person typed must stand in an answer's question or text, in any case; an answer is found once,
 * under the first topic that holds it, in the page's order.
 */
export type SearchedAnswer = Readonly<{ key: string; question: string; answer: string }>;
export type SearchedTopic<A extends SearchedAnswer> = Readonly<{
  key: string;
  name: string;
  answers: readonly A[];
}>;
export type HelpFound<A extends SearchedAnswer> = Readonly<{
  topic: string;
  topicName: string;
  answer: A;
}>;

/** The fewest characters a search reads: one letter finds nearly every answer. */
export const HELP_SEARCH_MIN = 2;

/** The words of a search, lower-cased; none when it is shorter than the least a search reads. */
export function helpSearchWords(query: string): readonly string[] {
  const clean = query.trim().toLocaleLowerCase();
  return [...clean].length < HELP_SEARCH_MIN ? [] : clean.split(/\s+/u);
}

export function searchHelp<A extends SearchedAnswer>(
  topics: readonly SearchedTopic<A>[],
  query: string,
): readonly HelpFound<A>[] {
  const words = helpSearchWords(query);
  if (words.length === 0) return [];
  const seen = new Set<string>();
  const found: HelpFound<A>[] = [];
  for (const topic of topics)
    for (const answer of topic.answers) {
      if (seen.has(answer.key)) continue;
      const text = `${answer.question}\n${answer.answer}`.toLocaleLowerCase();
      if (!words.every((word) => text.includes(word))) continue;
      seen.add(answer.key);
      found.push({ topic: topic.key, topicName: topic.name, answer });
    }
  return found;
}
