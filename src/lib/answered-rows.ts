/**
 * INC-1816 — THE ROWS A DATABASE READ ANSWERED. An answer that is no list (nothing, an object, a
 * text) is a failed read: the screen says so and offers Retry. An empty list is only ever one the
 * database sent, so "There is nothing here" is never drawn over a read that broke. The error is a
 * plain one, which the failure reader calls malformed (ANR-3): the reader itself stays off the first
 * download (INC-864), and the shell's own reads come through here.
 */
export function answeredRows<Row>(data: Row[] | null, door: string): Row[] {
  if (!Array.isArray(data)) throw new Error(`${door}: an answer that is no list`);
  return data;
}
