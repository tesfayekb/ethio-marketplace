import { describe, expect, expectTypeOf, it } from "vitest";

import { escapeHtml, renderMail, type RenderInput, type RenderedMail } from "./render";

/**
 * Stage 3 a2 (contract 9) — THE RENDERER. The words here are scratch text standing in for the
 * words Lovable's next lane adds; the keys are the ones the renderer reads, and nothing else.
 */
const WORDS: Record<string, string> = {
  "mail.listing.held.subject": "Your ad is on hold",
  "mail.listing.held.body": "We are looking at your ad.\n\nReason code: {reason}",
  "mail.open": "Open it",
  "mail.footer.why": "You get this because of your account.",
  "mail.footer.off": "Switch these mails off",
};

function input(over: Partial<RenderInput> = {}): RenderInput {
  return {
    event: "listing.held",
    audience: "member",
    facts: { reason: "needs_look", listing: "00000000-0000-4000-8000-0000000000b1" },
    language: "en",
    dir: "ltr",
    mayMute: true,
    links: {
      open: "https://site.example/my-listings/00000000-0000-4000-8000-0000000000b1",
      off: "https://site.example/api/public/unsubscribe?t=abc.def",
      oneClick: "https://site.example/api/public/unsubscribe?t=abc.def",
    },
    sender: { name: "The Desk" },
    footer: { operator: "Operator Co", address: "1 Scratch Road" },
    words: WORDS,
    ...over,
  };
}

function rendered(over: Partial<RenderInput> = {}): RenderedMail {
  const out = renderMail(input(over));
  if ("missing" in out) throw new Error(`unexpected missing ${out.missing}`);
  return out;
}

describe("the mail renderer (Stage 3 a2)", () => {
  it("MSD-4a a mutable mail carries the two unsubscribe headers and the off link in both parts", () => {
    const mail = rendered();
    expect(mail.headers).toEqual({
      "List-Unsubscribe": "<https://site.example/api/public/unsubscribe?t=abc.def>",
      "List-Unsubscribe-Post": "List-Unsubscribe=One-Click",
    });
    for (const part of [mail.text, mail.html]) {
      expect(part).toContain("https://site.example/api/public/unsubscribe?t=abc.def");
      expect(part).toContain("Switch these mails off");
      expect(part).toContain(
        "https://site.example/my-listings/00000000-0000-4000-8000-0000000000b1",
      );
      expect(part).toContain("Operator Co");
      expect(part).toContain("1 Scratch Road");
      expect(part).toContain("You get this because of your account.");
    }
    expect(mail.subject).toBe("Your ad is on hold");
    expect(mail.text).toContain("Reason code: needs_look");
  });

  it("MSD-4b a required mail carries neither header nor off link, and needs no off word", () => {
    const { "mail.footer.off": _off, ...without } = WORDS;
    const mail = rendered({
      mayMute: false,
      words: without,
      links: { open: input().links.open, off: null, oneClick: null },
    });
    expect(mail.headers).toEqual({});
    expect(mail.text).not.toContain("unsubscribe");
    expect(mail.html).not.toContain("unsubscribe");
    expect(mail.html).not.toContain("Switch these mails off");
  });

  it("MSD-4c a missing word answers missing with its key, one key at a time, and renders nothing", () => {
    for (const key of Object.keys(WORDS)) {
      const { [key]: _gone, ...rest } = WORDS;
      expect(renderMail(input({ words: rest })), key).toEqual({ missing: key });
      expect(renderMail(input({ words: { ...WORDS, [key]: "  " } })), key).toEqual({
        missing: key,
      });
    }
    expect(renderMail(input({ words: {} }))).toEqual({ missing: "mail.listing.held.subject" });
  });

  it("MSD-4d a word is read by an own key: an event named like an inherited member finds no word", () => {
    expect(renderMail(input({ event: "constructor" }))).toEqual({
      missing: "mail.constructor.subject",
    });
    expect(renderMail(input({ words: Object.create({ "mail.open": "x" }) }))).toEqual({
      missing: "mail.listing.held.subject",
    });
  });

  it('MSD-4e a fact holding < and " is escaped in the HTML and written as it is in the text', () => {
    const mail = rendered({ facts: { reason: `<b onclick="x">&'` } });
    expect(mail.html).toContain("Reason code: &lt;b onclick=&quot;x&quot;&gt;&amp;&#39;");
    expect(mail.html).not.toContain("<b onclick");
    expect(mail.text).toContain(`Reason code: <b onclick="x">&'`);
  });

  it("MSD-4f a word's own text is escaped in the HTML too: a translation is data, never markup", () => {
    const mail = rendered({
      words: {
        ...WORDS,
        "mail.listing.held.body": "<script>alert(1)</script> {reason}",
        "mail.open": "<i>Open</i>",
        "mail.footer.why": "a & b",
      },
    });
    expect(mail.html).not.toContain("<script>");
    expect(mail.html).not.toContain("<i>");
    expect(mail.html).toContain("&lt;script&gt;alert(1)&lt;/script&gt; needs_look");
    expect(mail.html).toContain("&lt;i&gt;Open&lt;/i&gt;");
    expect(mail.html).toContain("a &amp; b");
  });

  it("MSD-4g a slot with no fact answers missing with the fact's name, and a fact with no slot is never written", () => {
    expect(renderMail(input({ facts: {} }))).toEqual({ missing: "fact.reason" });
    const mail = rendered({ facts: { reason: "x", unused: "SECRET-LOOKING-VALUE" } });
    expect(mail.text + mail.html + mail.subject).not.toContain("SECRET-LOOKING-VALUE");
    expect(renderMail(input({ facts: Object.create({ reason: "inherited" }) }))).toEqual({
      missing: "fact.reason",
    });
  });

  it("MSD-4h the output holds the lang and the dir it was handed", () => {
    const ltr = rendered({ language: "en", dir: "ltr" }).html;
    expect(ltr.startsWith('<div lang="en" dir="ltr">')).toBe(true);
    const rtl = rendered({ language: "ar", dir: "rtl" }).html;
    expect(rtl.startsWith('<div lang="ar" dir="rtl">')).toBe(true);
    expect(rendered({ language: '"><x>' }).html.startsWith('<div lang="&quot;&gt;&lt;x&gt;"')).toBe(
      true,
    );
  });

  it("MSD-4i the HTML is one table-free block with paragraphs and one open link", () => {
    const { html } = rendered();
    expect(html.startsWith("<div ")).toBe(true);
    expect(html.endsWith("</div>")).toBe(true);
    expect(html).not.toMatch(/<(?:table|tr|td|th|style|script|img)\b/i);
    expect(html).toContain("<p>We are looking at your ad.</p><p>Reason code: needs_look</p>");
    expect(html.match(/my-listings\//g)).toHaveLength(1);
  });

  it("MSD-4j a link that is not an absolute web address, or an off link a mutable mail lacks, is missing", () => {
    const open = input().links.open;
    expect(
      renderMail(input({ links: { open: "javascript:x", off: null, oneClick: null } })),
    ).toEqual({ missing: "links.open" });
    expect(
      renderMail(input({ links: { open: `${open}"onclick="x`, off: null, oneClick: null } })),
    ).toEqual({ missing: "links.open" });
    expect(renderMail(input({ links: { open, off: null, oneClick: null } }))).toEqual({
      missing: "links.off",
    });
    expect(renderMail(input({ links: { open, off: input().links.off, oneClick: null } }))).toEqual({
      missing: "links.oneClick",
    });
    expect(
      renderMail(input({ links: { open, off: "/relative", oneClick: "https://x.example/" } })),
    ).toEqual({ missing: "links.off" });
  });

  it("MSD-4k the subject is one line with no control character, whatever the word held", () => {
    const mail = rendered({
      words: { ...WORDS, "mail.listing.held.subject": "Line one\r\nBcc: x@y.test\u0007 {reason}" },
    });
    expect(mail.subject).toBe("Line one Bcc: x@y.test needs_look");
    expect(
      renderMail(input({ words: { ...WORDS, "mail.listing.held.subject": "\u0007\r\n" } })),
    ).toEqual({ missing: "mail.listing.held.subject" });
  });

  it("MSD-4l the input type has no member for a person's or a message's text", () => {
    expectTypeOf<keyof RenderInput>().toEqualTypeOf<
      | "event"
      | "audience"
      | "facts"
      | "language"
      | "dir"
      | "mayMute"
      | "links"
      | "sender"
      | "footer"
      | "words"
    >();
    expectTypeOf<RenderInput>().not.toHaveProperty("text");
    expectTypeOf<RenderInput>().not.toHaveProperty("body");
    expectTypeOf<RenderInput>().not.toHaveProperty("message");
    expect(escapeHtml(`<>&"'`)).toBe("&lt;&gt;&amp;&quot;&#39;");
  });
});
