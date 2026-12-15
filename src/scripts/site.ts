// Site-wide behaviour: curtain reveals and the "next free seating" hint in the mobile action bar.
import { bookableDates, occupiedSeats } from "../domain/booking";
import { SEATINGS, SEAT_COUNT, type Lang } from "../domain/restaurant";

document.documentElement.classList.add("js");

const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const revealables = document.querySelectorAll<HTMLElement>("[data-reveal]");
if (reduced || !("IntersectionObserver" in window)) {
  revealables.forEach((el) => el.classList.add("is-visible"));
} else {
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      }
    },
    { rootMargin: "0px 0px -10% 0px" },
  );
  revealables.forEach((el) => observer.observe(el));
}

const hint = document.querySelector<HTMLElement>("[data-next-seating]");
if (hint) {
  const lang = (document.documentElement.lang === "en" ? "en" : "pl") as Lang;
  const seatsWord = (n: number) =>
    lang === "en" ? `${n} ${n === 1 ? "seat" : "seats"}` : `${n} ${n === 1 ? "miejsce" : n < 5 ? "miejsca" : "miejsc"}`;
  outer: for (const date of bookableDates(new Date())) {
    for (const seating of SEATINGS) {
      const free = SEAT_COUNT - occupiedSeats(date, seating.id).length;
      if (free > 0) {
        const day = new Date(`${date}T12:00:00`).toLocaleDateString(lang === "pl" ? "pl-PL" : "en-GB", { weekday: "short", day: "numeric", month: "short" });
        hint.textContent = `${day}, ${seating.time} · ${seatsWord(free)}`;
        break outer;
      }
    }
  }
}
