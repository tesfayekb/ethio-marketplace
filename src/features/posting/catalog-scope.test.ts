import { describe, expect, it } from "vitest";

import { postingMarket, type PostingMarketSources } from "./form-market";

const none: PostingMarketSources = {
  place: null,
  chosen: null,
  invite: null,
  last: null,
  area: null,
  guess: null,
  home: null,
};

/** DEC-094, now answered by the form's one function (form-market.ts). */
describe("which country {country} names (DEC-094)", () => {
  it("prefers the ad's first place, then the browsed market, then the confirmed home", () => {
    expect(postingMarket({ ...none, place: "ET", area: "ER" }, []).country).toBe("ET");
    expect(postingMarket({ ...none, area: "ER", home: "US" }, []).country).toBe("ER");
    expect(postingMarket({ ...none, home: "US" }, []).country).toBe("US");
  });
  it("names none when nothing is known", () => {
    expect(postingMarket(none, ["ET"]).country).toBeNull();
  });
});
