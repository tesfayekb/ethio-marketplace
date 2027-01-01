import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { useState } from "react";

import type { SavedCard } from "@/features/ad-page/save";
import { i18nStandIn } from "@/test/i18n-stand-in";

import { SavedKeep } from "./saved-keep";

/** Stage 5 (L5C) — SKP-1 to SKP-5 and SKP-7: the price of the day an ad was saved, and the private note. */

const door = vi.hoisted(() => ({ saveNote: vi.fn() }));
vi.mock("@/features/ad-page/save", () => door);
const units = vi.hoisted(() => ({ asked: [] as boolean[] }));
vi.mock("@/features/posting/use-price-unit-labels", () => ({
  usePriceUnitLabels: (enabled: boolean) => {
    units.asked.push(enabled);
    return enabled ? { bag: { en: "Per Bag", am: "በከረጢት" } } : null;
  },
}));
vi.mock("@/i18n", () => ({
  useI18n: () => i18nStandIn((key) => (key.endsWith("priceThen") ? `${key}:{price}` : key)),
}));

type Card = Extract<SavedCard, { available: true }>;
const card = (over: Partial<Card> = {}) =>
  ({
    available: true,
    publicId: "abcdefghjk",
    priceMode: "fixed",
    priceAmount: 900,
    priceCurrency: "ETB",
    pricePeriod: null,
    priceUnit: null,
    priceUnitText: null,
    savedPrice: null,
    note: null,
    ...over,
  }) as Card;

/** The page's part: it keeps the note the row hands back. */
function Row({ start, told }: { start: Card; told: (note: string | null) => void }) {
  const [held, setHeld] = useState(start);
  return (
    <SavedKeep
      card={held}
      onNote={(note) => {
        told(note);
        setHeld((now) => ({ ...now, note }));
      }}
    />
  );
}
const told = vi.fn();
const draw = (over: Partial<Card> = {}) => render(<Row start={card(over)} told={told} />);
const write = async (words: string) => {
  fireEvent.click(screen.getByTestId("saved-note-open"));
  fireEvent.change(await screen.findByTestId("saved-note-box"), { target: { value: words } });
};

beforeEach(() => {
  vi.clearAllMocks();
  vi.spyOn(console, "error").mockImplementation(() => {});
});

describe("what the saver keeps (lane L5C)", () => {
  it("SKP-1 the kept price is drawn only while today's fixed price is another amount or currency", () => {
    const kept = { amount: 1000, currency: "ETB" };
    draw({ savedPrice: kept });
    expect(screen.getByTestId("saved-price-then")).toHaveTextContent("1,000");
    const none: Partial<Card>[] = [
      { savedPrice: null },
      { savedPrice: { amount: 900, currency: "ETB" } },
      { savedPrice: kept, priceMode: "contact" },
    ];
    for (const over of none) {
      document.body.replaceChildren();
      draw(over);
      expect(screen.queryByTestId("saved-price-then")).toBeNull();
    }
    document.body.replaceChildren();
    draw({ savedPrice: { amount: 900, currency: "USD" } });
    expect(screen.getByTestId("saved-price-then")).toBeInTheDocument();
  });

  it("SKP-7 the kept price names the ad's unit, and the unit words load only for a kept price with a unit", () => {
    const kept = { amount: 1000, currency: "ETB" };
    draw({ savedPrice: kept });
    const bare = screen.getByTestId("saved-price-then").textContent;
    expect(units.asked.every((asked) => !asked)).toBe(true);

    document.body.replaceChildren();
    units.asked.length = 0;
    draw({ savedPrice: kept, priceUnit: "bag" });
    expect(units.asked).toContain(true);
    const named = screen.getByTestId("saved-price-then").textContent;
    expect(bare).toContain("1,000");
    // the unit's own template prints the line (`post.review.pricePer`: amount, currency, basis)
    expect(named).toContain("post.review.pricePer");

    // A written unit needs no unit words; a unit with no kept price asks for none.
    document.body.replaceChildren();
    draw({ savedPrice: kept, priceUnit: "other", priceUnitText: "crate" });
    expect(screen.getByTestId("saved-price-then")).toHaveTextContent("post.review.pricePer");
    document.body.replaceChildren();
    units.asked.length = 0;
    draw({ priceUnit: "bag" });
    expect(screen.queryByTestId("saved-price-then")).toBeNull();
    expect(units.asked.every((asked) => !asked)).toBe(true);
  });

  it("SKP-2 a note is written, trimmed, saved once and drawn in its place", async () => {
    let answer = () => {};
    door.saveNote.mockReturnValue(new Promise<void>((done) => (answer = done)));
    draw();
    expect(screen.getByTestId("saved-note-open")).toHaveTextContent("account.saved.note.add");
    await write("  ask about the papers ");
    fireEvent.click(screen.getByTestId("saved-note-save"));
    expect(screen.getByTestId("saved-note-save")).toBeDisabled();
    fireEvent.submit(screen.getByTestId("saved-note-box"));
    answer();
    expect(await screen.findByTestId("saved-note")).toHaveTextContent("ask about the papers");
    expect(door.saveNote.mock.calls).toEqual([["abcdefghjk", "ask about the papers"]]);
    expect(told.mock.calls).toEqual([["ask about the papers"]]);
  });

  it("SKP-3 the box opens on the note as it stands; an emptied box takes the note away", async () => {
    door.saveNote.mockResolvedValue(undefined);
    draw({ note: "blue one" });
    expect(screen.getByTestId("saved-note-open")).toHaveTextContent("account.saved.note.edit");
    fireEvent.click(screen.getByTestId("saved-note-open"));
    expect(await screen.findByTestId("saved-note-box")).toHaveValue("blue one");
    fireEvent.change(screen.getByTestId("saved-note-box"), { target: { value: "  " } });
    fireEvent.click(screen.getByTestId("saved-note-save"));
    await waitFor(() => expect(told).toHaveBeenCalledWith(null));
    expect(screen.queryByTestId("saved-note")).toBeNull();
    expect(door.saveNote).toHaveBeenCalledWith("abcdefghjk", "");
  });

  it("SKP-4 a refused save says why and keeps the words; the next try can pass", async () => {
    door.saveNote.mockRejectedValueOnce({ message: "tooLong", code: "P0001" });
    door.saveNote.mockRejectedValueOnce(new Error("network"));
    door.saveNote.mockResolvedValueOnce(undefined);
    draw();
    await write("kept words");
    const press = () => fireEvent.click(screen.getByTestId("saved-note-save"));
    press();
    await waitFor(() =>
      expect(screen.getByTestId("saved-note-refused")).toHaveTextContent(
        "account.saved.note.tooLong",
      ),
    );
    expect(screen.getByTestId("saved-note-box")).toHaveValue("kept words");
    press();
    await waitFor(() =>
      expect(screen.getByTestId("saved-note-refused")).toHaveTextContent(
        "account.saved.note.failed",
      ),
    );
    press();
    expect(await screen.findByTestId("saved-note")).toHaveTextContent("kept words");
    expect(screen.queryByTestId("saved-note-refused")).toBeNull();
  });

  it("SKP-5 Cancel leaves the note as it was and asks no door", async () => {
    draw({ note: "blue one" });
    await write("other");
    fireEvent.click(screen.getByRole("button", { name: "common.cancel" }));
    expect(screen.getByTestId("saved-note")).toHaveTextContent("blue one");
    expect(door.saveNote).not.toHaveBeenCalled();
  });
});
