import { describe, expect, it } from "vitest";

import { installOfferOf } from "./install-offer";

const CHROME =
  "Mozilla/5.0 (Linux; Android 13) AppleWebKit/537.36 Chrome/131.0 Mobile Safari/537.36";
const TELEGRAM = `${CHROME} Telegram-Android/11.2.0`;
const FACEBOOK = `${CHROME} [FBAN/EMA;FBLC/en_US;FBAV/400.0.0.0]`;
const IPHONE =
  "Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 Version/17.5 Mobile/15E148 Safari/604.1";
const facts = { standalone: false, offered: false, installed: false };

describe("REQ-039 what the browser offers", () => {
  it("INST-7 an offered prompt is Install; installed or standalone wins over everything", () => {
    expect(installOfferOf({ ...facts, userAgent: CHROME, offered: true })).toBe("offer");
    expect(installOfferOf({ ...facts, userAgent: CHROME, offered: true, installed: true })).toBe(
      "installed",
    );
    expect(installOfferOf({ ...facts, userAgent: IPHONE, standalone: true })).toBe("installed");
  });
  it("INST-8 Telegram's and Facebook's in-app browsers get the Chrome nudge; an iPhone the Share hint", () => {
    expect(installOfferOf({ ...facts, userAgent: TELEGRAM })).toBe("inApp");
    expect(installOfferOf({ ...facts, userAgent: FACEBOOK })).toBe("inApp");
    expect(installOfferOf({ ...facts, userAgent: IPHONE })).toBe("ios");
  });
  it("INST-9 a browser that offers nothing gets nothing", () => {
    expect(installOfferOf({ ...facts, userAgent: CHROME })).toBe("none");
  });
});
