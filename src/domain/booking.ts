// Booking rules for the counter: opening days, demo availability, seat blocks, price, message.
// Pure functions only (no DOM, no network), so they are easy to test and reuse in R2.

import {
  ALLERGENS,
  BOOKING_WINDOW_DAYS,
  MAX_PARTY,
  OMAKASE_PRICE_PLN,
  OPEN_WEEKDAYS,
  PAIRINGS,
  RESTAURANT,
  SEATINGS,
  SEAT_COUNT,
  type Lang,
  type Pairing,
  type Seating,
} from "./restaurant";

export type SeatingId = Seating["id"];
export type PairingId = Pairing["id"];

export interface BookingDraft {
  date: string; // YYYY-MM-DD, local time
  seating: SeatingId;
  party: number;
  seats: number[];
  pairing: PairingId;
  allergens: string[];
  name: string;
  email: string;
  notes: string;
}

export type PickResult =
  | { ok: true; seats: number[] }
  | { ok: false; reason: "invalid" | "seat-taken" | "no-room-together" };

export type DraftError = "date" | "seating" | "party" | "seats" | "name" | "email";

export function toIsoDate(date: Date): string {
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${m}-${d}`;
}

function fromIsoDate(iso: string): Date | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  if (!match) return null;
  const date = new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]), 12);
  return toIsoDate(date) === iso ? date : null;
}

export function isOpenDay(date: Date): boolean {
  return OPEN_WEEKDAYS.includes(date.getDay());
}

/** Open days from tomorrow up to `days` days ahead. Bookings for today are taken by phone. */
export function bookableDates(today: Date, days = BOOKING_WINDOW_DAYS): string[] {
  const result: string[] = [];
  for (let offset = 1; offset <= days; offset++) {
    const day = new Date(today.getFullYear(), today.getMonth(), today.getDate() + offset, 12);
    if (isOpenDay(day)) result.push(toIsoDate(day));
  }
  return result;
}

// Small seeded PRNG so the demo shows believable, stable availability without a backend.
function seededRandom(seed: string): () => number {
  let h = 2166136261;
  for (const ch of seed) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  return () => {
    h = Math.imul(h ^ (h >>> 15), h | 1);
    h ^= h + Math.imul(h ^ (h >>> 7), h | 61);
    return ((h ^ (h >>> 14)) >>> 0) / 4294967296;
  };
}

/** Seats already booked for a date and seating (demo data, deterministic). */
export function occupiedSeats(date: string, seating: SeatingId): number[] {
  const random = seededRandom(`${date}|${seating}`);
  const count = 2 + Math.floor(random() * 6); // 2–7 seats taken
  const seats = Array.from({ length: SEAT_COUNT }, (_, i) => i + 1);
  for (let i = seats.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [seats[i], seats[j]] = [seats[j]!, seats[i]!];
  }
  return seats.slice(0, count).sort((a, b) => a - b);
}

/**
 * Picks a block of adjacent free seats for the party that includes the clicked seat.
 * The block starts at the clicked seat if possible, otherwise it slides left so the
 * guest stays where they pointed and the party sits together.
 */
export function pickSeats(occupied: readonly number[], party: number, clicked: number): PickResult {
  const valid =
    Number.isInteger(party) && party >= 1 && party <= MAX_PARTY &&
    Number.isInteger(clicked) && clicked >= 1 && clicked <= SEAT_COUNT;
  if (!valid) return { ok: false, reason: "invalid" };

  const taken = new Set(occupied);
  if (taken.has(clicked)) return { ok: false, reason: "seat-taken" };

  for (let start = clicked; start > clicked - party; start--) {
    const end = start + party - 1;
    if (start < 1 || end > SEAT_COUNT) continue;
    const block = Array.from({ length: party }, (_, i) => start + i);
    if (block.every((seat) => !taken.has(seat))) return { ok: true, seats: block };
  }
  return { ok: false, reason: "no-room-together" };
}

/**
 * The next block for the party when the guest steps through seats with ← / →.
 * Walks the counter from the current first seat (wrapping round) and skips any candidate that
 * would slide back onto the current block, so every press really moves somewhere.
 */
export function nextBlock(
  occupied: readonly number[],
  party: number,
  current: readonly number[],
  direction: 1 | -1,
): number[] | null {
  const from = Math.min(...current);
  for (let i = 1; i < SEAT_COUNT; i++) {
    const candidate = ((from - 1 + direction * i + SEAT_COUNT * 2) % SEAT_COUNT) + 1;
    const result = pickSeats(occupied, party, candidate);
    if (result.ok && result.seats[0] !== from) return result.seats;
  }
  return null;
}

/** First free block for the party, preferring the middle of the counter (best view of the chef). */
export function suggestSeats(occupied: readonly number[], party: number): number[] | null {
  const byCentre = Array.from({ length: SEAT_COUNT }, (_, i) => i + 1).sort(
    (a, b) => Math.abs(a - 5.5) - Math.abs(b - 5.5) || a - b,
  );
  for (const seat of byCentre) {
    const result = pickSeats(occupied, party, seat);
    if (result.ok) return result.seats;
  }
  return null;
}

export function quote(party: number, pairing: PairingId) {
  const pairingPrice = PAIRINGS.find((p) => p.id === pairing)?.pricePln ?? 0;
  const menu = OMAKASE_PRICE_PLN * party;
  const pairingTotal = pairingPrice * party;
  return { menu, pairing: pairingTotal, total: menu + pairingTotal };
}

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function validate(draft: BookingDraft, today: Date = new Date()): DraftError[] {
  const errors: DraftError[] = [];
  const date = fromIsoDate(draft.date);
  if (!date || !bookableDates(today).includes(draft.date)) errors.push("date");
  if (!SEATINGS.some((s) => s.id === draft.seating)) errors.push("seating");
  if (!Number.isInteger(draft.party) || draft.party < 1 || draft.party > MAX_PARTY) errors.push("party");

  const seatsOk =
    draft.seats.length === draft.party &&
    pickSeats(occupiedSeats(draft.date, draft.seating), draft.party, draft.seats[0] ?? 0).ok &&
    draft.seats.every((seat, i) => seat === draft.seats[0]! + i);
  if (!seatsOk) errors.push("seats");

  if (draft.name.trim().length < 2) errors.push("name");
  if (!EMAIL.test(draft.email.trim())) errors.push("email");
  return errors;
}

const pad = (seat: number) => String(seat).padStart(2, "0");

export function formatDate(iso: string, lang: Lang): string {
  const date = fromIsoDate(iso);
  if (!date) return iso;
  return date.toLocaleDateString(lang === "pl" ? "pl-PL" : "en-GB", { weekday: "long", day: "numeric", month: "long" });
}

export function buildMessage(draft: BookingDraft, lang: Lang): string {
  const seating = SEATINGS.find((s) => s.id === draft.seating);
  const pairing = PAIRINGS.find((p) => p.id === draft.pairing);
  const allergens = ALLERGENS.filter((a) => draft.allergens.includes(a.id)).map((a) => a.name[lang]);
  const price = quote(draft.party, draft.pairing);
  const none = lang === "pl" ? "brak" : "none";
  const lines =
    lang === "pl"
      ? [
          `Rezerwacja: ${RESTAURANT.name}`,
          `Data: ${formatDate(draft.date, lang)}, ${seating?.time ?? ""}`,
          `Liczba osób: ${draft.party}`,
          `Miejsca przy ladzie: ${draft.seats.map(pad).join(", ")}`,
          `Parowanie: ${pairing?.name.pl ?? ""}`,
          `Alergie: ${allergens.join(", ") || none}`,
          `Szacowany koszt: ${price.total} zł`,
          `Imię i nazwisko: ${draft.name.trim()}`,
          `E-mail: ${draft.email.trim()}`,
          draft.notes.trim() ? `Uwagi: ${draft.notes.trim()}` : "",
        ]
      : [
          `Booking: ${RESTAURANT.name}`,
          `Date: ${formatDate(draft.date, lang)}, ${seating?.time ?? ""}`,
          `Guests: ${draft.party}`,
          `Counter seats: ${draft.seats.map(pad).join(", ")}`,
          `Pairing: ${pairing?.name.en ?? ""}`,
          `Allergies: ${allergens.join(", ") || none}`,
          `Estimated total: PLN ${price.total}`,
          `Name: ${draft.name.trim()}`,
          `E-mail: ${draft.email.trim()}`,
          draft.notes.trim() ? `Notes: ${draft.notes.trim()}` : "",
        ];
  return lines.filter(Boolean).join("\n");
}

/** A seat number from the address (?miejsce=7), or null when it is not a real seat. */
export function parseSeat(value: string | null): number | null {
  if (!value || !/^\d{1,2}$/.test(value)) return null;
  const seat = Number(value);
  return seat >= 1 && seat <= SEAT_COUNT ? seat : null;
}

export interface Evening {
  date: string;
  seating: SeatingId;
}

/**
 * The first evening, in the given order, when this seat is free for the whole party.
 * Used when a guest arrives from a seat link on the home page: if the seat is taken on the
 * default evening, the page moves to the nearest one instead of silently offering another seat.
 */
export function firstFreeEvening(
  seat: number,
  party: number,
  evenings: readonly Evening[],
  occupiedFor: (date: string, seating: SeatingId) => readonly number[],
): (Evening & { seats: number[] }) | null {
  for (const evening of evenings) {
    const result = pickSeats(occupiedFor(evening.date, evening.seating), party, seat);
    if (result.ok) return { ...evening, seats: result.seats };
  }
  return null;
}
