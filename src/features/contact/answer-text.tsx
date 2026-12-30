import { namePieces } from "@/lib/control-names";

/**
 * lovable-lx10 — A HELP ANSWER'S WORDS, with each menu item, button or link it names (DEC-751)
 * drawn in the site's green and a heavier weight, its quotation marks kept: a reader sees at a
 * glance which words to look for on the screen. The colour adds to the marks and never stands
 * alone. Plain text only: nothing here is a link, and the text reads the same letter for letter.
 */
export function AnswerText({ text }: { text: string }) {
  let at = 0;
  return (
    <>
      {namePieces(text).map((piece) => {
        const key = at;
        at += piece.text.length;
        return piece.name ? (
          <span key={key} data-testid="contact-answer-name" className="font-medium text-primary">
            {piece.text}
          </span>
        ) : (
          piece.text
        );
      })}
    </>
  );
}

export default AnswerText;
