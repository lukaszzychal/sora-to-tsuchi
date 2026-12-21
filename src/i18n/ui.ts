import type { Lang } from "../domain/restaurant";

export type PageId = "home" | "menu" | "origins" | "reservation";
/** Pages that have a URL in both languages, plus the shared "not found" page (dist/404.html). */
export type LayoutPage = PageId | "notFound";

export const ROUTES: Record<Lang, Record<PageId, string>> = {
  pl: { home: "/", menu: "/menu/", origins: "/pochodzenie/", reservation: "/rezerwacja/" },
  en: { home: "/en/", menu: "/en/menu/", origins: "/en/origins/", reservation: "/en/reservation/" },
};

/** Query parameter that preselects a seat on the reservation page (customer-facing, so in the page language). */
export const SEAT_PARAM: Record<Lang, string> = { pl: "miejsce", en: "seat" };

export const UI = {
  pl: {
    skip: "Przejdź do treści",
    nav: { menu: "Menu", origins: "Ludzie i pochodzenie", reservation: "Rezerwacja" },
    navLabel: "Główna",
    langSwitch: "English",
    langSwitchLabel: "Wersja angielska",
    chooseSeat: "Wybierz miejsce",
    nextSeating: "Najbliższa wolna tura",
    seatsLeft: (n: number) => `${n} ${n === 1 ? "miejsce" : n < 5 ? "miejsca" : "miejsc"}`,
    demo: "Demo: fikcyjna restauracja",
    demoNote: "Marka, ludzie, adres, ceny i opinie są fikcyjne. Rezerwacja nie jest nigdzie wysyłana.",
    footerHub: "Projekt z serii „Od wizytówki do SaaS”",
    hours: "wt–sob, tury 17:30 i 20:30",
    meta: {
      home: { title: "Sora to Tsuchi: omakase w Warszawie, 10 miejsc przy ladzie", description: "Restauracja omakase w Warszawie. Dziesięć miejsc przy ladzie z drewna hinoki, osiemnaście dań. Wybierz swoje miejsce i zobacz widok z niego w 360°." },
      menu: { title: "Menu: 18 dań omakase | Sora to Tsuchi", description: "Osiemnaście dań w pięciu aktach: otwarcie, morze, ogień, nigiri i zamknięcie. Menu zmienia się z porą roku." },
      origins: { title: "Ludzie i pochodzenie | Sora to Tsuchi", description: "Skąd pochodzą noże, ceramika, ryby, wasabi i herbata, które trafiają na ladę." },
      reservation: { title: "Rezerwacja miejsca przy ladzie | Sora to Tsuchi", description: "Wybierz datę, turę i miejsce przy ladzie. Zobacz widok 360° z miejsca przed rezerwacją." },
      notFound: { title: "Nie znaleziono strony | Sora to Tsuchi", description: "Tej strony nie ma. Wróć na stronę główną albo wybierz miejsce przy ladzie." },
    },
  },
  en: {
    skip: "Skip to content",
    nav: { menu: "Menu", origins: "People and origins", reservation: "Reservation" },
    navLabel: "Main",
    langSwitch: "Polski",
    langSwitchLabel: "Polish version",
    chooseSeat: "Choose your seat",
    nextSeating: "Next free seating",
    seatsLeft: (n: number) => `${n} ${n === 1 ? "seat" : "seats"}`,
    demo: "Demo: fictional restaurant",
    demoNote: "The brand, people, address, prices and reviews are fictional. The booking is not sent anywhere.",
    footerHub: "Part of the series “From a business card site to SaaS”",
    hours: "Tue–Sat, seatings 17:30 and 20:30",
    meta: {
      home: { title: "Sora to Tsuchi: omakase in Warsaw, 10 counter seats", description: "An omakase restaurant in Warsaw. Ten seats at a hinoki counter, eighteen courses. Choose your seat and see its 360° view." },
      menu: { title: "Menu: 18 omakase courses | Sora to Tsuchi", description: "Eighteen courses in five acts: opening, sea, fire, nigiri and closing. The menu follows the seasons." },
      origins: { title: "People and origins | Sora to Tsuchi", description: "Where the knives, ceramics, fish, wasabi and tea on our counter come from." },
      reservation: { title: "Book a counter seat | Sora to Tsuchi", description: "Pick a date, a seating and a seat at the counter. See the 360° view from your seat before you book." },
      notFound: { title: "Page not found | Sora to Tsuchi", description: "This page does not exist. Go back to the home page or choose a seat at the counter." },
    },
  },
} as const;

export type UiStrings = (typeof UI)[Lang];
