import { describe, expect, it } from "vitest";
import {
  bookableDates,
  buildMessage,
  isOpenDay,
  occupiedSeats,
  firstFreeEvening,
  nextBlock,
  parseSeat,
  pickSeats,
  quote,
  suggestSeats,
  validate,
  type BookingDraft,
} from "../src/domain/booking";

const d = (iso: string) => new Date(`${iso}T12:00:00`);

describe("opening days", () => {
  it("is open Tuesday to Saturday and closed Sunday and Monday", () => {
    // 2026-12-14 is a Monday.
    expect(isOpenDay(d("2026-12-14"))).toBe(false);
    expect(isOpenDay(d("2026-12-15"))).toBe(true);
    expect(isOpenDay(d("2026-12-19"))).toBe(true);
    expect(isOpenDay(d("2026-12-20"))).toBe(false);
  });

  it("lists only open days, starting tomorrow, within the booking window", () => {
    const dates = bookableDates(d("2026-12-14"), 14);
    expect(dates[0]).toBe("2026-12-15");
    expect(dates).not.toContain("2026-12-14");
    expect(dates).not.toContain("2026-12-20");
    expect(dates).not.toContain("2026-12-21");
    expect(dates.at(-1)! <= "2026-12-28").toBe(true);
    expect(dates).toHaveLength(10);
  });
});

describe("occupied seats (demo availability)", () => {
  it("is deterministic for the same date and seating", () => {
    expect(occupiedSeats("2026-12-18", "late")).toEqual(occupiedSeats("2026-12-18", "late"));
  });

  it("only returns valid seat numbers and never fills the whole counter", () => {
    for (const date of bookableDates(d("2026-12-14"), 60)) {
      for (const seating of ["early", "late"] as const) {
        const taken = occupiedSeats(date, seating);
        expect(taken.every((s) => s >= 1 && s <= 10)).toBe(true);
        expect(new Set(taken).size).toBe(taken.length);
        expect(taken.length).toBeLessThan(10);
      }
    }
  });
});

describe("picking seats for a party", () => {
  it("starts the block at the clicked seat when it fits", () => {
    expect(pickSeats([], 2, 5)).toEqual({ ok: true, seats: [5, 6] });
  });

  it("shifts the block left when the clicked seat is at the end of the counter", () => {
    expect(pickSeats([], 3, 10)).toEqual({ ok: true, seats: [8, 9, 10] });
  });

  it("keeps the party together around an occupied neighbour", () => {
    // Seat 6 is taken, so a pair clicking 5 sits at 4–5.
    expect(pickSeats([6], 2, 5)).toEqual({ ok: true, seats: [4, 5] });
  });

  it("refuses an occupied seat", () => {
    expect(pickSeats([5], 1, 5)).toEqual({ ok: false, reason: "seat-taken" });
  });

  it("refuses when no free block of that size includes the clicked seat", () => {
    // Only seats 4 and 5 are free around 5.
    expect(pickSeats([3, 6], 3, 5)).toEqual({ ok: false, reason: "no-room-together" });
  });

  it("rejects party sizes outside 1–4 and seats outside the counter", () => {
    expect(pickSeats([], 0, 5)).toEqual({ ok: false, reason: "invalid" });
    expect(pickSeats([], 5, 5)).toEqual({ ok: false, reason: "invalid" });
    expect(pickSeats([], 2, 11)).toEqual({ ok: false, reason: "invalid" });
  });
});

describe("price", () => {
  it("multiplies the menu and the pairing by the party size", () => {
    expect(quote(2, "sake")).toEqual({ menu: 1380, pairing: 640, total: 2020 });
    expect(quote(1, "none")).toEqual({ menu: 690, pairing: 0, total: 690 });
  });
});

describe("suggested seats", () => {
  it("prefers the middle of the counter", () => {
    expect(suggestSeats([], 2)).toEqual([5, 6]);
    expect(suggestSeats([5, 6], 1)).toEqual([4]);
  });

  it("returns null when the party cannot sit together", () => {
    expect(suggestSeats([2, 4, 6, 8, 10], 2)).toBeNull();
  });
});

describe("validation and message", () => {
  const today = d("2026-12-14");
  const freePair = suggestSeats(occupiedSeats("2026-12-18", "late"), 2)!;
  const draft: BookingDraft = {
    date: "2026-12-18",
    seating: "late",
    party: 2,
    seats: freePair,
    pairing: "tea",
    allergens: ["shellfish"],
    name: "Anna Nowak",
    email: "anna@example.com",
    notes: "Rocznica",
  };

  it("accepts a complete draft", () => {
    expect(validate(draft, today)).toEqual([]);
  });

  it("requires seats matching the party size, a name and a valid e-mail", () => {
    expect(validate({ ...draft, seats: [freePair[0]!] }, today)).toContain("seats");
    expect(validate({ ...draft, seats: occupiedSeats("2026-12-18", "late").slice(0, 2) }, today)).toContain("seats");
    expect(validate({ ...draft, name: "  " }, today)).toContain("name");
    expect(validate({ ...draft, email: "anna@" }, today)).toContain("email");
  });

  it("rejects a date that is not bookable", () => {
    expect(validate({ ...draft, date: "2026-12-20" }, today)).toContain("date");
    expect(validate({ ...draft, date: "2026-02-30" }, today)).toContain("date");
  });

  it("builds a message with seats, time, pairing, allergies and total", () => {
    const text = buildMessage(draft, "pl");
    expect(text).toContain(freePair.map((n) => String(n).padStart(2, "0")).join(", "));
    expect(text).toContain("20:30");
    expect(text).toContain("Herbaty do dań");
    expect(text).toContain("Skorupiaki");
    expect(text).toContain("1760 zł");
    expect(buildMessage(draft, "en")).toContain("Tea pairing");
  });
});

describe("nextBlock (← / → beside the seat view)", () => {
  it("moves a single guest to the next free seat", () => {
    expect(nextBlock([6], 1, [5], 1)).toEqual([7]);
  });

  it("never returns the block the party already sits at, even at the end of the counter", () => {
    // Party of two at 9–10: clicking 10 would slide back to 9–10, so → wraps to the start.
    expect(nextBlock([], 2, [9, 10], 1)).toEqual([1, 2]);
  });

  it("goes backwards and skips blocks that do not fit", () => {
    // Seats 4 and 7 taken: from 8–9 going ←, 7 is taken, so the next fitting block is 5–6.
    expect(nextBlock([4, 7], 2, [8, 9], -1)).toEqual([5, 6]);
  });

  it("returns null when no other block fits", () => {
    expect(nextBlock([1, 2, 3, 4, 6, 7, 8, 9, 10], 1, [5], 1)).toBeNull();
  });
});

describe("firstFreeEvening (a seat linked from the home page)", () => {
  const slots = [
    { date: "2026-12-17", seating: "late" as const },
    { date: "2026-12-17", seating: "early" as const },
    { date: "2026-12-18", seating: "late" as const },
  ];
  const occupancy = (table: Record<string, number[]>) => (date: string, seating: string) => table[`${date} ${seating}`] ?? [];

  it("keeps the first evening when the seat is free", () => {
    const result = firstFreeEvening(7, 1, slots, occupancy({}));
    expect(result).toEqual({ date: "2026-12-17", seating: "late", seats: [7] });
  });

  it("moves to the next evening when the seat is taken", () => {
    const result = firstFreeEvening(7, 1, slots, occupancy({ "2026-12-17 late": [7], "2026-12-17 early": [7] }));
    expect(result).toEqual({ date: "2026-12-18", seating: "late", seats: [7] });
  });

  it("skips an evening where the seat is free but the party cannot sit together", () => {
    const result = firstFreeEvening(7, 2, slots, occupancy({ "2026-12-17 late": [6, 8] }));
    expect(result).toEqual({ date: "2026-12-17", seating: "early", seats: [7, 8] });
  });

  it("returns null when the seat is never free", () => {
    expect(firstFreeEvening(7, 1, slots, () => [7])).toBeNull();
  });
});

describe("parseSeat (seat number from the address)", () => {
  it("accepts 1 to 10", () => {
    expect(parseSeat("7")).toBe(7);
    expect(parseSeat("10")).toBe(10);
  });

  it("rejects anything else", () => {
    for (const value of [null, "", "0", "11", "7.5", "07a", "-3", "abc"]) expect(parseSeat(value)).toBeNull();
  });
});
