/**
 * THE ONE READER OF A CSV FILE IN THE BROWSER (moved whole from the translation console's
 * io-formats.ts when the search console became its second reader, lane L5W). It parses and judges
 * nothing: what a cell may hold is the reader's own door's to say.
 */

/** RFC 4180 reader: quoted fields, doubled quotes, embedded commas/newlines. */
export function parseCsvGrid(text: string): string[][] {
  const grid: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let quoted = false;
  // Strip a BOM: Excel writes one and it would otherwise poison the first header.
  const input = text.charCodeAt(0) === 0xfeff ? text.slice(1) : text;

  for (let index = 0; index < input.length; index += 1) {
    const char = input[index];
    if (quoted) {
      if (char === '"') {
        if (input[index + 1] === '"') {
          cell += '"';
          index += 1;
        } else {
          quoted = false;
        }
      } else {
        cell += char;
      }
      continue;
    }
    if (char === '"') {
      quoted = true;
    } else if (char === ",") {
      row.push(cell);
      cell = "";
    } else if (char === "\n") {
      row.push(cell);
      grid.push(row);
      row = [];
      cell = "";
    } else if (char !== "\r") {
      cell += char;
    }
  }
  if (cell !== "" || row.length > 0) {
    row.push(cell);
    grid.push(row);
  }
  return grid;
}
