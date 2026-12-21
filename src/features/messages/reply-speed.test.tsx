import { render, renderHook, screen, waitFor } from "@testing-library/react";
import { readFileSync } from "node:fs";

import { beforeEach, describe, expect, it, vi } from "vitest";

import { en } from "@/i18n/locales/en";
import { ownValue } from "@/lib/own-key";
import { ReaderError } from "@/lib/reader-failure";
import { i18nStandIn } from "@/test/i18n-stand-in";

const state = vi.hoisted(() => ({ rpc: vi.fn() }));
vi.mock("@/lib/supabase-door", () => ({
  rpc: (name: string, args?: unknown) => state.rpc(name, args),
}));
vi.mock("@/i18n", async (original) => ({
  ...(await original<typeof import("@/i18n")>()),
  // The Amharic of this part's keys lands after it (ruling 1): these tests draw English.
  useI18n: () => ({ ...i18nStandIn((key: string) => ownValue(en, key), "en"), language: "en" }),
}));

import { SellerLine } from "@/features/posting/seller-line";

import { REPLY_BANDS, replySpeedKey } from "./reply-speed";
import { readReplySpeed, useReplySpeed } from "./use-reply-speed";

const ok = (data: unknown) => ({ data, error: null });
const PUBLIC_ID = "ab23cd45ef";

function line(minutes: number | null | undefined) {
  return render(
    <SellerLine
      alias="abebephones"
      businessName={null}
      previousAlias={null}
      memberSince="2026-03-15T10:00:00Z"
      testId="s"
      {...(minutes === undefined ? {} : { replyMinutes: minutes })}
    />,
  );
}

beforeEach(() => {
  state.rpc.mockReset();
});

describe("the seller's reply time on the ad page (LX1 part 3)", () => {
  it("RSP-1 the bands are 60, 360 and 1440 minutes, each with its own sentence; null, a negative figure and more than a day have none", () => {
    expect(REPLY_BANDS.map(([most]) => most)).toEqual([60, 360, 1440]);
    expect(replySpeedKey(0)).toBe("adPage.seller.reply.hour");
    expect(replySpeedKey(60)).toBe("adPage.seller.reply.hour");
    expect(replySpeedKey(61)).toBe("adPage.seller.reply.hours");
    expect(replySpeedKey(360)).toBe("adPage.seller.reply.hours");
    expect(replySpeedKey(361)).toBe("adPage.seller.reply.day");
    expect(replySpeedKey(1440)).toBe("adPage.seller.reply.day");
    expect(replySpeedKey(1441)).toBeNull();
    expect(replySpeedKey(null)).toBeNull();
    expect(replySpeedKey(-1)).toBeNull();
    expect(replySpeedKey(Number.NaN)).toBeNull();
  });

  it("RSP-2 readReplySpeed asks seller_reply_speed by the ad's public id: a figure, a null figure, an ad not live, a refused read and an answer out of shape", async () => {
    state.rpc.mockResolvedValue(ok({ minutes: 45 }));
    await expect(readReplySpeed(PUBLIC_ID)).resolves.toBe(45);
    expect(state.rpc).toHaveBeenCalledWith("seller_reply_speed", { p_listing: PUBLIC_ID });
    state.rpc.mockResolvedValue(ok({ minutes: null }));
    await expect(readReplySpeed(PUBLIC_ID)).resolves.toBeNull();
    state.rpc.mockResolvedValue(ok(null));
    await expect(readReplySpeed(PUBLIC_ID)).resolves.toBeNull();
    state.rpc.mockResolvedValue({
      data: null,
      error: { message: "unknownDial", code: "P0D01", details: null, hint: null },
    });
    await expect(readReplySpeed(PUBLIC_ID)).rejects.toBeInstanceOf(ReaderError);
    state.rpc.mockResolvedValue(ok({ minutes: "soon" }));
    await expect(readReplySpeed(PUBLIC_ID)).rejects.toMatchObject({
      failure: { class: "malformed" },
    });
    state.rpc.mockResolvedValue(ok([45]));
    await expect(readReplySpeed(PUBLIC_ID)).rejects.toMatchObject({
      failure: { class: "malformed" },
    });
  });

  for (const width of [360, 768, 1280])
    it(`RSP-3 at ${width} px the seller block says the reply time under Member since, in the band's own words: within an hour, a few hours, a day uf:S2.24`, () => {
      Object.defineProperty(window, "innerWidth", { configurable: true, value: width });
      for (const [minutes, key] of [
        [20, "adPage.seller.reply.hour"],
        [60, "adPage.seller.reply.hour"],
        [200, "adPage.seller.reply.hours"],
        [360, "adPage.seller.reply.hours"],
        [900, "adPage.seller.reply.day"],
        [1440, "adPage.seller.reply.day"],
      ] as const) {
        const drawn = line(minutes);
        const reply = screen.getByTestId("s-reply");
        expect(reply).toHaveTextContent(en[key]);
        // Under "Member since": the reply line follows it in the block.
        expect(
          screen.getByTestId("s-since").compareDocumentPosition(reply) &
            Node.DOCUMENT_POSITION_FOLLOWING,
        ).toBeTruthy();
        drawn.unmount();
      }
      expect(en["adPage.seller.reply.hour"]).toBe("Usually replies within an hour");
      expect(en["adPage.seller.reply.hours"]).toBe("Usually replies within a few hours");
      expect(en["adPage.seller.reply.day"]).toBe("Usually replies within a day");
    });

  it("RSP-4 no reply line for a null figure, for one longer than a day, and where no figure is given, as the seller's own previews draw the block uf:S2.24", () => {
    for (const minutes of [null, 1441, 100_000, undefined]) {
      const drawn = line(minutes);
      expect(screen.getByTestId("s-since")).toBeInTheDocument();
      expect(screen.queryByTestId("s-reply")).toBeNull();
      drawn.unmount();
    }
  });

  it("RSP-5 the ad page's read gives its figure once it answers; a failed read is logged and stays null, so no line is drawn; an ad that asks for none sends no read uf:S2.24", async () => {
    state.rpc.mockResolvedValue(ok({ minutes: 45 }));
    const read = renderHook(() => useReplySpeed(PUBLIC_ID, true));
    expect(read.result.current).toBeNull();
    await waitFor(() => expect(read.result.current).toBe(45));
    read.unmount();

    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    state.rpc.mockReset().mockRejectedValue(new TypeError("Failed to fetch"));
    const failed = renderHook(() => useReplySpeed(PUBLIC_ID, true));
    await waitFor(() => expect(warn).toHaveBeenCalledTimes(1));
    expect(String(warn.mock.calls[0]?.[0])).toContain("[reply-speed] seller_reply_speed");
    expect(failed.result.current).toBeNull();
    const drawn = line(failed.result.current);
    expect(screen.queryByTestId("s-reply")).toBeNull();
    drawn.unmount();
    failed.unmount();
    warn.mockRestore();

    state.rpc.mockReset();
    const none = renderHook(() => useReplySpeed(PUBLIC_ID, false));
    expect(none.result.current).toBeNull();
    expect(state.rpc).not.toHaveBeenCalled();
    none.unmount();
  });
});

describe("RSP — the bands stay light", () => {
  it("RSP-6 reply-speed.ts imports nothing but types, so every page that draws the seller line carries no read", () => {
    const text = readFileSync("src/features/messages/reply-speed.ts", "utf8");
    const valueImports = [...text.matchAll(/^import\s+(?!type\b)[^;]*;/gm)].map((m) => m[0]);
    expect(valueImports).toEqual([]);
  });
});
