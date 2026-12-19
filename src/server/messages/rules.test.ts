import { describe, expect, it } from "vitest";

import { checkMessage, MESSAGE_BODY_LIMIT, SECRET_WORDS_AM, SECRET_WORDS_EN } from "./rules";

/**
 * Stage 3 b1 (DEC-681, contract 7; ruling 1 item 3) — the rules of a message, MSR-5 to MSR-12.
 * The links are MSR-1 to MSR-4 (links.test.ts). Numbers a rule refuses are made at run time from a
 * body and their own check digit, so no card- or account-shaped literal sits in the file; the two
 * well-known public example IBANs cross-check the check against an outside truth.
 */

/** `body` followed by the digit that makes it pass the Luhn check. */
function withLuhnDigit(body: string): string {
  let sum = 0;
  let doubled = true;
  for (let at = body.length - 1; at >= 0; at -= 1) {
    let digit = Number(body[at]);
    if (doubled) {
      digit *= 2;
      if (digit > 9) digit -= 9;
    }
    sum += digit;
    doubled = !doubled;
  }
  return `${body}${(10 - (sum % 10)) % 10}`;
}

/** `body` followed by a digit that does NOT pass the Luhn check. */
function withBadLuhnDigit(body: string): string {
  const good = withLuhnDigit(body);
  const last = Number(good[good.length - 1]);
  return `${body}${(last + 1) % 10}`;
}

/** An IBAN for `country` over `bban`, its two check digits worked out by the registry's rule. */
function ibanOf(country: string, bban: string): string {
  const moved = `${bban}${country}00`;
  let remainder = 0;
  for (const char of moved) {
    const code = char.charCodeAt(0);
    remainder =
      code >= 48 && code <= 57
        ? (remainder * 10 + (code - 48)) % 97
        : (remainder * 100 + (code - 55)) % 97;
  }
  return `${country}${String(98 - remainder).padStart(2, "0")}${bban}`;
}

function grouped(text: string, size: number, joiner: string): string {
  return (text.match(new RegExp(`.{1,${size}}`, "gu")) ?? []).join(joiner);
}

function refusal(text: string): string {
  const checked = checkMessage(text);
  return checked.ok ? "ok" : checked.code;
}

describe("the rules of a message", () => {
  it("MSR-5 a text is trimmed, its line ends normalised, and held to the working limit", () => {
    expect(MESSAGE_BODY_LIMIT).toBe(1000);
    expect(checkMessage("  hello there \r\n second line\rthird  ")).toEqual({
      ok: true,
      text: "hello there \n second line\nthird",
    });
    // empty, or nothing but space, is not a message
    for (const empty of ["", " ", " \t\r\n  ", "\u00A0\u2003"]) {
      expect(refusal(empty), JSON.stringify(empty)).toBe("badValue");
    }
    // the limit counts characters, not bytes or UTF-16 units
    expect(refusal("a".repeat(MESSAGE_BODY_LIMIT))).toBe("ok");
    expect(refusal("a".repeat(MESSAGE_BODY_LIMIT + 1))).toBe("badValue");
    expect(refusal("😀".repeat(MESSAGE_BODY_LIMIT))).toBe("ok");
    expect(refusal("😀".repeat(MESSAGE_BODY_LIMIT + 1))).toBe("badValue");
    expect(refusal(`   ${"a".repeat(MESSAGE_BODY_LIMIT)}   `)).toBe("ok");
    // a character a message never holds: a control character, a lone surrogate, a non-character
    for (const bad of [
      "a\u0000b",
      "a\u0007b",
      "a\u001Bb",
      "a\u007Fb",
      "a\u0085b",
      "a\uD800b",
      "a\uFFFEb",
    ]) {
      expect(refusal(bad), JSON.stringify(bad)).toBe("badValue");
    }
    // a line break, a tab and a pair of surrogates stay
    expect(refusal("a\nb\tc 😀")).toBe("ok");
  });

  it("MSR-6 a link to anywhere but an ethio.com page is refused; one of ours is kept", () => {
    expect(refusal("see https://example.org/deal for photos")).toBe("linkNotAllowed");
    expect(refusal("see www.example.org for photos")).toBe("linkNotAllowed");
    expect(refusal("see example.com/deal for photos")).toBe("linkNotAllowed");
    expect(refusal("see example[.]com for photos")).toBe("linkNotAllowed");
    expect(refusal("https://ethio.com.example.org/ad/1")).toBe("linkNotAllowed");
    expect(refusal("one of ours https://ethio.com/ad/1 and one not example.org/x")).toBe(
      "linkNotAllowed",
    );
    expect(refusal("is this the one? https://ethio.com/ad/1")).toBe("ok");
    expect(refusal("also www.ethio.com/listings?q=chair and ethio.com")).toBe("ok");
  });

  it("MSR-7 a card number is refused by its length and its Luhn check, however grouped", () => {
    const sixteen = withLuhnDigit("411111111111111");
    expect(sixteen).toHaveLength(16);
    const thirteen = withLuhnDigit("400000000001");
    const nineteen = withLuhnDigit("501800000000000001");
    for (const number of [sixteen, thirteen, nineteen]) {
      expect(refusal(`my card is ${number} ok`), number).toBe("cardNumber");
      expect(refusal(number), number).toBe("cardNumber");
    }
    expect(refusal(`pay to ${grouped(sixteen, 4, " ")}`)).toBe("cardNumber");
    expect(refusal(`pay to ${grouped(sixteen, 4, "-")}`)).toBe("cardNumber");
    expect(refusal(`pay to ${grouped(sixteen, 4, " - ")}`)).toBe("cardNumber");
    expect(refusal(`pay to ${grouped(sixteen, 4, "\u3000")}`)).toBe("cardNumber");
    expect(refusal(`pay to ${grouped(sixteen, 4, " ")} and 5000`)).toBe("cardNumber");
    // not a card: the check fails, too short, too long, or digits split by words
    expect(refusal(`my number is ${withBadLuhnDigit("411111111111111")}`)).toBe("ok");
    expect(refusal(`my number is ${withLuhnDigit("40000000000")}`)).toBe("ok");
    expect(refusal(`my number is ${withLuhnDigit("5018000000000000012")}`)).toBe("ok");
    expect(refusal(`${sixteen.slice(0, 8)} and then ${sixteen.slice(8)}`)).toBe("ok");
    expect(refusal("call me on 0911 23 45 67 or 0922 33 44 55")).toBe("ok");
  });

  it("MSR-8 an IBAN is refused by its country's length and its check digits", () => {
    // two public example IBANs, as the registry prints them
    expect(refusal("GB82 WEST 1234 5698 7654 32")).toBe("bankAccount");
    expect(refusal("DE89370400440532013000")).toBe("bankAccount");
    const made = [
      ibanOf("GB", "WEST12345698765432"),
      ibanOf("FR", "20041010050500013M02606"),
      ibanOf("NL", "ABNA0417164300"),
      ibanOf("SA", "80000000608010167519"),
      ibanOf("AE", "0331234567890123456"),
      ibanOf("NO", "86011117947"),
      // INC-1671: Honduras (28 characters) joined the table
      ibanOf("HN", "CABF00000000000250005469"),
    ];
    for (const iban of made) {
      expect(refusal(`send it to ${iban} thanks`), iban).toBe("bankAccount");
      expect(refusal(`send it to ${iban.toLowerCase()} thanks`), iban).toBe("bankAccount");
      // grouped, its digits can also read as a card number by chance (the card rule is asked
      // first); either way it is refused
      for (const joiner of [" ", "-"]) {
        expect(refusal(`send it to ${grouped(iban, 4, joiner)}`), iban).not.toBe("ok");
      }
    }
    // not an IBAN: wrong check digits, wrong length, a country with no IBAN, glued to a word
    const real = ibanOf("GB", "WEST12345698765432");
    const wrongCheck = `${real.slice(0, 2)}${real.slice(2, 4) === "99" ? "98" : "99"}${real.slice(4)}`;
    expect(refusal(`send it to ${wrongCheck}`)).toBe("ok");
    expect(refusal(`send it to ${real.slice(0, -1)}`)).toBe("ok");
    expect(refusal(`send it to ${ibanOf("ET", "0123456789012345678")}`)).toBe("ok");
    expect(refusal(`send it to ${ibanOf("ZZ", "WEST12345698765432")}`)).toBe("ok");
    expect(refusal(`send it to x${real}`)).toBe("ok");
    expect(refusal("my plate is AA12 BCD and my size is XL42")).toBe("ok");
  });

  it("MSR-9 each English secret-code word, beside digits or a mixed token, is refused", () => {
    expect(SECRET_WORDS_EN).toEqual([
      "password",
      "passcode",
      "pin",
      "otp",
      "code",
      "verification code",
      "one-time code",
      "login code",
    ]);
    for (const word of SECRET_WORDS_EN) {
      // positive: the word before, after and around digits; in any case; with a mixed token
      expect(refusal(`${word} 482913`), word).toBe("secretCode");
      expect(refusal(`482913 ${word}`), word).toBe("secretCode");
      expect(refusal(`here is the ${word.toUpperCase()}: 4829`), word).toBe("secretCode");
      expect(refusal(`my ${word} is 48291357.`), word).toBe("secretCode");
      expect(refusal(`${word} Ab3dE9x`), word).toBe("secretCode");
      // negative: the word alone, with short or long digits, or with digits out of reach
      expect(refusal(`tell me about the ${word} please`), word).toBe("ok");
      expect(refusal(`${word} 482`), word).toBe("ok");
      expect(refusal(`${word} 482913576`), word).toBe("ok");
      expect(refusal(`${word} one two three four 482913`), word).toBe("ok");
      expect(refusal(`${word} abcdefgh`), word).toBe("ok");
    }
    // the word as a whole word only
    expect(refusal("spin 482913")).toBe("ok");
    expect(refusal("codex 482913")).toBe("ok");
    expect(refusal("opinion 482913")).toBe("ok");
    expect(refusal("barcode 482913")).toBe("ok");
    expect(refusal("passwords 482913")).toBe("ok");
    // a phrase by its words, spaced or hyphenated, in any case
    expect(refusal("One Time Code 482913")).toBe("secretCode");
    expect(refusal("ONE-TIME CODE 482913")).toBe("secretCode");
    expect(refusal("pin-482913")).toBe("secretCode");
  });

  it("MSR-10 each Amharic secret-code word, beside digits or a mixed token, is refused", () => {
    expect(SECRET_WORDS_AM).toEqual(["የይለፍ ቃል", "ኮድ", "የማረጋገጫ ኮድ", "ፒን", "ኦቲፒ"]);
    for (const word of SECRET_WORDS_AM) {
      expect(refusal(`${word} 482913`), word).toBe("secretCode");
      expect(refusal(`482913 ${word}`), word).toBe("secretCode");
      expect(refusal(`${word}: 4829`), word).toBe("secretCode");
      expect(refusal(`${word} Ab3dE9x`), word).toBe("secretCode");
      expect(refusal(`${word}።`), word).toBe("ok");
      expect(refusal(`${word}`), word).toBe("ok");
      expect(refusal(`${word} 482`), word).toBe("ok");
      expect(refusal(`${word} 482913576`), word).toBe("ok");
      expect(refusal(`${word} one two three four 482913`), word).toBe("ok");
    }
    // as written: the word's own letters, whole, never a part of a longer word
    expect(refusal("ኮድ482913x")).toBe("ok");
    expect(refusal("xኮድ 482913")).toBe("ok");
    expect(refusal("ኮድx 482913")).toBe("ok");
  });

  it("MSR-11 the reach is three words, the digits four to eight, the token six or more", () => {
    // within three words: the third word after or before is in reach, the fourth is not
    expect(refusal("code is one 482913")).toBe("secretCode");
    expect(refusal("code is one two 482913")).toBe("ok");
    expect(refusal("482913 is one code")).toBe("secretCode");
    expect(refusal("482913 is one two code")).toBe("ok");
    expect(refusal("pin: (the new) 4829")).toBe("secretCode");
    expect(refusal("pin: (the new one) 4829")).toBe("ok");
    // the digits: 3 no, 4 to 8 yes, 9 no; a decimal or a grouped number is not one run
    for (const [digits, refused] of [
      ["482", false],
      ["4829", true],
      ["48291", true],
      ["482913", true],
      ["4829135", true],
      ["48291357", true],
      ["482913579", false],
    ] as const) {
      expect(refusal(`password ${digits}`), digits).toBe(refused ? "secretCode" : "ok");
    }
    expect(refusal("password 48-29")).toBe("ok");
    // the token: letters and digits mixed, six or more
    expect(refusal("login code a1b2c3")).toBe("secretCode");
    expect(refusal("login code a1b2c")).toBe("ok");
    expect(refusal("login code abcdef")).toBe("ok");
    expect(refusal("login code a1b2c3d4e5f6")).toBe("secretCode");
    // wide digits are read as digits
    expect(refusal("pin １２３４")).toBe("secretCode");
    // the word is read through the same normalisation as the digits
    expect(refusal("ｐｉｎ 4829")).toBe("secretCode");
  });

  it("MSR-12 an ordinary message passes, a phone number included, and the first rule decides", () => {
    const ordinary = [
      "Is it still available? I can come tomorrow.",
      "Hello, I would like to buy it for 25000 birr. Can you do 24000?",
      "My phone is 0911234567, call after 5 pm",
      "+251 91 123 4567 or +1 (206) 555 0100",
      "It is 3 years old, 120000 km, 2 owners, model 2015",
      "I live near the Bole road at block 12, house 4829",
      "Dear seller, please confirm the colour and the size.",
      "Thank you 🙏\nSee you at 4 o'clock",
      "My e-mail is someone@example.com",
      "the verification went fine, no code needed, the pin is on the map",
    ];
    for (const text of ordinary) {
      expect(checkMessage(text), text).toEqual({ ok: true, text: text.trim() });
    }
    // two rules broken: the first in the contract's order answers
    const card = withLuhnDigit("411111111111111");
    expect(refusal(`example.org ${card} pin 482913`)).toBe("linkNotAllowed");
    expect(refusal(`${card} ${ibanOf("GB", "WEST12345698765432")} pin 482913`)).toBe("cardNumber");
    expect(refusal(`${ibanOf("GB", "WEST12345698765432")} pin 482913`)).toBe("bankAccount");
    expect(refusal(`pin 482913 ${"a".repeat(MESSAGE_BODY_LIMIT)}`)).toBe("badValue");
  });
});
