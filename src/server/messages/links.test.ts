import { describe, expect, it } from "vitest";

import { findLinks, foreignLinks, isOurPage, OUR_HOSTS } from "./links";

/**
 * Stage 3 b1 (DEC-681, contract 7) — the link rule, MSR-1 to MSR-4. Every form of a link a person
 * could write, and every look-alike of our own host, is proven on the module with no mock: the
 * module is pure.
 */

describe("the link rule", () => {
  it("MSR-1 a page of this site is not a foreign link, however it is written", () => {
    expect(OUR_HOSTS).toEqual(["ethio.com", "www.ethio.com"]);
    const ours = [
      "https://ethio.com",
      "https://ethio.com/",
      "https://www.ethio.com/listings?q=chair#top",
      "http://ethio.com/ad/12345",
      "HTTPS://ETHIO.COM/ad/12345",
      "https://Ethio.Com/ad/12345",
      "ethio.com/ad/12345",
      "www.ethio.com",
      "//ethio.com/ad/12345",
    ];
    for (const link of ours) {
      expect(isOurPage(link), link).toBe(true);
      expect(foreignLinks(`have a look at ${link} please`), link).toEqual([]);
    }
  });

  it("MSR-2 every way of writing a link to elsewhere is found", () => {
    const foreign = [
      "https://example.org/offer",
      "http://example.org",
      "ftp://files.example.org/a.zip",
      "myapp://open/deal",
      "javascript:alert(1)",
      "data:text/html;base64,AAAA",
      "www.example.org",
      "WWW.EXAMPLE.ORG/Offer",
      "www.shop.zzz",
      "example.com",
      "example.com/offer?id=7",
      "shop.example.co.uk/deal",
      "deal.xyz",
      "my-site.et",
      "example.com:8080/x",
      "192.168.1.20/admin",
      "http://203.0.113.9:8080",
      // the disguises, undone before the finder reads
      "example[.]com",
      "example(dot)com/deal",
      "example{.}com",
      "hxxps://example[.]org/deal",
      "hxxp://example.org",
      "example。com",
      "example．com",
      "ｅｘａｍｐｌｅ.ｃｏｍ",
      "exam\u200Bple.com",
      "example.\u202Ecom",
      "exa\u00ADmple.com",
      "https[:]//example.org",
    ];
    for (const link of foreign) {
      expect(foreignLinks(`call me or see ${link} soon`).length, link).toBeGreaterThan(0);
    }
    // one link is one entry, with its path and query
    expect(findLinks("see https://example.org/a?b=1#c and example.com now")).toEqual([
      "https://example.org/a?b=1#c",
      "example.com",
    ]);
    // a link at the start, at the end, in brackets and in quotes
    expect(foreignLinks("example.com")).toEqual(["example.com"]);
    expect(foreignLinks("(example.com)").length).toBe(1);
    expect(foreignLinks('"https://example.org"').length).toBe(1);
  });

  it("MSR-3 a look-alike of our own host is a foreign link", () => {
    const lookalikes = [
      "https://ethio.com.example.org/ad/1",
      "https://example.org/ethio.com",
      "https://ethio.com@example.org/ad/1",
      "https://someone:word@ethio.com/ad/1",
      "https://user@ethio.com/ad/1",
      "https://ethio.com:8443/ad/1",
      "https://ethio.co/ad/1",
      "https://xethio.com/ad/1",
      "https://ethio-com.example.org",
      "https://evil.ethio.com.example.org",
      "https://sub.ethio.com/ad/1",
      "https://ethio.com./ad/1",
      "ftp://ethio.com/ad/1",
      "javascript://ethio.com/%0Aalert(1)",
      "https://ethio.com\\@example.org",
      "https://%65thio.com.example.org",
      "https://ethio.com%2eexample.org",
    ];
    for (const link of lookalikes) {
      expect(isOurPage(link), link).toBe(false);
      expect(foreignLinks(link).length, link).toBeGreaterThan(0);
    }
    expect(isOurPage("not a url at all")).toBe(false);
    expect(isOurPage("")).toBe(false);
  });

  it("MSR-4 ordinary prose, prices and numbers are not links", () => {
    const prose = [
      "Is it still available?",
      "I can come tomorrow at 3.30 pm, is that ok.",
      "The price is 1.5 million, or 1,500,000 birr.",
      "It is a 2.0 litre engine, 4.5 stars, model 2015.",
      "e.g. the blue one, i.e. the large one, etc. is fine",
      "Thanks.Please reply when you can.",
      "Please bring 3.5.2 as discussed",
      "Version 1.2.3.4.5 of the file",
      "Mr. Abebe will call you; ask for Ms. Sara.",
      "Call me on 0911234567 or +251 91 123 4567",
      "my e-mail is someone@example.com if you prefer",
      "It is 999.999.999.999 apart, not an address",
      "Meet at the market... near the bridge..",
      "Wait for it...",
      "A.B.C. and U.S.A. are letters",
    ];
    for (const text of prose) {
      expect(foreignLinks(text), text).toEqual([]);
    }
  });
});
