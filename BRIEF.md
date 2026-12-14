# Brief: Sora to Tsuchi (R1)

> Etap 1. Marka, ludzie, adres i ceny są fikcyjne (demo portfolio). Na stronie widoczny dopisek „demo”.

## Cel i odbiorca

**Cel biznesowy (fikcyjny klient):** restauracja omakase w Warszawie ma tylko 10 miejsc przy jednej ladzie, więc każde miejsce się liczy. Strona ma sprzedawać wieczór, zanim gość przyjdzie: pokazać, co zobaczy ze swojego stołka, i doprowadzić do rezerwacji konkretnego miejsca i godziny.

**Cel portfolio:** pokazać, że potrafię połączyć efekt 3D z prawdziwą funkcją (wybór miejsca), zachowując dostępność i wydajność na telefonie.

**Persony:**
- **Gość okazji** (30–50 lat, Warszawa): rocznica lub urodziny, szuka czegoś wyjątkowego, rezerwuje z telefonu wieczorem; chce wiedzieć, ile zapłaci, co zje i gdzie usiądzie.
- **Gość z zagranicy** (turysta, praca w Warszawie): czyta po angielsku, porównuje z omakase, które zna; liczy się wersja EN i jasne zasady (alergie, punktualność, anulowanie).
- **Rekruter / klient z gastronomii** (odbiorca portfolio): w kilka sekund widzi salę 3D i rozumie, że to coś więcej niż szablon.

## Metafora

„Kameralny teatr: lada to scena, a ty siedzisz w pierwszym rzędzie.”
_(potwierdzona przez autora 2026-12-14; wcześniejsza wersja „szef kroi rybę tylko dla ciebie” odrzucona jako niejasna)_

Co z tego wynika:
- **Paleta:** ciemna sala `#121314`, ciepłe światło na ladzie z drewna hinoki `#C49A6C`/`#ECBE8E` (jak reflektor na scenie), złoto `#E9C349` oszczędnie, cynober tylko na pieczęci.
- **Typografia:** Noto Serif w nagłówkach, Plus Jakarta Sans w tekście (z prototypu Stitch).
- **Układ:** wybór miejsca jak wybór miejsca w teatrze: mapa miejsc 2D i sala 3D to naturalne rozwinięcie metafory.
- **Ruch:** powolny i spokojny; treść „wchodzi na scenę” łagodnie, w sali 3D płynny przelot kamery na wybrane miejsce. Bez efektów dla efektu. `prefers-reduced-motion` wyłącza przeloty.

## Hasło strony głównej

- **Hasło:** „Wybierz swoje miejsce przy ladzie.” / “Choose your seat at the counter.”
- **Podtytuł:** „Dziesięć miejsc. Osiemnaście dań. Jeden szef kuchni.” / “Ten seats. Eighteen courses. One chef.”

(Wybór autora 2026-12-14 spośród 3 propozycji; odrzucone: „Usiądź przy ladzie, zanim przyjdziesz.” jako niejasne, „Zobacz ladę z miejsca, które rezerwujesz.” jako za długie.)

## Fakty restauracji (fikcyjne, jedno źródło danych w kodzie)

- Nazwa: Sora to Tsuchi (空と土, „niebo i ziemia”), omakase i kaiseki.
- Miasto: Warszawa, jeden lokal; adres fikcyjny z dopiskiem „demo”.
- Szef kuchni: Kenji Mori (fikcyjny).
- Lada: 10 miejsc (01–10), dwie tury: 17:30 i 20:30, wtorek–sobota.
- Menu: 18 dań, zmiana według 72 mikropór roku (nazwa bieżącej pory na stronie).
- Ceny (propozycja do akceptacji w treściach): omakase 690 zł/os., parowanie sake +320 zł, parowanie herbat +190 zł.
- Zasady: anulowanie do 72 h, spóźnienie powyżej 15 min = pominięte pierwsze dania, alergie zgłaszane przy rezerwacji.

## Zakres

- **MVP (R1):**
  - strona główna (hasło, filozofia w 3 filarach, lada, 3 dania obecnej pory, opinie z dopiskiem „demo”, wezwanie do rezerwacji);
  - menu „18 dań” (z filtrem etapów kolacji);
  - rzemieślnicy i pochodzenie (mapa regionów Japonii);
  - rezerwacja: liczba gości, data i tura, **mapa miejsc 2D** i **sala 3D** (wariant A: kamera siada na wybranym miejscu, można się rozejrzeć), parowanie napojów, alergie, podsumowanie kosztu; finał to gotowa wiadomość (e-mail lub WhatsApp), bez zapisu w bazie;
  - wersje pl i en wszystkich stron MVP;
  - stopka z linkiem do huba projektu.
- **Później:** R2 rezerwacje na żywo z blokadą miejsca i zadatkiem Stripe (test mode), R3 panel obsługi (plan sali, alergie, lista oczekujących); ekran z tłem dźwiękowym ze Stitcha (opcjonalnie); panorama pokoju tatami (wariant B jako dodatek).
- **Poza zakresem R1:** baza danych, płatności, konta gości, panel, wersja japońska, drugi lokal (Manhattan ze Stitcha odpada).

## Treści

| Element | Status |
|---|---|
| Projekt wizualny (13 ekranów, desktop i mobile) | jest (Stitch) |
| Zdjęcia potraw i wnętrza | są (obrazy wygenerowane w Stitchu); pobrać lokalnie, opisać w `docs/CREDITS.md` jako wygenerowane przez AI |
| Teksty PL | do napisania (zastępniki ze Stitcha są po angielsku i zbyt podniosłe) |
| Teksty EN | do przepisania z prototypu (przycięte, spokojniejszy ton) |
| Menu 18 dań | zastępnik demo na bazie prototypu |
| Opinie | fikcyjne, bez nazw prawdziwych mediów, z dopiskiem „demo” |
| Logo | do zrobienia jako SVG (w Stitchu zepsuty obrazek) |
| Model sali 3D | do zbudowania w kodzie (geometria three.js, bez zewnętrznych modeli) |

## Metryki sukcesu

- Lighthouse ≥ 95 we wszystkich 4 kategoriach (mobile), mierzone na stronie głównej i rezerwacji (sala 3D poza pierwszym ładowaniem).
- WCAG 2.1/2.2 AA; mapa miejsc 2D w pełni obsługiwana klawiaturą i czytnikiem ekranu.
- Funkcje projektu:
  - wybór miejsca wspólny dla mapy 2D, sali 3D i formularza;
  - sala 3D wczytuje się dopiero po akcji użytkownika, działa płynnie na średnim telefonie (cel ~50 FPS), scena < 300 KB gzip;
  - bez WebGL: zdjęcie z miejsca; `prefers-reduced-motion`: bez przelotów;
  - logika dostępności miejsc i ceny jako czysty moduł z testami (Vitest), z przypadkami brzegowymi;
  - test 3 sekund: w 3 s widać, że to restauracja omakase z rezerwacją miejsca.

## Języki

- Strona: pl+en (wszystkie strony MVP w obu wersjach, `hreflang`, przełącznik języka; japońskie nazwy dań zostają jako akcent).
- Dokumenty robocze: pl.
- Publiczne README: en.
- Kod i git: angielski.

## Zasady przekrojowe

- Mobile-first: projektowanie i testy od 390 px, potem 1440 px.
- Indeksowanie wyłączone na demie (`ALLOW_INDEXING=false`, `noindex`); SEO/GEO/AI-SEO (schema `Restaurant`, `Menu`, metadane) przygotowane, ale nie włączone.
- Bez prawdziwych danych osobowych i bez płatności w R1.

## Ryzyka i pytania otwarte

- Wydajność 3D na słabszych telefonach; dostępność sceny 3D (alternatywa 2D obowiązkowa).
- Jakość i licencja obrazów ze Stitcha (wygenerowane przez AI; oznaczyć w CREDITS).
- Ceny i adres: propozycje do akceptacji przy pisaniu treści.
- Domena: `sora-to-tsuchi.lukaszzychal.dev` vs schemat `<marka>-<etap>`; ustalić przy wdrożeniu.

## Źródła

Projekt Stitch 11259639847359479774; prototyp 13 ekranów (strona, menu, rzemieślnicy, rezerwacja z wyborem miejsca i płaskim podglądem „360°”).
