/**
 * cursor-stage3-x3 (contract 17, DEC-739) — THE SHARED SAMPLES OF THE LINK RULE: each text with whether
 * it holds a link off this site. `foreignLinks` (src/lib/links.ts) and the database's
 * `text_has_foreign_link` are both played against this one table: the first by
 * scripts/conformance/link-rule.test.ts, the second by the migration that makes it, whose proof holds
 * every row (the same test reads that it does).
 */
export type LinkSample = { text: string; foreign: boolean };

const yes = (text: string): LinkSample => ({ text, foreign: true });
const no = (text: string): LinkSample => ({ text, foreign: false });

export const LINK_SAMPLES: readonly LinkSample[] = [
  // each kind
  yes("see https://shop.example/offer?id=1"),
  yes("ftp://files.example/a"),
  yes("open custom-app://pay/now"),
  yes("javascript:alert(1)"),
  yes("a data:text/html,hello b"),
  yes("www.shop-deals.zz"),
  yes("www2.deals.zz"),
  yes("pay at deals.xyz now"),
  yes("deals.xyz"),
  yes("Deals.COM/offer#top"),
  yes("sub.deals.co:8080/x"),
  yes("go to 192.168.10.4/pay"),
  yes("t.me/someone"),
  yes("(deals.shop)"),
  yes("one two\nthree deals.link four"),
  // each disguise
  yes("deals[.]com"),
  yes("deals(dot)com"),
  no("deals (dot) com"),
  yes("deals{ DOT }xyz"),
  yes("hxxps://shop.example"),
  yes("https[:]//shop.example"),
  yes("deals\u200b.\u200bcom"),
  yes("de\u00adals.com"),
  yes("deals\u3002com"),
  yes("deals\uff0ecom"),
  yes("\uff44\uff45\uff41\uff4c\uff53.\uff43\uff4f\uff4d"),
  yes("\u202edeals.com"),
  // look-alike hosts and look-alike pages of ours
  yes("https://ethio.com.deals.xyz/listing/1"),
  yes("https://ethio.com@deals.xyz/"),
  yes("https://user:word@ethio.com/"),
  yes("https://ethio.com:8443/"),
  yes("ethio.com:443/x"),
  yes("https://ethio.com\\@deals.xyz"),
  yes("https://m.ethio.com/"),
  yes("ethio-com.shop"),
  yes("ethi\u043e.com"),
  yes("https://ethio.com. "),
  yes("ftp://ethio.com/"),
  yes("https://ethio.com/ and deals.xyz"),
  yes("httpss://ethio.com/"),
  yes("https://ethi%6%66.com/"),
  yes("https://ethio%252ecom/"),
  // pages of ours
  no("https://ethio.com/listing/abc"),
  no("http://www.ethio.com"),
  no("ETHIO.com/post"),
  no("see www.ethio.com/contact?about=place today"),
  no("Our page is ethio.com."),
  no("https://ethio.com:443/a"),
  no("https://ethio%2ecom/"),
  no("https://%65thio.com/x"),
  no("https:///ethio.com/a"),
  no("https://@ethio.com/a"),
  no("ethio[.]com"),
  // letters of other scripts
  yes("ይህን ይመልከቱ deals.com ነው"),
  yes("ሱቅ.com"),
  yes("пример.com"),
  no("ዋጋው 1500.00 ብር ነው።"),
  no("ሰላም። እንዴት ነህ? ነገ እንገናኝ።"),
  yes("ነገርdeals.com"),
  no("ቤት.ሱቅ"),
  // ordinary sentences, prices, times, e-mail addresses
  no(""),
  no("Is it still available?"),
  no("The price is 1,500.50. Fine."),
  no("Done.Thanks"),
  no("I am at the shop.Come today"),
  no("version 1.2.3.4.5"),
  no("999.10.10.10"),
  no("write to abeba@example.com please"),
  // the rule as it stands: a mail host of two names is read as a link after its first dot
  yes("first.last@mail.example.org"),
  no("first.last@example.org"),
  no("a_b@deals.com"),
  no("etc. and so on..."),
  no("ratio 3:4, at 10:30"),
  no("e.g. a phone"),
  no("file: the red one"),
  no("25.12.2026"),
  no("dot com"),
  no("-deals.com"),
  no("deals.com_x"),
];

/** A sample as the SQL literal its proof row holds: anything a reader may not see is written by its number. */
export function sampleLiteral(text: string): string {
  const hex = (cp: number) =>
    cp <= 0xffff
      ? `\\u${cp.toString(16).padStart(4, "0")}`
      : `\\U${cp.toString(16).padStart(8, "0")}`;
  const one = (char: string) => {
    const cp = char.codePointAt(0) ?? 0;
    if (char === "'") return "''";
    if (char === "\\") return "\\\\";
    if (char === "\n") return "\\n";
    const seen = /[\p{L}\p{N}\p{P}\p{S} ]/u.test(char) && !(cp >= 0xff00 && cp <= 0xffef);
    return seen ? char : hex(cp);
  };
  return `E'${[...text].map(one).join("")}'`;
}
