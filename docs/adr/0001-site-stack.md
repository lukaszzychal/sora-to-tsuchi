# 0001. Stack strony: Astro + TypeScript, sala 3D w czystym three.js, hosting Cloudflare Pages

- Status: accepted (autor, 2026-12-15); część „Sala 3D” zastąpiona przez [0002](0002-seat-view-blender-panoramas.md)
- Data: 2026-12-15

## Kontekst

R1 to strona statyczna (klasa K1 w algorytmie wyboru stacku): bez kont, bez płatności, bez bazy; treść zmienia deweloper; pl + en. Jedyny ciężki element to sala 3D na stronie rezerwacji, która musi:

- ładować się dopiero po akcji gościa (nie psuć LCP; Lighthouse mobile ≥ 95),
- dzielić wybrane miejsce z mapą 2D i formularzem (jeden stan),
- działać płynnie na średnim telefonie, mieć alternatywę bez WebGL i tryb bez ruchu.

Budżet: hosting 0 zł, czas R1 5–7 dni. Lumi A1 i Dobrana K1 używają Astro na Cloudflare Pages, więc proces wdrożenia jest znany.

## Decyzja

- **Astro (aktualna wersja 7) + TypeScript**, wyjście statyczne; i18n Astro: polski domyślnie, angielski pod `/en/`.
- **Sala 3D: czysty three.js** jako wyspa ładowana dynamicznym `import()` po kliknięciu „Zobacz z tego miejsca”; geometria sali z kodu (bez zewnętrznych modeli).
- **Logika miejsc** (dostępność, wybór, cena, treść wiadomości) jako czysty moduł TS bez zależności od widoku, testowany w Vitest.
- **Wspólny stan miejsca:** mały własny magazyn (obserwator, kilkanaście linii) w module domeny; mapa 2D, sala 3D i formularz tylko go subskrybują.
- **Hosting:** Cloudflare Pages, adres zgodny ze schematem domen (do ustalenia przy wdrożeniu), `noindex` na demie.
- Fonty lokalne (`@fontsource`, subset kanji), obrazy przez `astro:assets` (AVIF/WebP).

## Konsekwencje

- Strona bez 3D ładuje praktycznie zero JS poza przełącznikiem języka i mapą miejsc; three.js (~150 KB gzip) tylko na żądanie.
- Kod 3D jest imperatywny (scena, kamera, pętla renderowania) i trzeba samemu zadbać o sprzątanie zasobów i pauzę, gdy karta jest niewidoczna.
- Brak frameworka komponentów: interakcje 2D piszemy w czystym TS z dostępnymi elementami HTML (przyciski, `aria-pressed`).
- Testy: Vitest dla domeny, Playwright dla ścieżki rezerwacji i axe dla dostępności.

## Rozważane alternatywy

1. **Astro + Svelte 5 + Threlte** (deklaratywne three.js w Svelte). Wygodniejszy kod sceny i formularza, ale dochodzi Svelte z Threlte (~+40 KB) i druga warstwa abstrakcji nad three.js; Svelte jest już planowane w C5 i C7, więc nie wnosi nowej umiejętności do portfolio.
2. **Next.js + React Three Fiber.** Największy ekosystem i wartość rynkowa React, ale serwer/hydratacja niepotrzebne na statycznej stronie, wyraźnie większy JS i trudniej o Lighthouse ≥ 95; łamie filtr wydajności dla stron statycznych.
3. **Panorama zdjęciowa zamiast sceny** (Photo Sphere Viewer). Odrzucone w wyborze wariantu A (autor, 2026-12-14).

Punktacja (wagi z algorytmu): Astro + three.js 25, Astro + Svelte/Threlte 22, Next.js + R3F 17.

## Autorstwo

- Decyzja autora (2026-12-15): całość, łącznie z modułem domeny (reguły miejsc, łączenie miejsc dla 2–4 osób, tury, cena) i jego testami, pisze AI; autor przegląda moduł domeny i odpowiada za niego na rozmowie.
- AI generuje także: szkielet Astro, i18n, style i komponenty z `DESIGN.md`, geometrię i oświetlenie sali 3D, testy e2e i konfigurację CI.

## Własnymi słowami (opcjonalne: tylko w projektach pokazywanych rekruterowi; do uzupełnienia przez autora)
-
