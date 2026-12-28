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

/** The most answers "These may answer it" names. */
export const HELP_SUGGESTIONS = 3;
/** The most typed words a suggestion reads: a long letter says what it is about early. */
const SUGGEST_WORDS = 40;

/** A text's words: a word ends at anything that is no letter, mark or digit. */
function wordsOf(text: string): string[] {
  return text
    .toLocaleLowerCase()
    .split(/[^\p{L}\p{M}\p{N}]+/u)
    .filter((word) => word !== "");
}

/**
 * lovable-lx8 — THE ANSWERS THAT MAY FIT WHAT A PERSON IS WRITING, from the page's own read: no
 * call is made. A letter is longer than a search, so not every word must stand in an answer, and a
 * typed word is held by an answer when one of the answer's words begins with it ("post" finds
 * "posting"; "in" does not find "listing"). The words that tell answers apart are the ones read: a
 * word no answer holds, and (with four answers or more) a word that more than half of them hold,
 * says nothing about which answer fits, in any language. An answer is named when it holds two of
 * those words, or the one there is; the best first: the most words, a word in the question
 * counting twice, then the page's order.
 */
export function suggestHelp<A extends SearchedAnswer>(
  topics: readonly SearchedTopic<A>[],
  typed: string,
  most: number = HELP_SUGGESTIONS,
): readonly HelpFound<A>[] {
  const words = [...new Set(wordsOf(typed))]
    .filter((word) => [...word].length >= HELP_SEARCH_MIN)
    .slice(0, SUGGEST_WORDS);
  if (words.length === 0) return [];
  const seen = new Set<string>();
  const answers: (HelpFound<A> & { question: string[]; text: string[] })[] = [];
  for (const topic of topics)
    for (const answer of topic.answers) {
      if (seen.has(answer.key)) continue;
      seen.add(answer.key);
      const question = wordsOf(answer.question);
      answers.push({
        topic: topic.key,
        topicName: topic.name,
        answer,
        question,
        text: [...question, ...wordsOf(answer.answer)],
      });
    }
  const holds = (held: readonly string[], word: string) => held.some((one) => one.startsWith(word));
  const telling = words.filter((word) => {
    const holders = answers.filter((one) => holds(one.text, word)).length;
    return holders > 0 && (answers.length < 4 || holders * 2 <= answers.length);
  });
  const least = Math.min(2, telling.length);
  if (least === 0) return [];
  return answers
    .map((one) => {
      const held = telling.filter((word) => holds(one.text, word));
      const score = held.length + held.filter((word) => holds(one.question, word)).length;
      return { one, held: held.length, score };
    })
    .filter((scored) => scored.held >= least)
    .sort((a, b) => b.score - a.score)
    .slice(0, most)
    .map(({ one }) => ({ topic: one.topic, topicName: one.topicName, answer: one.answer }));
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
