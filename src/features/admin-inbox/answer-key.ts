/**
 * lovable-lx2 part 2a — AN APPROVED ANSWER'S KEY, made from its English question by code and never
 * typed: lower case, every run of other characters one underscore, a letter first, at most 64
 * characters (the door's own shape, `^[a-z][a-z0-9_]{1,63}$`). Null when the question leaves no
 * such key (no Latin letter or digit in it): the editor says so before any call.
 */
export function answerKey(question: string): string | null {
  const plain = question
    .normalize("NFKD")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "");
  const lettered = /^[a-z]/.test(plain) ? plain : `q_${plain}`;
  const key = lettered.slice(0, 64).replace(/_+$/, "");
  return /^[a-z][a-z0-9_]{1,63}$/.test(key) && plain !== "" ? key : null;
}
