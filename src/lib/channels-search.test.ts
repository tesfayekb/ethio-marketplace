import { describe, expect, it } from "vitest";

import { channelsSearch } from "./channels-search";

describe("our channels' address (lovable-lx6 item 6)", () => {
  it("CSS-1 the address keeps one channel's id and nothing else; a value that is no id is no channel", () => {
    const id = "5a0e2f44-6d1b-4c2a-9f3e-1b7c8d9e0a11";
    expect(channelsSearch({ channel: id, other: "x" })).toEqual({ channel: id });
    expect(channelsSearch({ channel: "scratch_channel" })).toEqual({});
    expect(channelsSearch({ channel: 7 })).toEqual({});
    expect(channelsSearch({})).toEqual({});
  });
});
