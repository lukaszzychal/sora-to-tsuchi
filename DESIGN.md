# DESIGN: Sora to Tsuchi (R1)

Źródło prawdy dla wyglądu, ruchu i tekstu. Prototyp ze Stitcha to materiał wejściowy (paleta, fonty, struktura ekranów), nie gotowy projekt: przy konflikcie wygrywa ten plik.

## Kierunek

- **Metafora:** „Kameralny teatr: lada to scena, a ty siedzisz w pierwszym rzędzie.”
- **Zasada nadrzędna:** cisza przed sceną. Pierwszy ekran ma mało elementów: jedno zdjęcie lub jedna scena, hasło, jedna akcja. Gęstość informacji rośnie dopiero w menu i rezerwacji.
- **Odważny element na każdej stronie (tylko jeden):**
  - główna: duże pionowe kanji 空と土 wychodzące poza siatkę, nachodzące na zdjęcie lady (wyłom z siatki);
  - menu: 18 dużych numerów dań jako oś wieczoru („akt” 01–18), reszta skromna;
  - rezerwacja: widok 360° z wybranego miejsca (panoramy z Blendera, ADR 0002).

### Referencje (obejrzane 2026-12-14, zrzuty 390 i 1440 px)

| Strona | Co faktycznie widać | Co bierzemy (zasada, nie kopia) |
|---|---|---|
| Masa (masanyc.com) | Prawie pusty, ciepło-szary ekran; jedna mała linijka szeryfowego tekstu „Masa — The Philosophy of Shibui” z lewej. | Odwaga pustki: pierwszy ekran może być prawie pusty; ciepła szarość zamiast czystej czerni. |
| Sushi Nakazawa (sushinakazawa.com) | Czarne tło, wyśrodkowana nazwa w szeryfowych kapitalikach, pod nią trzy lokale jako jedyna nawigacja. | Kapitaliki szeryfowe w nazwie marki, bardzo mało nawigacji; czerń bez ozdobników. |
| Den (jimbochoden.com) | Białe tło, jedno danie na czarnym tle w kadrze, ogromne grube litery „DEN” nachodzące na zdjęcie (na telefonie ułożone pionowo). | Wielka typografia marki nachodząca na zdjęcie: u nas pionowe kanji 空と土. |
| Odo (odo.nyc) | Pełnoszerokie zdjęcie potraw z góry na ciemnym drewnie, mały znak-logo, wyśrodkowany akapit szeryfowy, skromne menu. | Zdjęcie z góry na drewnie jako fakturę; logo jako mały znak, nie napis. |
| Atomix (atomixnyc.com) | Pełnoekranowa faktura tkaniny, trzy wersalikowe hasła jako główna nawigacja, w tym „Chef's Counter” jako osobne miejsce. | Lada jako „miejsce”, do którego się wchodzi; nawigacja z 3–4 słów. |
| Sushi Noz (sushinoz.com, tylko mobile) | Jasnoszare tło, zdjęcie fasady z noren, mała szeryfowa nazwa, rozstrzelone wersaliki w menu. | Rozstrzelone wersaliki dla etykiet; zdjęcie wejścia jako „kurtyna”. |

Nie obejrzane: noma.dk (blokada dla automatów), narisawa-yoshihiro.com (404). Wniosek ogólny: prawdziwe strony fine dining są **dużo cichsze** niż prototyp Stitcha (który ma liczniki, chipy, plakietki, karty i statystyki na każdym ekranie). Tniemy gęstość o połowę.

## Tokeny

### Kolory (z prototypu Stitch, sprawdzone pod kątem kontrastu WCAG)

| Token | HEX | Użycie | Kontrast na `ink` |
|---|---|---|---|
| `ink` | `#121314` | tło (sala w półmroku) | — |
| `ink-raised` | `#1B1C1D` | powierzchnie, panele rezerwacji | — |
| `paper` | `#E3E2E3` | tekst główny | 14,4 : 1 |
| `paper-muted` | `#D3C4B7` | tekst drugorzędny | 10,9 : 1 |
| `stone` | `#9C8E82` | etykiety, podpisy (min. 13 px) | 5,9 : 1 |
| `hinoki` | `#ECBE8E` | akcent: linki, wyróżnienia, światło na ladzie | 10,9 : 1 |
| `hinoki-deep` | `#C49A6C` | tło przycisku głównego (tekst `ink`, 7,3 : 1) | 7,3 : 1 |
| `cinnabar` | `#BD382B` | **tylko** pieczęć 印 i drobna grafika, nigdy tekst | 3,3 : 1 (grafika ≥ 3 : 1) |

Złoto ze Stitcha (`#E9C349`) usunięte: konkurowało z hinoki i dawało efekt „luksus z szablonu”. Jeden akcent (hinoki), reszta stonowana.

### Typografia

- **Nagłówki:** Noto Serif, tylko grubość 300, bez kursywy (zmiana z 2026-12-15 przy wdrożeniu: każdy dodatkowy plik fontu dla polskich znaków wydłużał pierwsze renderowanie o ok. 0,8 s w Lighthouse mobile; cytaty wyróżnia kreska, nie pochylenie). Nazwa marki: kapitaliki z rozstrzeleniem 0,12 em.
- **Tekst:** Plus Jakarta Sans 400/600, 16–17 px, interlinia 1,6, wiersz 60–72 znaki.
- **Akcenty japońskie:** Shippori Mincho 500, podzbiór tylko z użytymi znakami (`public/fonts/`, ok. 10 KB; test buildu pilnuje, by nowy znak nie wypadł z podzbioru), np. 空と土, nazwy dań, pieczęć.
- **Skala (mobile → desktop):** tekst 16/17 px; etykiety 11–12 px wersalikami, rozstrzelenie 0,16 em; H2 28 → 40 px; H1 40 → 80 px (kontrast ~5×); pionowe kanji 120 → 220 px.
- Fonty serwowane lokalnie (`@fontsource` i własny podzbiór), `font-display: swap`, preload fontu nagłówka (H1 to element LCP) i kanji tylko na stronie głównej.

### Odstępy i siatka

- Skala odstępów: 4, 8, 12, 16, 24, 40, 64, 104 px.
- Siatka: 4 kolumny (390 px, margines 20 px), 12 kolumn od 1024 px (margines 64 px, maks. 1440 px).
- Rytm sekcji zmienny: pusta (hasło) → pełnej szerokości (lada) → gęsta (menu) → wąska kolumna tekstu (filozofia). Treść redakcyjna asymetrycznie (kolumny 1–7 + 9–12), nie na środku.

### Zaokrąglenia i linie

- Zaokrąglenia: `0` (zdjęcia, sekcje), `2px` (pola, przyciski), `999px` tylko dla znaczników miejsc na mapie. Nic innego.
- Linie: 1 px `stone` z 30% krycia jako podział; bez cieni dekoracyjnych (wyjątek: panoramy sali mają własne światło).

### Faktura

- Delikatne ziarno papieru (SVG `feTurbulence`, 3–4% krycia) na tle `ink`; bez rozmytych plam światła (blur blobs) ze Stitcha.

## Ruch

- **Krzywa marki „kurtyna”:** `cubic-bezier(0.65, 0, 0.35, 1)`; wejścia elementów `cubic-bezier(0.16, 1, 0.3, 1)`.
- **Czasy:** 160 ms (stan przycisku), 480 ms (pojawienie treści), 900 ms (zmiana sceny), 450 ms (przenikanie panoram przy zmianie miejsca).
- **Zasada:** ruch tylko wtedy, gdy coś „wchodzi na scenę” lub gość coś wybrał. Treść odsłania się jak kurtyna (maska z boku lub z góry), nie wszystko wjeżdża z dołu. Tylko `transform` i `opacity`.
- **Efekt-bohater:** na głównej światło „zapala się” na ladzie (rozjaśnienie maski na zdjęciu); w rezerwacji przelot kamery na miejsce.
- **`prefers-reduced-motion`:** brak przelotów i masek; zmiany natychmiastowe lub krótkie przenikanie 120 ms.

## Komponenty kluczowe

- **Przycisk główny:** tło `hinoki-deep`, tekst `ink`, wersaliki 12 px, rozstrzelenie 0,14 em, wys. ≥ 48 px, zaokrąglenie 2 px. Jeden na ekran.
- **Pasek akcji na telefonie:** stały u dołu, „Wybierz miejsce” + data następnej wolnej tury.
- **Mapa miejsc 2D:** łuk lady z 10 miejscami (przyciski z numerem i stanem słownie: wolne/zajęte/wybrane), obsługa strzałkami, `aria-pressed`; to samo źródło stanu co widok 360°.
- **Widok 360°:** wyłącznie po kliknięciu „Zobacz widok z tego miejsca”; panorama z Blendera, ciepłe światło nad ladą, reszta sali w półmroku (metafora teatru); przyciski „poprzednie / następne miejsce”, przeciąganie, kółko, strzałki.

## Teksty (ton)

- Spokojnie, konkretnie, po ludzku: liczby, nazwy, godziny, ceny. Krótkie zdania.
- Japońskie słowa jako akcent z tłumaczeniem przy pierwszym użyciu (np. omakase, hinoki).
- Nagłówki: 3 propozycje, autor wybiera.

## Zakazy (anty-AI-slop)

- Bez gradientów fiolet–niebieski, glassmorphism i rozmytych plam światła w tle.
- Bez wyśrodkowanego hero z hasłem i dwoma przyciskami jako domyślnego układu.
- Bez sekcji „3 karty z ikoną i krótkim tekstem” (filary ze Stitcha przerobić na tekst redakcyjny z dużymi kanji).
- Bez liczników, chipów, plakietek i „żywych” kropek (`animate-ping`) jako ozdoby; liczby tylko tam, gdzie gość ich potrzebuje.
- Bez Inter/Roboto/Poppins; bez emoji w nagłówkach i przyciskach.
- Bez złota jako drugiego akcentu; cynober nigdy jako kolor tekstu.
- Zaokrąglenia tylko z tokenów.
- Bez zmyślonych opinii przypisanych prawdziwym mediom; opinie fikcyjne z dopiskiem „demo”.
- Bez słów: bezproblemowy, rewolucyjny, odblokuj, przenieś na wyższy poziom, innowacyjny, kompleksowy, w dzisiejszym dynamicznym świecie; oraz z prototypu: „sacred”, „ritual”, „liturgy”, „covenant”, „sanctuary” (i ich polskie odpowiedniki: „święty”, „rytuał”, „sanktuarium”).
- Bez tekstu wtopionego w obrazy (napisy zawsze w kodzie).

## Mobile-first (obowiązkowe)

- Projekt i kod od 390 px w górę; desktop jako rozszerzenie (style bazowe = mobile).
- Pierwszy ekran na telefonie: hasło, podtytuł, zdjęcie lady, przycisk „Wybierz miejsce”.
- Cele dotykowe ≥ 44 px; miejsca na mapie ≥ 44 × 44 px.
- Obrazy responsywne (AVIF/WebP, `srcset`), Lighthouse mobile ≥ 95.
- Sala 3D: niższa rozdzielczość renderowania na telefonie (`pixelRatio` ≤ 1,5), bez cieni w czasie rzeczywistym poza jednym światłem.

## Proces decyzji

Agent proponuje, autor wybiera: na etapie 3 powstaną **3 zrenderowane warianty** strony głównej (mobile i desktop), różniące się układem pierwszego ekranu, a nie paletą. Detale (odcienie, kerning) dobiera agent i sprawdza audytem (`/slop-audit`, test 3 sekund).

## Dostępność (ma pierwszeństwo przed efektownością)

WCAG 2.2 AA: kontrast z tabeli powyżej, widoczny fokus (obrys 2 px `hinoki` z odstępem 2 px), pełna obsługa klawiaturą, alt dla zdjęć, etykiety pól, `prefers-reduced-motion`, sala 3D z alternatywą 2D i opisem tekstowym widoku z miejsca.
