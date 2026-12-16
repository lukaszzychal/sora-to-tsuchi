// Single source of truth for the fictional restaurant (both languages read from here).
// Everything here is demo data: the brand, people, address and prices are invented.

export type Lang = "pl" | "en";
export type Localized = Record<Lang, string>;

export const SEAT_COUNT = 10;
export const MAX_PARTY = 4;
export const BOOKING_WINDOW_DAYS = 60;
export const CANCEL_HOURS = 72;

/** Weekdays when the counter is open (0 = Sunday ... 6 = Saturday). */
export const OPEN_WEEKDAYS: readonly number[] = [2, 3, 4, 5, 6];

export interface Seating {
  id: "early" | "late";
  time: string;
  label: Localized;
}

export const SEATINGS: readonly Seating[] = [
  { id: "early", time: "17:30", label: { pl: "Pierwsza tura", en: "First seating" } },
  { id: "late", time: "20:30", label: { pl: "Druga tura", en: "Second seating" } },
];

export const OMAKASE_PRICE_PLN = 690;

export interface Pairing {
  id: "none" | "sake" | "tea";
  pricePln: number;
  name: Localized;
  note: Localized;
}

export const PAIRINGS: readonly Pairing[] = [
  {
    id: "sake",
    pricePln: 320,
    name: { pl: "Sake do dań", en: "Sake pairing" },
    note: { pl: "8 kieliszków dobranych do kolejnych dań", en: "8 pours matched to the courses" },
  },
  {
    id: "tea",
    pricePln: 190,
    name: { pl: "Herbaty do dań", en: "Tea pairing" },
    note: { pl: "6 parzeń, bez alkoholu", en: "6 brews, alcohol-free" },
  },
  {
    id: "none",
    pricePln: 0,
    name: { pl: "Bez parowania", en: "No pairing" },
    note: { pl: "Napoje wybierzesz na miejscu", en: "Choose drinks on the evening" },
  },
];

export const ALLERGENS: readonly { id: string; name: Localized }[] = [
  { id: "shellfish", name: { pl: "Skorupiaki", en: "Shellfish" } },
  { id: "molluscs", name: { pl: "Mięczaki", en: "Molluscs" } },
  { id: "gluten", name: { pl: "Gluten", en: "Gluten" } },
  { id: "sesame", name: { pl: "Sezam", en: "Sesame" } },
];

export const RESTAURANT = {
  name: "Sora to Tsuchi",
  nameJa: "空と土",
  meaning: { pl: "niebo i ziemia", en: "sky and earth" } as Localized,
  chef: "Kenji Mori",
  city: { pl: "Warszawa", en: "Warsaw" } as Localized,
  address: "ul. Przykładowa 10, 00-001 Warszawa",
  email: "rezerwacje@sora-to-tsuchi.example",
  courses: 18,
} as const;

export type Act = "opening" | "sea" | "fire" | "nigiri" | "closing";

export const ACTS: readonly { id: Act; name: Localized }[] = [
  { id: "opening", name: { pl: "Otwarcie", en: "Opening" } },
  { id: "sea", name: { pl: "Morze", en: "Sea" } },
  { id: "fire", name: { pl: "Ogień", en: "Fire" } },
  { id: "nigiri", name: { pl: "Nigiri", en: "Nigiri" } },
  { id: "closing", name: { pl: "Zamknięcie", en: "Closing" } },
];

export interface Course {
  no: number;
  act: Act;
  ja: string;
  name: Localized;
  note: Localized;
  origin: Localized;
}

export const COURSES: readonly Course[] = [
  { no: 1, act: "opening", ja: "先付", name: { pl: "Pięć drobnych przystawek", en: "Five small bites" }, note: { pl: "Miłorząb w tempurze, persymona z sezamem, kasztan, suszona ikra karasumi", en: "Ginkgo tempura, persimmon with sesame, chestnut, karasumi" }, origin: { pl: "Kioto", en: "Kyoto" } },
  { no: 2, act: "opening", ja: "八寸", name: { pl: "Uni i kawior", en: "Uni and caviar" }, note: { pl: "Jeżowiec z Hokkaido na prażonym nori", en: "Hokkaido sea urchin on toasted nori" }, origin: { pl: "Hokkaido", en: "Hokkaido" } },
  { no: 3, act: "sea", ja: "造り", name: { pl: "Biała krewetka i shima-aji", en: "White shrimp and shima-aji" }, note: { pl: "Krewetka z zatoki Toyama, ryba dojrzewana w kombu", en: "Toyama Bay shrimp, kombu-cured jack" }, origin: { pl: "Toyama", en: "Toyama" } },
  { no: 4, act: "sea", ja: "蒸し物", name: { pl: "Abalone na parze", en: "Steamed abalone" }, note: { pl: "Sześć godzin nad bulionem, sos z wątróbki", en: "Six hours over broth, liver sauce" }, origin: { pl: "Shimane", en: "Shimane" } },
  { no: 5, act: "sea", ja: "椀物", name: { pl: "Kinki w dashi", en: "Kinki in dashi" }, note: { pl: "Ryba skalna, bulion z kombu, skórka yuzu", en: "Rockfish, kombu broth, yuzu peel" }, origin: { pl: "Hokkaido", en: "Hokkaido" } },
  { no: 6, act: "fire", ja: "焼物", name: { pl: "Nodoguro z węgla", en: "Charcoal nodoguro" }, note: { pl: "Skóra chrupka nad binchotanem, sudachi", en: "Crisp skin over binchotan, sudachi" }, origin: { pl: "Tsushima", en: "Tsushima" } },
  { no: 7, act: "fire", ja: "強肴", name: { pl: "Wagyu z Miyazaki", en: "Miyazaki wagyu" }, note: { pl: "Kostki z grilla, pieprz sansho", en: "Grilled cubes, sansho pepper" }, origin: { pl: "Miyazaki", en: "Miyazaki" } },
  { no: 8, act: "nigiri", ja: "鯛", name: { pl: "Dorada z solą", en: "Sea bream with salt" }, note: { pl: "Sól morska i limonka", en: "Sea salt and lime" }, origin: { pl: "Akashi", en: "Akashi" } },
  { no: 9, act: "nigiri", ja: "赤身", name: { pl: "Akami zuke", en: "Akami zuke" }, note: { pl: "Chudy tuńczyk marynowany w sosie sojowym", en: "Lean tuna cured in soy" }, origin: { pl: "Oma", en: "Oma" } },
  { no: 10, act: "nigiri", ja: "中トロ", name: { pl: "Chutoro", en: "Chutoro" }, note: { pl: "Średnio tłusty tuńczyk", en: "Medium-fat tuna" }, origin: { pl: "Oma", en: "Oma" } },
  { no: 11, act: "nigiri", ja: "大トロ", name: { pl: "Otoro, 12 dni dojrzewania", en: "Otoro, aged 12 days" }, note: { pl: "Tłusty brzuch tuńczyka, świeże wasabi", en: "Fatty tuna belly, fresh wasabi" }, origin: { pl: "Oma", en: "Oma" } },
  { no: 12, act: "nigiri", ja: "小肌", name: { pl: "Kohada", en: "Kohada" }, note: { pl: "Lekko marynowana sardynka", en: "Lightly cured gizzard shad" }, origin: { pl: "Amakusa", en: "Amakusa" } },
  { no: 13, act: "nigiri", ja: "車海老", name: { pl: "Krewetka kuruma", en: "Kuruma prawn" }, note: { pl: "Parzona tuż przed podaniem", en: "Poached to order" }, origin: { pl: "Kagoshima", en: "Kagoshima" } },
  { no: 14, act: "nigiri", ja: "雲丹", name: { pl: "Uni na ryżu", en: "Uni nigiri" }, note: { pl: "Podwójna warstwa jeżowca", en: "A double layer of sea urchin" }, origin: { pl: "Nemuro", en: "Nemuro" } },
  { no: 15, act: "nigiri", ja: "穴子", name: { pl: "Anago", en: "Anago" }, note: { pl: "Węgorz morski z sosem tare", en: "Sea eel with tare" }, origin: { pl: "Tsushima", en: "Tsushima" } },
  { no: 16, act: "closing", ja: "玉子", name: { pl: "Tamagoyaki", en: "Tamagoyaki" }, note: { pl: "Omlet z krewetką, pieczony jak biszkopt", en: "Prawn omelette baked like sponge" }, origin: { pl: "Tokio", en: "Tokyo" } },
  { no: 17, act: "closing", ja: "止椀", name: { pl: "Czerwone miso", en: "Red miso soup" }, note: { pl: "Bulion z ości, trzyletnie miso", en: "Fish-bone broth, three-year miso" }, origin: { pl: "Sendai", en: "Sendai" } },
  { no: 18, act: "closing", ja: "水菓子", name: { pl: "Melon i matcha", en: "Melon and matcha" }, note: { pl: "Melon z Shizuoki, matcha ubijana przy ladzie", en: "Shizuoka melon, matcha whisked at the counter" }, origin: { pl: "Shizuoka · Uji", en: "Shizuoka · Uji" } },
];

export interface Region {
  id: string;
  name: Localized;
  ja: string;
  maker: Localized;
  craft: Localized;
  story: Localized;
  season: Localized;
  photo: string;
}

/** Ordered from north to south, as the origins page lists them. */
export const REGIONS: readonly Region[] = [
  { id: "hokkaido", ja: "北海道", name: { pl: "Hokkaido", en: "Hokkaido" }, maker: { pl: "Spółdzielnia rybaków z Nemuro", en: "Nemuro fishing co-op" }, craft: { pl: "Jeżowiec i krewetki z zimnych wód", en: "Cold-water sea urchin and prawns" }, story: { pl: "Jeżowce zbierane zimą, gdy kra przynosi najwięcej planktonu. Do Warszawy lecą w chłodzonych skrzynkach.", en: "Sea urchin harvested in winter, when drift ice brings the most plankton. They fly to Warsaw in chilled crates." }, season: { pl: "listopad–luty", en: "November–February" }, photo: "uni" },
  { id: "toyosu", ja: "豊洲", name: { pl: "Tokio, targ Toyosu", en: "Tokyo, Toyosu market" }, maker: { pl: "Pośrednik aukcyjny w trzecim pokoleniu", en: "Third-generation auction broker" }, craft: { pl: "Tuńczyk z Oma", en: "Oma bluefin tuna" }, story: { pl: "Aukcja o 4:00. Pośrednik ocenia przekrój ogona latarką i nożem, zanim zalicytuje.", en: "The auction starts at 4:00. The broker checks the tail cross-section with a torch and a knife before bidding." }, season: { pl: "cały rok", en: "all year" }, photo: "tuna-market" },
  { id: "izu", ja: "伊豆", name: { pl: "Półwysep Izu", en: "Izu Peninsula" }, maker: { pl: "Uprawa wasabi na tarasach", en: "Terraced wasabi farm" }, craft: { pl: "Świeże wasabi", en: "Fresh wasabi" }, story: { pl: "Korzenie rosną 18 miesięcy w źródlanej wodzie o stałej temperaturze 13°C. Ścieramy je przy ladzie na skórze rekina.", en: "Roots grow for 18 months in spring water at a steady 13°C. We grate them at the counter on sharkskin." }, season: { pl: "cały rok", en: "all year" }, photo: "wasabi-terraces" },
  { id: "uji", ja: "宇治", name: { pl: "Uji", en: "Uji" }, maker: { pl: "Ogród herbaciany nad rzeką Uji", en: "Tea garden on the Uji river" }, craft: { pl: "Matcha z liści cieniowanych", en: "Shade-grown matcha" }, story: { pl: "Liście mielone na kamieniu, 40 gramów na godzinę. Matchę ubijamy przy ladzie na zakończenie kolacji.", en: "Leaves are stone-milled at 40 grams an hour. We whisk the matcha at the counter to end the dinner." }, season: { pl: "zbiór w maju", en: "May harvest" }, photo: "tea-master" },
  { id: "sakai", ja: "堺", name: { pl: "Sakai", en: "Sakai" }, maker: { pl: "Kuźnia noży w czwartym pokoleniu", en: "Fourth-generation knife forge" }, craft: { pl: "Noże yanagiba ze stali shirogami", en: "Shirogami steel yanagiba knives" }, story: { pl: "Każdy nóż przechodzi 38 etapów kucia i hartowania. Ostrze jest dopasowane do ręki szefa.", en: "Each knife goes through 38 forging and quenching steps. The blade is fitted to the chef's hand." }, season: { pl: "na zamówienie", en: "made to order" }, photo: "bladesmith" },
  { id: "bizen", ja: "備前", name: { pl: "Bizen", en: "Bizen" }, maker: { pl: "Rodzinna pracownia ceramiki", en: "Family pottery" }, craft: { pl: "Nieszkliwiona ceramika z pieca anagama", en: "Unglazed anagama-fired stoneware" }, story: { pl: "Wypał trwa 14 dni bez przerwy. Popiół sosnowy zostawia na talerzach rysunek, którego nie da się powtórzyć.", en: "Firing runs for 14 days straight. Pine ash leaves a pattern on each plate that cannot be repeated." }, season: { pl: "dwa wypały w roku", en: "two firings a year" }, photo: "bizen-kiln" },
];

export const REVIEWS: readonly { quote: Localized; source: Localized }[] = [
  { quote: { pl: "Siedziałam na miejscu 05 i widziałam każdy ruch noża. Dwie i pół godziny minęły jak pół.", en: "I sat at seat 05 and saw every move of the knife. Two and a half hours felt like thirty minutes." }, source: { pl: "Gość, październik (demo)", en: "Guest, October (demo)" } },
  { quote: { pl: "Najlepsze, że wiedziałem wcześniej, gdzie usiądę i ile zapłacę.", en: "The best part: I knew in advance where I would sit and what I would pay." }, source: { pl: "Gość, listopad (demo)", en: "Guest, November (demo)" } },
];

export interface SeatZone {
  seats: readonly number[];
  name: Localized;
  view: Localized;
}

/** What a guest sees from each part of the counter (used by the 2D map and the 360° seat view). */
export const SEAT_ZONES: readonly SeatZone[] = [
  { seats: [1, 2], name: { pl: "Przy ogniu", en: "By the fire" }, view: { pl: "Grill z binchotanem na wyciągnięcie ręki. Najcieplej i najgłośniej.", en: "The binchotan grill within reach. The warmest and liveliest spot." } },
  { seats: [3, 4], name: { pl: "Przy ryżu", en: "By the rice" }, view: { pl: "Widzisz, jak szef doprawia ryż octem i formuje nigiri.", en: "Watch the chef season the rice and shape each nigiri." } },
  { seats: [5, 6], name: { pl: "Przed szefem", en: "In front of the chef" }, view: { pl: "Środek sceny. Szef kroi rybę metr przed tobą.", en: "Centre stage. The chef slices fish a metre away from you." } },
  { seats: [7, 8], name: { pl: "Przy rybach", en: "By the fish case" }, view: { pl: "Gablota z rybami dnia i deska z hinoki do porcjowania.", en: "The case with the day's fish and the hinoki board for portioning." } },
  { seats: [9, 10], name: { pl: "Przy herbacie", en: "By the tea" }, view: { pl: "Spokojniejszy koniec lady. Tu ubija się matchę na deser.", en: "The quieter end of the counter, where matcha is whisked for dessert." } },
];

export function zoneOf(seat: number): SeatZone | undefined {
  return SEAT_ZONES.find((zone) => zone.seats.includes(seat));
}
