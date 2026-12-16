// Reservation page: one store drives the date list, the 2D seat map, the summary and the 360° seat view.
import {
  bookableDates,
  firstFreeEvening,
  buildMessage,
  formatDate,
  occupiedSeats,
  nextBlock,
  parseSeat,
  pickSeats,
  quote,
  suggestSeats,
  validate,
  type BookingDraft,
  type DraftError,
  type PairingId,
  type SeatingId,
} from "../domain/booking";
import { SEATINGS, zoneOf, type Lang } from "../domain/restaurant";
import { createStore } from "../domain/store";
import { RESERVATION_COPY } from "../i18n/reservation";
import { SEAT_PARAM } from "../i18n/ui";
import type { RoomHandle } from "./panorama";

interface SeatState {
  date: string;
  seating: SeatingId;
  party: number;
  seats: number[];
  pairing: PairingId;
  occupied: number[];
  notice: string;
  /** Information that does not block booking, e.g. why the date changed. */
  hint: string;
}

const form = document.querySelector<HTMLFormElement>("#booking");
if (form) initReservation(form);

function initReservation(form: HTMLFormElement) {
  const lang = (form.dataset.lang === "en" ? "en" : "pl") as Lang;
  const t = RESERVATION_COPY[lang];
  const pad = (n: number) => String(n).padStart(2, "0");
  const $ = <T extends Element>(selector: string) => document.querySelector<T>(selector);
  const $$ = <T extends Element>(selector: string) => Array.from(document.querySelectorAll<T>(selector));

  // Dates: computed in the browser so the list never goes stale on a static site.
  const dateSelect = $<HTMLSelectElement>("#date")!;
  const dates = bookableDates(new Date());
  dateSelect.replaceChildren(
    ...dates.map((iso) => {
      const option = document.createElement("option");
      option.value = iso;
      option.textContent = formatDate(iso, lang);
      return option;
    }),
  );

  const formValue = (name: string) => (form.elements.namedItem(name) as RadioNodeList | null)?.value ?? "";
  const initialDate = dates[0] ?? "";
  const initialSeating = formValue("seating") as SeatingId;
  const initialParty = Number(formValue("party"));
  const initialOccupied = occupiedSeats(initialDate, initialSeating);

  const store = createStore<SeatState>({
    date: initialDate,
    seating: initialSeating,
    party: initialParty,
    occupied: initialOccupied,
    seats: suggestSeats(initialOccupied, initialParty) ?? [],
    pairing: formValue("pairing") as PairingId,
    notice: "",
    hint: "",
  });

  /** Keeps the chosen seats when still free, otherwise suggests the best free block. */
  function refreshAvailability(patch: Partial<SeatState>) {
    const next = { ...store.get(), ...patch };
    const occupied = occupiedSeats(next.date, next.seating);
    const anchor = next.seats[0];
    const kept = anchor ? pickSeats(occupied, next.party, anchor) : null;
    const seats = kept?.ok ? kept.seats : suggestSeats(occupied, next.party) ?? [];
    store.set({ ...patch, occupied, seats, hint: "", notice: seats.length ? "" : t.noRoomAtAll });
  }

  function choose(seat: number) {
    const { occupied, party } = store.get();
    const result = pickSeats(occupied, party, seat);
    if (result.ok) store.set({ seats: result.seats, notice: "", hint: "" });
    else store.set({ hint: "", notice: result.reason === "seat-taken" ? t.seatTakenMsg : t.noRoomMsg(party) });
  }

  dateSelect.addEventListener("change", () => refreshAvailability({ date: dateSelect.value }));
  form.addEventListener("change", (event) => {
    const target = event.target as HTMLInputElement;
    if (target.name === "seating") refreshAvailability({ seating: target.value as SeatingId });
    if (target.name === "party") refreshAvailability({ party: Number(target.value) });
    if (target.name === "pairing") store.set({ pairing: target.value as PairingId });
  });

  // 2D map
  const seatButtons = $$<HTMLButtonElement>("[data-seat]");
  seatButtons.forEach((button) => button.addEventListener("click", () => choose(Number(button.dataset.seat))));
  const status = $<HTMLElement>("#seat-status")!;
  const zoneView = $<HTMLElement>("[data-zone-view]")!;

  store.subscribe((state) => {
    for (const button of seatButtons) {
      const seat = Number(button.dataset.seat);
      const taken = state.occupied.includes(seat);
      const chosen = state.seats.includes(seat);
      const zone = zoneOf(seat);
      button.setAttribute("aria-pressed", String(chosen));
      button.setAttribute("aria-disabled", String(taken));
      const stateWord = taken ? t.seatTaken : chosen ? t.seatChosen : t.seatFree;
      button.setAttribute("aria-label", `${t.seat} ${pad(seat)}, ${stateWord}${zone ? `, ${zone.name[lang]}` : ""}`);
    }
    const list = state.seats.map(pad).join(", ");
    status.textContent = state.notice || [state.hint, state.seats.length ? t.chosen(list) : t.noSeat].filter(Boolean).join(" ");
    const zone = state.seats[0] ? zoneOf(state.seats[0]) : undefined;
    zoneView.textContent = zone && !state.notice ? `${zone.name[lang]}. ${zone.view[lang]}` : "";
  });

  // Summary (desktop panel and mobile bar)
  const sum = (key: string) => $$<HTMLElement>(`[data-sum="${key}"]`);
  const money = (pln: number) => (lang === "pl" ? `${pln} zł` : `PLN ${pln}`);
  store.subscribe((state) => {
    const price = quote(state.party, state.pairing);
    const seating = form.querySelector<HTMLInputElement>(`input[name="seating"][value="${state.seating}"]`);
    const time = seating?.parentElement?.querySelector("span")?.firstChild?.textContent ?? "";
    sum("date").forEach((el) => (el.textContent = state.date ? `${formatDate(state.date, lang)}, ${time}` : "—"));
    sum("seats").forEach((el) => (el.textContent = state.seats.length ? state.seats.map(pad).join(", ") : "—"));
    sum("menu-label").forEach((el) => (el.textContent = t.menuLine(state.party)));
    sum("pairing-label").forEach((el) => (el.textContent = t.pairingLine(state.party)));
    sum("menu").forEach((el) => (el.textContent = money(price.menu)));
    sum("pairing").forEach((el) => (el.textContent = money(price.pairing)));
    sum("total").forEach((el) => (el.textContent = money(price.total)));
    sum("total-bar").forEach((el) => (el.textContent = money(price.total)));
  });

  // A seat linked from the home page (?miejsce=7): keep that seat and, if it is taken, move to the nearest free evening.
  const linked = parseSeat(new URLSearchParams(window.location.search).get(SEAT_PARAM[lang]));
  if (linked) {
    const { party, seating } = store.get();
    const otherSeating = SEATINGS.find((s) => s.id !== seating)!.id;
    const evenings = dates.flatMap((date) => [{ date, seating }, { date, seating: otherSeating }]);
    const found = firstFreeEvening(linked, party, evenings, occupiedSeats);
    if (!found) {
      store.set({ notice: t.linkedNever(pad(linked)), hint: "" });
    } else {
      const moved = found.date !== store.get().date || found.seating !== seating;
      dateSelect.value = found.date;
      const radio = form.querySelector<HTMLInputElement>(`input[name="seating"][value="${found.seating}"]`);
      if (radio) radio.checked = true;
      const time = SEATINGS.find((s) => s.id === found.seating)!.time;
      store.set({
        date: found.date,
        seating: found.seating,
        occupied: occupiedSeats(found.date, found.seating),
        seats: found.seats,
        notice: "",
        hint: moved ? t.linkedMoved(pad(linked), `${formatDate(found.date, lang)}, ${time}`) : "",
      });
    }
  }

  // 360° seat view, loaded only on request
  initRoom(store, t);

  // Submit
  const errorSummary = $<HTMLElement>(".error-summary")!;
  const fieldFor: Record<DraftError, string> = { date: "date", seating: "date", party: "date", seats: "sala", name: "name", email: "email" };
  const dialog = $<HTMLDialogElement>("[data-done]")!;
  const messageBox = $<HTMLElement>("[data-done-message]")!;

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const state = store.get();
    const draft: BookingDraft = {
      date: state.date,
      seating: state.seating,
      party: state.party,
      seats: state.seats,
      pairing: state.pairing,
      allergens: $$<HTMLInputElement>('input[name="allergens"]:checked').map((el) => el.value),
      name: formValue("name"),
      email: formValue("email"),
      notes: formValue("notes"),
    };
    const errors = validate(draft);
    showErrors(errors);
    if (errors.length) return;

    const message = buildMessage(draft, lang);
    messageBox.textContent = message;
    dialog.showModal();
  });

  function showErrors(errors: DraftError[]) {
    for (const key of ["date", "seats", "name", "email"] as const) {
      const box = $<HTMLElement>(`#${key}-error`);
      const field = key === "seats" ? null : $<HTMLElement>(`#${key}`);
      const has = errors.includes(key);
      if (box) {
        box.hidden = !has;
        box.textContent = has ? t.errors[key] : "";
      }
      field?.setAttribute("aria-invalid", String(has));
    }
    const list = errorSummary.querySelector("ul")!;
    list.replaceChildren(
      ...errors.map((error) => {
        const li = document.createElement("li");
        const link = document.createElement("a");
        link.href = `#${fieldFor[error]}`;
        link.textContent = t.errors[error];
        li.append(link);
        return li;
      }),
    );
    errorSummary.hidden = errors.length === 0;
    if (errors.length) errorSummary.focus();
  }

  $<HTMLButtonElement>("[data-close]")!.addEventListener("click", () => dialog.close());
  const copyButton = $<HTMLButtonElement>("[data-copy]")!;
  copyButton.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(messageBox.textContent ?? "");
      copyButton.textContent = copyButton.dataset.copied ?? "";
    } catch {
      // Clipboard can be blocked (permissions, insecure context): select the text so the guest can copy it.
      const range = document.createRange();
      range.selectNodeContents(messageBox);
      window.getSelection()?.removeAllRanges();
      window.getSelection()?.addRange(range);
    }
  });
}

function webglAvailable(): boolean {
  try {
    const canvas = document.createElement("canvas");
    return Boolean(canvas.getContext("webgl2") ?? canvas.getContext("webgl"));
  } catch {
    return false;
  }
}

function initRoom(
  store: ReturnType<typeof createStore<SeatState>>,
  t: (typeof RESERVATION_COPY)[Lang],
) {
  const toggle = document.querySelector<HTMLButtonElement>("[data-room-toggle]")!;
  const stage = document.querySelector<HTMLElement>("[data-room-stage]")!;
  const fallback = document.querySelector<HTMLElement>("[data-room-fallback]")!;
  const canvas = document.querySelector<HTMLCanvasElement>("[data-room-canvas]")!;
  const roomStatus = document.querySelector<HTMLElement>("[data-room-status]")!;
  const seatLabel = document.querySelector<HTMLElement>("[data-room-seat]")!;
  let room: RoomHandle | null = null;
  let open = false;

  const focusSeat = (state: SeatState) => {
    const ordered = [...state.seats].sort((a, b) => a - b);
    // The camera sits at the first chosen seat; the rest of the party sits to its right.
    return ordered[0] ?? 5;
  };

  const step = (direction: 1 | -1) => {
    const { occupied, party, seats } = store.get();
    const block = nextBlock(occupied, party, seats.length ? seats : [focusSeat(store.get())], direction);
    if (block) store.set({ seats: block, notice: "", hint: "" });
  };
  document.querySelector("[data-room-prev]")!.addEventListener("click", () => step(-1));
  document.querySelector("[data-room-next]")!.addEventListener("click", () => step(1));

  toggle.addEventListener("click", async () => {
    open = !open;
    toggle.setAttribute("aria-expanded", String(open));
    toggle.textContent = (open ? toggle.dataset.labelClose : toggle.dataset.labelOpen) ?? "";
    if (!open) {
      stage.hidden = true;
      fallback.hidden = true;
      room?.pause();
      return;
    }
    if (!webglAvailable()) {
      fallback.hidden = false;
      return;
    }
    stage.hidden = false;
    if (room) {
      room.resume();
      return;
    }
    roomStatus.textContent = t.loading3d;
    try {
      const { mountRoom } = await import("./panorama");
      room = mountRoom(canvas, {
        srcFor: (seat) => `/panoramas/seat-${String(seat).padStart(2, "0")}.webp`,
        reducedMotion: window.matchMedia("(prefers-reduced-motion: reduce)").matches,
      });
      roomStatus.textContent = "";
      store.subscribe((state) => {
        const seat = focusSeat(state);
        room?.update({ focus: seat });
        const zone = zoneOf(seat);
        seatLabel.textContent = `${t.seat} ${String(seat).padStart(2, "0")}${zone ? ` · ${zone.name[document.documentElement.lang === "en" ? "en" : "pl"]}` : ""}`;
      });
    } catch (error) {
      console.error("Seat view failed to load", error);
      stage.hidden = true;
      fallback.hidden = false;
    }
  });
}
